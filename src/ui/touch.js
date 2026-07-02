/**
 * On-screen touch controls: 2-axis joystick bottom-left (steer + drive/reverse);
 * handbrake + drift buttons bottom-right; CAM + pause on the right edge.
 *
 * Buttons are divs (not <button>) so they never steal keyboard focus —
 * Enter must keep belonging to the dialogue/menus.
 *
 * CAM and pause piggyback on Input's key-press queue ('KeyC'/'Escape'),
 * so the Game layer needs no touch-specific wiring for them.
 */
export class TouchControls {
  constructor(uiRoot, input) {
    this.input = input;
    this.hasTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
    this.forced = false; // dev override for desktop testing
    this._held = { drift: false, handbrake: false };
    this._joystick = { active: false, steer: 0, throttle: 0, brake: 0 };

    this.root = document.createElement('div');
    this.root.id = 'touch';
    this.root.innerHTML = `
      <div class="tc-joystick">
        <div class="tc-joystick-base">
          <div class="tc-joystick-knob"></div>
        </div>
      </div>
      <div class="tc-cluster tc-drive">
        <div class="tc-btn tc-small tc-drift" data-act="drift">DRIFT</div>
        <div class="tc-btn tc-handbrake-btn" data-act="handbrake">HAND<br>BRAKE</div>
      </div>
      <div class="tc-cluster tc-side">
        <div class="tc-btn tc-small" data-act="camera">CAM</div>
        <div class="tc-btn tc-small" data-act="pause">❚❚</div>
      </div>`;
    uiRoot.appendChild(this.root);

    this.root.addEventListener('contextmenu', (e) => e.preventDefault());
    this._setupJoystick();
    this._setupButtons();
  }

  _setupJoystick() {
    const base = this.root.querySelector('.tc-joystick-base');
    const knob = this.root.querySelector('.tc-joystick-knob');
    const deadzone = 0.12;
    const axis = (v) => (Math.abs(v) < deadzone ? 0 : v);

    const travelRadius = () => (base.clientWidth - knob.clientWidth) * 0.5;

    const updateKnob = (clientX, clientY) => {
      const rect = base.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxR = travelRadius();
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;

      const normX = axis(dx / maxR);
      const normY = axis(dy / maxR);
      this._joystick.steer = normX;
      // Screen Y grows downward: up = throttle, down = brake/reverse.
      this._joystick.throttle = normY < 0 ? -normY : 0;
      this._joystick.brake = normY > 0 ? normY : 0;
    };

    const reset = () => {
      knob.style.transform = 'translate(0, 0)';
      this._joystick.steer = 0;
      this._joystick.throttle = 0;
      this._joystick.brake = 0;
      this._joystick.active = false;
      base.classList.remove('tc-active');
    };

    base.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      base.setPointerCapture(e.pointerId);
      this._joystick.active = true;
      base.classList.add('tc-active');
      updateKnob(e.clientX, e.clientY);
    });
    base.addEventListener('pointermove', (e) => {
      if (!this._joystick.active) return;
      updateKnob(e.clientX, e.clientY);
    });
    base.addEventListener('pointerup', reset);
    base.addEventListener('pointercancel', reset);
  }

  _setupButtons() {
    for (const btn of this.root.querySelectorAll('.tc-btn')) {
      const act = btn.dataset.act;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        btn.classList.add('tc-pressed');
        if (act === 'camera') this.input.injectPress('KeyC');
        else if (act === 'pause') this.input.injectPress('Escape');
        else this._held[act] = true;
      });
      const release = () => {
        btn.classList.remove('tc-pressed');
        if (act !== 'camera' && act !== 'pause') this._held[act] = false;
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
    }
  }

  /** Contribution to the unified control vector (merged in Input.poll). */
  getState() {
    const j = this._joystick;
    return {
      throttle: j.throttle,
      brake: j.brake,
      steer: j.steer,
      handbrake: this._held.drift || this._held.handbrake,
    };
  }

  setVisible(visible) {
    const show = visible && (this.hasTouch || this.forced);
    this.root.classList.toggle('tc-visible', show);
    document.body.classList.toggle('touch-mode', show);
  }
}
