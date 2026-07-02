import { Challenge } from './Challenge.js';
import { buildForecourt } from '../world/Forecourt.js';
import { CLIVE, pick } from '../ui/cliveLines.js';

/**
 * Challenge A — Forecourt Park (precision / tutorial).
 * Drive the iX into the glowing bay: inside the lines, straight, then hold
 * still. Fail: touch stock, knock >3 cones, or run out the 60s clock.
 * Stars come from time left + centring + cones knocked.
 */

const MAX_CONES = 3;
const PARK_HOLD_SECS = 0.8;
const MAX_PARK_ANGLE = 0.35; // rad (~20°)
const NEARLY_PARK_QUIP_COOLDOWN = 3.5;

const wrapAngle = (a) => {
  let r = a % (Math.PI * 2);
  if (r > Math.PI) r -= Math.PI * 2;
  if (r < -Math.PI) r += Math.PI * 2;
  return r;
};

export class ForecourtPark extends Challenge {
  static id = 'forecourt';
  static title = 'Forecourt Park';

  build() {
    this.course = buildForecourt(this.game.scene);
    this.timeLimit = 60;
    this._holdTimer = 0;
    this._nearlyParkQuipCooldown = 0;
  }

  introLines() {
    return pick(CLIVE.forecourt.intro);
  }

  objectiveText() {
    return 'Park in the glowing bay, straight, inside the lines';
  }

  restart() {
    super.restart();
    this._holdTimer = 0;
    this._nearlyParkQuipCooldown = 0;
  }

  onConeHit() {
    if (this.state !== 'running') return;
    this.conesKnocked++;
    if (this.conesKnocked > MAX_CONES) {
      this._fail(pick(CLIVE.forecourt.failCones), `${this.conesKnocked} cones flattened`);
    } else {
      this.game.dialogue.quip(pick(CLIVE.forecourt.coneQuips));
    }
  }

  onWallHit(impact, solid) {
    if (this.state !== 'running') return;
    if (solid.data?.type === 'stock' && impact > 0.8) {
      this._fail(pick(CLIVE.forecourt.failStock), 'you hit the stock');
    }
  }

  onTimeout() {
    this._fail(pick(CLIVE.forecourt.failTimeout), 'out of time');
  }

  update(dt) {
    super.update(dt);
    if (this.state !== 'running') return;

    if (this._isParked()) {
      this._holdTimer += dt;
      this._nearlyParkQuipCooldown = 0;
      if (this._holdTimer >= PARK_HOLD_SECS) this._win();
    } else {
      this._holdTimer = 0;
      if (this._nearlyParkQuipCooldown > 0) this._nearlyParkQuipCooldown -= dt;
      else if (this._isNearlyParked()) {
        this.game.dialogue.quip(pick(CLIVE.forecourt.nearlyParkQuips));
        this._nearlyParkQuipCooldown = NEARLY_PARK_QUIP_COOLDOWN;
      }
    }
  }

  _bayFit() {
    const p = this.game.physics;
    const bay = this.course.targetBay;
    const carObb = this.game.world._carObb.set(p.x, p.z, p.heading);
    let cornersIn = 0;
    for (const [cx, cz] of carObb.corners()) {
      if (Math.abs(cx - bay.x) > bay.width / 2) continue;
      if (Math.abs(cz - bay.z) > bay.depth / 2) continue;
      cornersIn++;
    }
    return {
      cornersIn,
      angle: Math.abs(wrapAngle(p.heading - bay.heading)),
      speed: Math.abs(p.speed),
    };
  }

  _isParked() {
    const { cornersIn, angle, speed } = this._bayFit();
    return speed <= 0.4 && angle <= MAX_PARK_ANGLE && cornersIn === 4;
  }

  /** Close to a legal park but missing full bay fit (lines, angle, or hold). */
  _isNearlyParked() {
    const { cornersIn, angle, speed } = this._bayFit();
    if (speed > 1.0 || angle > MAX_PARK_ANGLE * 2) return false;

    if (cornersIn >= 2 && cornersIn < 4) return true;
    if (cornersIn === 4 && (speed > 0.4 || angle > MAX_PARK_ANGLE)) return true;

    if (cornersIn === 1 && speed <= 0.8) {
      const p = this.game.physics;
      const bay = this.course.targetBay;
      const nearX = Math.abs(p.x - bay.x) < bay.width / 2 + 0.5;
      const nearZ = Math.abs(p.z - bay.z) < bay.depth / 2 + 1;
      return nearX && nearZ;
    }
    return false;
  }

  _scoreStars() {
    const p = this.game.physics;
    const bay = this.course.targetBay;
    const timePart = (this.timeLeft / this.timeLimit) * 35;
    const offset = Math.abs(p.x - bay.x);
    const angle = Math.abs(wrapAngle(p.heading - bay.heading));
    const centring = (1 - Math.min(1, offset / 0.6)) * 0.7 + (1 - Math.min(1, angle / MAX_PARK_ANGLE)) * 0.3;
    const score = timePart + centring * 45 + 20 - this.conesKnocked * 12;
    return { stars: score >= 75 ? 3 : score >= 45 ? 2 : 1, offset, score };
  }

  previewStars() {
    // Best case if you parked perfectly right now.
    const score = (this.timeLeft / this.timeLimit) * 35 + 45 + 20 - this.conesKnocked * 12;
    return score >= 75 ? 3 : score >= 45 ? 2 : 1;
  }

  _win() {
    const { stars, offset } = this._scoreStars();
    const timeMs = Math.round((this.timeLimit - this.timeLeft) * 1000);
    this.game.sfx.cheer();
    this.complete({
      won: true,
      stars,
      timeMs,
      statLines: [
        `time: ${(timeMs / 1000).toFixed(1)}s`,
        `off-centre: ${(offset * 100).toFixed(0)}cm`,
        `cones knocked: ${this.conesKnocked}`,
      ],
      outcomeLines: pick(CLIVE.forecourt.success),
    });
  }

  _fail(outcomeLines, reason) {
    this.complete({
      won: false,
      stars: 0,
      timeMs: 0,
      statLines: [reason],
      outcomeLines,
    });
  }
}
