import { assetUrl } from '../core/Assets.js';

/**
 * Menu overlays: title, level select, pause, results.
 * All DOM/CSS; keyboard- and touch-navigable (buttons are real <button>s,
 * arrow keys move focus, Enter clicks).
 */
export class Menus {
  constructor(uiRoot) {
    this.root = document.createElement('div');
    this.root.id = 'menus';
    this.root.style.display = 'none';
    uiRoot.appendChild(this.root);

    // Arrow-key focus cycling within the visible menu.
    window.addEventListener('keydown', (e) => {
      if (this.root.style.display === 'none') return;
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.code)) return;
      const buttons = [...this.root.querySelectorAll('button:not([disabled])')];
      if (!buttons.length) return;
      e.preventDefault();
      const dir = e.code === 'ArrowDown' || e.code === 'ArrowRight' ? 1 : -1;
      const i = buttons.indexOf(document.activeElement);
      buttons[(i + dir + buttons.length) % buttons.length].focus();
    });
  }

  hide() {
    this.root.style.display = 'none';
    this.root.innerHTML = '';
  }

  _show(html) {
    this.root.innerHTML = html;
    this.root.style.display = 'flex';
    const first = this.root.querySelector('button:not([disabled])');
    first?.focus();
  }

  _wire(handlers) {
    for (const [id, fn] of Object.entries(handlers)) {
      this.root.querySelector(`#${id}`)?.addEventListener('click', fn);
    }
  }

  showTitle({ onPlay }) {
    const hero = assetUrl('textures/ui/title-screen.jpg');
    this._show(`
      <div class="menu-panel menu-title">
        <img class="title-hero" src="${hero}" alt="Clive's Driving School" />
        <div class="title-actions">
          <p class="title-tag">wagwan. get in.</p>
          <button id="btn-play" class="btn btn-primary">PLAY</button>
          <p class="title-foot">WASD / arrows · Space handbrake · C camera</p>
        </div>
      </div>`);
    this._wire({ 'btn-play': onPlay });
  }

  /** @param {object} progress saved progress @param {{onChoose:(id:string)=>void, onBack:()=>void}} h */
  showSelect(progress, h) {
    const fc = progress.levels.forecourt;
    const esc = progress.levels.escape;
    const escUnlocked = fc.stars > 0;
    const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
    this._show(`
      <div class="menu-panel">
        <h2>PICK YOUR LESSON</h2>
        <div class="level-cards">
          <button id="btn-forecourt" class="level-card">
            <span class="level-num">Level 1</span>
            <span class="level-name">Forecourt Park</span>
            <span class="level-desc">Slide it in the bay. Neat. No dramas.</span>
            <span class="level-stars">${stars(fc.stars)}</span>
            ${fc.bestTimeMs ? `<span class="level-best">best ${(fc.bestTimeMs / 1000).toFixed(1)}s</span>` : ''}
          </button>
          <button id="btn-escape" class="level-card ${escUnlocked ? '' : 'level-locked'}" ${escUnlocked ? '' : 'disabled'}>
            <span class="level-num">Level 2</span>
            <span class="level-name">Showroom Escape</span>
            <span class="level-desc">${escUnlocked ? 'Gone in 60 seconds. Mind the glass… or don’t.' : 'Locked — park the iX first, fam.'}</span>
            <span class="level-stars">${stars(esc.stars)}</span>
            ${esc.cliveApproved ? '<span class="level-badge">CLIVE APPROVED</span>' : ''}
          </button>
        </div>
        <button id="btn-back" class="btn">← Back to menu</button>
      </div>`);
    this._wire({
      'btn-forecourt': () => h.onChoose('forecourt'),
      'btn-escape': () => h.onChoose('escape'),
      'btn-back': h.onBack,
    });
  }

  showPause({ onResume, onRestart, onQuit }) {
    this._show(`
      <div class="menu-panel">
        <h2>PAUSED</h2>
        <button id="btn-resume" class="btn btn-primary">Resume</button>
        <button id="btn-restart" class="btn">Restart lesson</button>
        <button id="btn-quit" class="btn">Quit to menu</button>
      </div>`);
    this._wire({ 'btn-resume': onResume, 'btn-restart': onRestart, 'btn-quit': onQuit });
  }

  /**
   * @param {{won:boolean, stars:number, title:string, statLines:string[], isNewBest:boolean, badge:boolean}} r
   */
  showResults(r, { onRetry, onMenu, onNext }) {
    this._show(`
      <div class="menu-panel">
        <h2>${r.won ? 'LESSON PASSED' : 'LESSON FAILED'}</h2>
        <div class="results-stars ${r.won ? '' : 'results-stars-fail'}">${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}</div>
        ${r.badge ? '<div class="results-badge">CLIVE APPROVED</div>' : ''}
        <div class="results-stats">
          ${r.statLines.map((l) => `<div>${l}</div>`).join('')}
          ${r.isNewBest ? '<div class="results-best">NEW BEST!</div>' : ''}
        </div>
        <button id="btn-retry" class="btn ${r.won ? '' : 'btn-primary'}">Retry</button>
        ${onNext ? '<button id="btn-next" class="btn btn-primary">Next lesson →</button>' : ''}
        <button id="btn-menu" class="btn">Lesson select</button>
      </div>`);
    this._wire({ 'btn-retry': onRetry, 'btn-menu': onMenu, ...(onNext ? { 'btn-next': onNext } : {}) });
  }
}
