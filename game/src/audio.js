// Gobble Escape — all sound is synthesized with WebAudio, no audio
// files, no network. Every effect is one small function so the game
// can call it at the exact moment something happens.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  // Browsers only allow audio after a user gesture; call from the
  // first key press or click, then every effect just works.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  jump() {
    this.tone(320, 0.16, 'sine', 0.5, 640);
  }

  dash() {
    this.tone(180, 0.2, 'sawtooth', 0.25, 720);
  }

  pickup() {
    this.tone(880, 0.08, 'triangle', 0.5);
    setTimeout(() => this.tone(1320, 0.12, 'triangle', 0.5), 60);
  }

  dodge() {
    this.tone(520, 0.07, 'triangle', 0.3, 780);
  }

  hide() {
    this.tone(440, 0.1, 'sine', 0.4, 330);
    setTimeout(() => this.tone(660, 0.14, 'sine', 0.4), 90);
  }

  hit() {
    this.tone(140, 0.3, 'sawtooth', 0.6, 60);
  }

  // The turkey's signature sound: a quick pitch-wobbling gobble.
  gobble() {
    if (!this.ctx || this.muted) return;
    const notes = [420, 520, 380, 560];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, 0.09, 'square', 0.22), i * 85));
  }

  caught() {
    [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'sawtooth', 0.4), i * 160));
  }

  escaped() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.5), i * 130));
  }
}
