/**
 * In-level HUD: objective, countdown timer, live star indicator, cone
 * counter, speed. Pure DOM on the #ui overlay.
 */
export class Hud {
  constructor(uiRoot) {
    this.root = document.createElement('div');
    this.root.id = 'hud';
    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-stars" title="Stars still available"></div>
        <div class="hud-objective"></div>
        <div class="hud-timer"></div>
      </div>
      <div class="hud-bottom">
        <div class="hud-cones"></div>
        <div class="hud-speed"></div>
      </div>`;
    this.root.style.display = 'none';
    uiRoot.appendChild(this.root);

    this.starsEl = this.root.querySelector('.hud-stars');
    this.objectiveEl = this.root.querySelector('.hud-objective');
    this.timerEl = this.root.querySelector('.hud-timer');
    this.conesEl = this.root.querySelector('.hud-cones');
    this.speedEl = this.root.querySelector('.hud-speed');
  }

  show(objective) {
    this.objectiveEl.textContent = objective;
    this.root.style.display = 'block';
  }

  hide() {
    this.root.style.display = 'none';
  }

  /**
   * @param {{mph:number, timeLeft:number, cones:number|null, stars:number}} s
   */
  update(s) {
    this.speedEl.textContent = `${Math.round(s.mph)} mph`;

    const t = Math.max(0, s.timeLeft);
    const secs = Math.ceil(t);
    this.timerEl.textContent = `0:${String(secs).padStart(2, '0')}`;
    this.timerEl.classList.toggle('hud-timer-low', t <= 10);

    this.starsEl.textContent = '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars);

    this.conesEl.textContent = s.cones === null ? '' : `cones: ${s.cones}`;
  }
}
