import { assetUrl } from '../core/Assets.js';

/**
 * Clive's dialogue box (portrait + text, bottom of screen) and small
 * non-blocking "quip" toasts for mid-level heckling.
 *
 * `play(lines)` returns a Promise that resolves when the player advances
 * through every line via the Next button (Enter/Space also work).
 */
export class Dialogue {
  constructor(uiRoot) {
    this.box = document.createElement('div');
    this.box.id = 'dialogue';
    this.box.innerHTML = `
      <div class="dialogue-portrait">
        <img alt="Clive" src="${assetUrl('textures/clive-portrait.jpg')}" />
        <div class="dialogue-portrait-fallback">C</div>
      </div>
      <div class="dialogue-body">
        <div class="dialogue-name">CLIVE</div>
        <div class="dialogue-text"></div>
        <div class="dialogue-actions">
          <button type="button" class="dialogue-next btn btn-primary" disabled>Next</button>
        </div>
      </div>`;
    this.box.style.display = 'none';
    uiRoot.appendChild(this.box);

    const img = this.box.querySelector('img');
    img.addEventListener('error', () => this.box.classList.add('no-portrait'));

    this.textEl = this.box.querySelector('.dialogue-text');
    this.nextBtn = this.box.querySelector('.dialogue-next');
    this._advance = null;
    this.nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._advance?.();
    });
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'Enter' || e.code === 'Space') && this._advance) {
        e.preventDefault();
        this._advance();
      }
    });

    this.quipEl = document.createElement('div');
    this.quipEl.id = 'quip';
    this.quipEl.style.display = 'none';
    uiRoot.appendChild(this.quipEl);
    this._quipTimer = 0;
  }

  get active() {
    return this.box.style.display !== 'none';
  }

  /** Show lines one at a time; resolves after the last is dismissed. */
  async play(lines) {
    this.dismissQuip();
    this.box.style.display = 'flex';
    for (const line of lines) {
      this.textEl.textContent = line;
      this.nextBtn.disabled = true;
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => {
        // Small delay so a held Enter doesn't skip everything at once.
        this._advance = null;
        setTimeout(() => {
          this._advance = () => {
            this._advance = null;
            this.nextBtn.disabled = true;
            resolve();
          };
          this.nextBtn.disabled = false;
          this.nextBtn.focus();
        }, 250);
      });
    }
    this.box.style.display = 'none';
  }

  /** Non-blocking toast (cone quips etc.). */
  quip(text, seconds = 2.2) {
    if (this.active) return;
    this.quipEl.textContent = `CLIVE: ${text}`;
    this.quipEl.style.display = 'block';
    clearTimeout(this._quipTimer);
    this._quipTimer = setTimeout(() => {
      this.quipEl.style.display = 'none';
    }, seconds * 1000);
  }

  /** Hide any in-flight driving quip (e.g. before fail/success dialogue). */
  dismissQuip() {
    clearTimeout(this._quipTimer);
    this._quipTimer = 0;
    this.quipEl.style.display = 'none';
  }
}
