import * as THREE from 'three';
import { Loop } from './Loop.js';
import { Input } from './Input.js';
import { CameraRig } from './CameraRig.js';
import { Sfx } from './Sfx.js';
import { createEnvironment } from '../world/Environment.js';
import { EffectsSystem } from '../world/Effects.js';
import { CarVisual, DUNE_GREY } from '../vehicle/Car.js';
import { VehiclePhysics } from '../vehicle/VehiclePhysics.js';
import { Hud } from '../ui/hud.js';
import { Menus } from '../ui/menus.js';
import { Dialogue } from '../ui/dialogue.js';
import { TouchControls } from '../ui/touch.js';
import { CLIVE, pick } from '../ui/cliveLines.js';
import { ForecourtPark } from '../challenges/ForecourtPark.js';

const SAVE_KEY = 'clives-driving-school-save-v1';

const CHALLENGES = {
  forecourt: ForecourtPark,
  // escape: ShowroomEscape (M5)
};

function defaultProgress() {
  return {
    introSeen: false,
    levels: {
      forecourt: { stars: 0, bestTimeMs: 0 },
      escape: { stars: 0, bestScore: 0, cliveApproved: false },
    },
  };
}

/**
 * Game — owns the renderer/scene/loop and the high-level state machine:
 * title -> select -> intro -> playing (<-> paused) -> ending -> results.
 */
export class Game {
  constructor(container, uiRoot) {
    // ---- Renderer ----
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    // Cap pixel ratio — the single biggest mobile performance win (per spec).
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    // ---- World ----
    const { scene, lights } = createEnvironment();
    this.scene = scene;
    this.lights = lights;
    this.effects = new EffectsSystem(scene);
    this.sfx = new Sfx();

    this.car = new CarVisual(DUNE_GREY);
    scene.add(this.car.root);
    this.physics = new VehiclePhysics();

    this.input = new Input();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);
    this.cameraRig = new CameraRig(this.camera);

    // ---- UI ----
    this.hud = new Hud(uiRoot);
    this.menus = new Menus(uiRoot);
    this.dialogue = new Dialogue(uiRoot);
    this.touch = new TouchControls(uiRoot, this.input);
    this.input.attachTouch(this.touch);

    // ---- State ----
    this.state = 'title';
    this.challenge = null;
    this.world = null; // active challenge's CollisionWorld
    this.progress = this._loadProgress();
    this._menuCamAngle = 0;
    this._renderState = {};
    this._fpsEl = document.getElementById('debug-hud');
    this._fpsAccum = 0;
    this._fpsFrames = 0;

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    this.loop = new Loop(this.update.bind(this), this.render.bind(this));
  }

  start() {
    this.showTitle();
    this.loop.start();
  }

  // ---------- save / load ----------

  _loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultProgress();
      const saved = JSON.parse(raw);
      const merged = defaultProgress();
      merged.introSeen = !!saved.introSeen;
      Object.assign(merged.levels.forecourt, saved.levels?.forecourt);
      Object.assign(merged.levels.escape, saved.levels?.escape);
      return merged;
    } catch {
      return defaultProgress();
    }
  }

  _save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.progress));
    } catch {
      /* private-mode etc. — play on without saves */
    }
  }

  // ---------- state transitions ----------

  showTitle() {
    this.state = 'title';
    this.hud.hide();
    this.menus.showTitle({
      onPlay: async () => {
        await this.sfx.gameStart();
        this.menus.hide();
        if (!this.progress.introSeen) {
          await this.dialogue.play(pick(CLIVE.global.intro));
          this.progress.introSeen = true;
          this._save();
        }
        this.showSelect();
      },
    });
  }

  showSelect() {
    this.state = 'select';
    this.hud.hide();
    this.menus.showSelect(this.progress, {
      onChoose: (id) => {
        this.sfx.ui();
        if (!CHALLENGES[id]) {
          this.menus.hide();
          this.dialogue
            .play(["Hold tight, fam — still hooverin' up the glass in there. Next lesson's comin' SOON, trust."])
            .then(() => this.showSelect());
          return;
        }
        this.startChallenge(id);
      },
      onBack: () => {
        this.sfx.ui();
        this.showTitle();
      },
    });
  }

  async startChallenge(id) {
    this._disposeChallenge();
    this.menus.hide();

    this.challenge = new CHALLENGES[id](this);
    this.challenge.build();
    this.world = this.challenge.course.world;
    this._wireCollisions();

    const s = this.challenge.course.carStart;
    this.physics.reset(s.x, s.z, s.heading);
    this.cameraRig.mode = 'chase';
    this.cameraRig.snap();

    this.state = 'intro';
    await this.dialogue.play(this.challenge.introLines());
    this._beginRun();
  }

  _beginRun() {
    this.hud.show(this.challenge.objectiveText());
    this.challenge.begin();
    this.state = 'playing';
  }

  /** Instant retry: no intro dialogue. */
  retryLesson() {
    if (!this.challenge) return;
    this.effects.clearDebris();
    this.challenge.restart();
    this.cameraRig.snap();
    this._beginRun();
  }

  quitToSelect() {
    this._disposeChallenge();
    this.showSelect();
  }

  _disposeChallenge() {
    if (!this.challenge) return;
    this.challenge.dispose();
    this.challenge = null;
    this.world = null;
    this.effects.clearDebris();
    this.physics.reset(0, 0, 0);
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.menus.showPause({
      onResume: () => {
        this.sfx.ui();
        this.menus.hide();
        this.state = 'playing';
      },
      onRestart: () => {
        this.sfx.ui();
        this.menus.hide();
        this.retryLesson();
      },
      onQuit: () => {
        this.sfx.ui();
        this.hud.hide();
        this.quitToSelect();
      },
    });
  }

  /** Called by the active challenge via complete(). */
  async onChallengeEnd(result) {
    this.state = 'ending';
    this.hud.hide();
    await this.dialogue.play(result.outcomeLines);

    const isNewBest = this._recordResult(result);
    this.state = 'results';
    this.menus.showResults(
      {
        won: result.won,
        stars: result.stars,
        statLines: result.statLines,
        isNewBest,
        badge: !!result.badge,
      },
      {
        onRetry: () => {
          this.sfx.ui();
          this.menus.hide();
          this.retryLesson();
        },
        onMenu: () => {
          this.sfx.ui();
          this.quitToSelect();
        },
        onNext: null, // wired in M5 when Showroom Escape exists
      },
    );
  }

  _recordResult(result) {
    if (!result.won) return false;
    const id = this.challenge.constructor.id;
    const entry = this.progress.levels[id];
    let isNewBest = false;
    entry.stars = Math.max(entry.stars, result.stars);
    if (id === 'forecourt' && result.timeMs > 0) {
      if (!entry.bestTimeMs || result.timeMs < entry.bestTimeMs) {
        entry.bestTimeMs = result.timeMs;
        isNewBest = true;
      }
    }
    if (result.badge) entry.cliveApproved = true;
    if (result.score !== undefined) entry.bestScore = Math.max(entry.bestScore ?? 0, result.score);
    this._save();
    return isNewBest;
  }

  // ---------- collision wiring ----------

  _wireCollisions() {
    const world = this.world;
    let lastCrashSfx = 0;

    world.onConeHit = (cone, vx, vz) => {
      this.effects.scatterCone(cone.data.mesh, vx, vz);
      this.sfx.cone();
      this.challenge?.onConeHit(cone);
    };

    world.onWallHit = (impact, solid) => {
      if (impact >= 2) {
        const now = performance.now();
        if (now - lastCrashSfx > 250) {
          lastCrashSfx = now;
          this.sfx.crash(Math.min(1, impact / 14));
        }
        this.cameraRig.addShake(Math.min(0.5, impact / 28));
      }
      this.challenge?.onWallHit(impact, solid);
    };

    const paneCentre = new THREE.Vector3();
    const paneWidthDir = new THREE.Vector3();
    world.onGlassBreak = (solid, impact, vx, vz) => {
      const panel = solid.data?.panel;
      if (panel) {
        panel.pane.visible = false;
        panel.group.getWorldPosition(paneCentre);
        paneCentre.y = panel.height / 2;
        paneWidthDir.set(1, 0, 0).applyQuaternion(panel.group.quaternion);
        this.effects.shatterGlass(paneCentre, paneWidthDir, panel.width, panel.height, vx, vz);
      }
      this.sfx.glass();
      this.cameraRig.addShake(0.55);
      this.challenge?.onGlassBreak(solid, impact, vx, vz);
    };
  }

  // ---------- loop ----------

  update(dt) {
    if (this.state !== 'playing') return;

    const controls = this.input.poll();
    if (this.input.consumePress('KeyC')) this.cameraRig.toggle();
    if (this.input.consumePress('KeyR')) {
      this.retryLesson();
      return;
    }
    if (this.input.consumePress('Escape') || this.input.consumePress('KeyP')) {
      this.pause();
      return;
    }

    this.physics.update(dt, controls);
    this.world?.resolve(this.physics);
    this.challenge?.update(dt);

    // Keep the sun's shadow frustum centred on the action.
    this.lights.sun.position.set(this.physics.x + 40, 60, this.physics.z + 25);
    this.lights.sun.target.position.set(this.physics.x, 0, this.physics.z);
  }

  render(alpha, frameDt) {
    const rs = this.physics.getRenderState(alpha, this._renderState);
    this.car.update(frameDt, rs);

    if (this.state === 'title' || this.state === 'select') {
      // Slow showcase orbit around the parked car.
      this._menuCamAngle += frameDt * 0.12;
      this.camera.position.set(
        rs.x + Math.sin(this._menuCamAngle) * 13,
        5.5,
        rs.z + Math.cos(this._menuCamAngle) * 13,
      );
      this.camera.up.set(0, 1, 0);
      this.camera.lookAt(rs.x, 1, rs.z);
    } else {
      this.cameraRig.update(frameDt, rs);
    }

    this.challenge?.course.update(frameDt);
    this.effects.update(frameDt);
    this.touch.setVisible(this.state === 'playing');
    this.renderer.render(this.scene, this.camera);

    if (this.state === 'playing' && this.challenge) {
      this.hud.update({
        mph: this.physics.speedMph,
        timeLeft: this.challenge.timeLeft,
        cones: this.challenge.conesKnocked,
        stars: this.challenge.previewStars(),
      });
    }

    // Tiny FPS readout (kept until the M7 performance pass).
    this._fpsAccum += frameDt;
    this._fpsFrames += 1;
    if (this._fpsAccum >= 0.5) {
      this._fpsEl.textContent = `${Math.round(this._fpsFrames / this._fpsAccum)} fps`;
      this._fpsAccum = 0;
      this._fpsFrames = 0;
    }
  }
}
