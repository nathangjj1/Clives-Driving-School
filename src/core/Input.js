/**
 * Keyboard (and later touch) -> one unified control vector.
 * Gameplay code only ever reads `input.controls`; it never sees keys or
 * touches, so M6's touch controls plug in here with zero physics changes.
 *
 * Desktop bindings (per spec): WASD/Arrows drive, Space handbrake,
 * C camera toggle. R = dev reset (handy until challenges exist).
 */
export class Input {
  constructor() {
    this._keys = new Set();
    this._presses = new Set(); // edge-triggered keys consumed once
    this._touch = null; // TouchControls, attached by the Game

    this.controls = { throttle: 0, brake: 0, steer: 0, handbrake: false };

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return this._preventGameKeys(e);
      this._keys.add(e.code);
      this._presses.add(e.code);
      this._preventGameKeys(e);
    });
    window.addEventListener('keyup', (e) => {
      this._keys.delete(e.code);
    });
    // Don't leave keys stuck when the tab loses focus mid-drive.
    window.addEventListener('blur', () => this._keys.clear());
  }

  _preventGameKeys(e) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  }

  /** Merge on-screen touch controls into the same vector. */
  attachTouch(touchControls) {
    this._touch = touchControls;
  }

  /** Queue a synthetic key press (used by touch CAM/pause buttons). */
  injectPress(code) {
    this._presses.add(code);
  }

  /** Call once per fixed tick to refresh the control vector. */
  poll() {
    const down = (code) => this._keys.has(code);
    const c = this.controls;
    c.throttle = down('KeyW') || down('ArrowUp') ? 1 : 0;
    c.brake = down('KeyS') || down('ArrowDown') ? 1 : 0;
    c.steer = (down('KeyA') || down('ArrowLeft') ? -1 : 0) + (down('KeyD') || down('ArrowRight') ? 1 : 0);
    c.handbrake = down('Space');

    if (this._touch) {
      const t = this._touch.getState();
      c.throttle = Math.max(c.throttle, t.throttle);
      c.brake = Math.max(c.brake, t.brake);
      // Joystick gives analog steer; keyboard steer stays when the stick is centred.
      if (Math.abs(t.steer) > 0.001) c.steer = t.steer;
      c.handbrake = c.handbrake || t.handbrake;
    }
    return c;
  }

  /** True once per physical key press (for toggles like the camera). */
  consumePress(code) {
    if (this._presses.has(code)) {
      this._presses.delete(code);
      return true;
    }
    return false;
  }
}
