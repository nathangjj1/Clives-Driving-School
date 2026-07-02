/**
 * Fixed-timestep game loop.
 *
 * Physics/game logic ticks at a constant FIXED_DT so the arcade car model
 * behaves identically at any display refresh rate; rendering runs once per
 * animation frame with an interpolation alpha for smooth motion.
 */
export const FIXED_DT = 1 / 60;

// If the tab was backgrounded we can come back with a huge frame delta —
// clamp it so we don't spiral through hundreds of catch-up ticks.
const MAX_FRAME_TIME = 0.25;

export class Loop {
  /**
   * @param {(dt: number) => void} update   fixed-timestep logic tick
   * @param {(alpha: number, frameDt: number) => void} render  per-frame draw
   */
  constructor(update, render) {
    this.update = update;
    this.render = render;
    this.running = false;
    this._accumulator = 0;
    this._lastTime = 0;
    this._rafId = 0;
    this._tick = this._tick.bind(this);

    // Pause the clock while the tab is hidden so we don't fast-forward on return.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this._lastTime = performance.now();
    });
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    this._accumulator = 0;
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._rafId);
  }

  _tick(now) {
    if (!this.running) return;
    this._rafId = requestAnimationFrame(this._tick);

    let frameDt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    if (frameDt > MAX_FRAME_TIME) frameDt = MAX_FRAME_TIME;

    this._accumulator += frameDt;
    while (this._accumulator >= FIXED_DT) {
      this.update(FIXED_DT);
      this._accumulator -= FIXED_DT;
    }

    this.render(this._accumulator / FIXED_DT, frameDt);
  }
}
