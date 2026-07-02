/**
 * Sound effects — Web Audio, synthesized placeholders.
 *
 * Every effect first tries the corresponding file in /public/audio (see
 * ASSETS.md); if the file is missing it falls back to a synthesized stand-in,
 * so dropping real recordings in later needs no code changes.
 *
 * The AudioContext unlocks on the first user gesture (mobile autoplay policy).
 */

const FILE_MAP = {
  crash: 'wince', // crash/cone feedback shares the "wince" asset slot
  glass: 'glass-shatter',
  cheer: 'cheer',
  ui: 'ui-click',
  gameStart: 'game-start',
};

export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.buffers = {}; // name -> AudioBuffer for user-supplied files
    this._noise = null;
    this._loadPromise = null;

    const unlock = () => {
      this._ensureContext();
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('pointerdown', unlock);
    };
    window.addEventListener('keydown', unlock);
    window.addEventListener('pointerdown', unlock);
  }

  _ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      this._loadPromise = this._loadFiles();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  async _loadFiles() {
    const base = import.meta.env.BASE_URL;
    for (const file of new Set(Object.values(FILE_MAP))) {
      try {
        const res = await fetch(`${base}audio/${file}.mp3`);
        if (!res.ok) continue;
        const data = await res.arrayBuffer();
        this.buffers[file] = await this.ctx.decodeAudioData(data);
      } catch {
        /* no file — synth fallback stays in use */
      }
    }
  }

  _playFile(name, gain = 1) {
    const buffer = this.buffers[FILE_MAP[name]];
    if (!buffer) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    g.gain.value = gain;
    src.connect(g).connect(this.master);
    src.start();
    return true;
  }

  _noiseBuffer() {
    if (!this._noise) {
      const len = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this._noise = buf;
    }
    return this._noise;
  }

  _burst({ filterType, freq, gain, duration, when = 0 }) {
    const t = this.ctx.currentTime + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuffer();
    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.05);
  }

  _tone({ type = 'triangle', freq, gain, duration, when = 0, slideTo = null }) {
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  /** Wall impact / general clunk. intensity 0..1 scales weight. */
  crash(intensity = 1) {
    if (!this._ensureContext()) return;
    if (this._playFile('crash', intensity)) return;
    this._burst({ filterType: 'lowpass', freq: 320 + 400 * intensity, gain: 0.55 * intensity, duration: 0.28 });
    this._tone({ type: 'sine', freq: 90, slideTo: 45, gain: 0.5 * intensity, duration: 0.22 });
  }

  /** Cone bonk — lighter and sillier than a wall crash. */
  cone() {
    if (!this._ensureContext()) return;
    this._burst({ filterType: 'lowpass', freq: 700, gain: 0.25, duration: 0.09 });
    this._tone({ type: 'square', freq: 190, slideTo: 120, gain: 0.14, duration: 0.1 });
  }

  /** Glass shatter — bright noise + a cluster of pings. */
  glass() {
    if (!this._ensureContext()) return;
    if (this._playFile('glass')) return;
    this._burst({ filterType: 'highpass', freq: 2600, gain: 0.5, duration: 0.4 });
    for (let i = 0; i < 7; i++) {
      this._tone({
        type: 'triangle',
        freq: 1800 + Math.random() * 4200,
        gain: 0.12,
        duration: 0.12 + Math.random() * 0.1,
        when: Math.random() * 0.14,
      });
    }
  }

  /** Triumphant ta-da (placeholder for Clive's recorded cheer). */
  cheer() {
    if (!this._ensureContext()) return;
    if (this._playFile('cheer')) return;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      this._tone({ type: 'triangle', freq, gain: 0.22, duration: 0.5, when: i * 0.09 });
      this._tone({ type: 'square', freq: freq / 2, gain: 0.06, duration: 0.4, when: i * 0.09 });
    });
    this._burst({ filterType: 'bandpass', freq: 1200, gain: 0.18, duration: 0.7, when: 0.1 });
  }

  /** UI click. */
  ui() {
    if (!this._ensureContext()) return;
    if (this._playFile('ui')) return;
    this._tone({ type: 'sine', freq: 700, slideTo: 500, gain: 0.15, duration: 0.07 });
  }

  /** Title-screen Play press (user-supplied sting). */
  async gameStart() {
    this._ensureContext();
    if (this._loadPromise) await this._loadPromise;
    if (this._playFile('gameStart')) return;
    this.ui();
  }
}
