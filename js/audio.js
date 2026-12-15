/* ------------------------------------------------------------------
   Sound engine — synthesised live with Web Audio. The palette is a
   classic mechanical cabinet: lever clacks, reel ticks, detents,
   bells and coin showers. No audio files, nothing to load.
   ------------------------------------------------------------------ */
export class AudioEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.master = null;
    this.whir = null;
    this.tickTimer = null;
    this.volume = Number(localStorage.getItem('gildedReelVolume') || '75');
    if (!Number.isFinite(this.volume)) this.volume = 75;
    this.volume = Math.max(0, Math.min(100, this.volume));
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume / 100;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setVolume(v, preview = false) {
    this.volume = Math.max(0, Math.min(100, Number(v) || 0));
    localStorage.setItem('gildedReelVolume', String(this.volume));
    const ctx = this.ensure();
    if (ctx && this.master) {
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setTargetAtTime(this.volume / 100, ctx.currentTime, 0.025);
    }
    if (preview && this.enabled && this.volume > 0) this.click();
  }

  setEnabled(on) {
    this.enabled = on;
    const ctx = this.ensure();
    if (ctx && this.master) {
      this.master.gain.cancelScheduledValues(ctx.currentTime);
      this.master.gain.setTargetAtTime(on ? this.volume / 100 : 0, ctx.currentTime, 0.02);
    }
    if (on) { this.ensure(); this.click(); }
  }

  tone({ freq = 440, freqEnd = null, type = 'sine', duration = 0.15, gain = 0.2, delay = 0, attack = 0.008 } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(freq, 1), t0);
    if (freqEnd !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(attack, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(this.master || ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.025);
  }

  noise({ duration = 0.09, gain = 0.25, filterFreq = 1000, filterQ = 1.2, delay = 0 } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const n = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    filt.Q.value = filterQ;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master || ctx.destination);
    src.start(t0);
  }

  mechanicalTick(variation = 0) {
    const pitch = 1700 + variation * 120;
    this.noise({ duration: 0.018, gain: 0.045, filterFreq: pitch, filterQ: 6.5 });
    this.tone({ freq: 108 + variation * 8, freqEnd: 76 + variation * 5, type: 'square', duration: 0.032, gain: 0.028, attack: 0.0015 });
  }

  metalClack(pitch = 520) {
    this.noise({ duration: 0.055, gain: 0.19, filterFreq: pitch * 2.8, filterQ: 3.5 });
    this.tone({ freq: pitch, freqEnd: pitch * 0.62, type: 'triangle', duration: 0.075, gain: 0.12, attack: 0.003 });
  }

  click() {
    this.noise({ duration: 0.025, gain: 0.09, filterFreq: 2600, filterQ: 4 });
    this.tone({ freq: 880, freqEnd: 520, type: 'square', duration: 0.045, gain: 0.055, attack: 0.002 });
  }

  betIncrease() {
    this.coinPing(0, 0.065);
    this.noise({ duration: 0.045, gain: 0.055, filterFreq: 2200, filterQ: 3.8, delay: 0.045 });
    this.tone({ freq: 690, freqEnd: 520, type: 'triangle', duration: 0.10, gain: 0.045, delay: 0.050, attack: 0.003 });
    this.tone({ freq: 310, type: 'sine', duration: 0.11, gain: 0.028, delay: 0.090, attack: 0.004 });
  }

  betDecrease() {
    this.noise({ duration: 0.035, gain: 0.055, filterFreq: 1850, filterQ: 3.2 });
    this.tone({ freq: 920, freqEnd: 470, type: 'triangle', duration: 0.12, gain: 0.050, delay: 0.018, attack: 0.003 });
    this.tone({ freq: 470, freqEnd: 250, type: 'sine', duration: 0.11, gain: 0.035, delay: 0.075, attack: 0.003 });
    this.noise({ duration: 0.05, gain: 0.045, filterFreq: 720, filterQ: 2.3, delay: 0.115 });
  }

  leverPull() {
    this.noise({ duration: 0.075, gain: 0.2, filterFreq: 330, filterQ: 1.2 });
    this.tone({ freq: 125, freqEnd: 82, type: 'sawtooth', duration: 0.18, gain: 0.14, delay: 0.015 });
    this.metalClack(430);
  }

  startWhir() {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.stopWhir();

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.075, now + 0.14);
    master.connect(this.master || ctx.destination);

    const low = ctx.createOscillator();
    low.type = 'triangle';
    low.frequency.setValueAtTime(76, now);
    low.frequency.linearRampToValueAtTime(84, now + 0.22);
    low.connect(master);

    const harmonic = ctx.createOscillator();
    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(152, now);
    harmonic.connect(master);

    const air = ctx.createBufferSource();
    const n = Math.floor(ctx.sampleRate * 1.5);
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.28;
    air.buffer = buffer;
    air.loop = true;

    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.35;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.014;
    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(master);

    low.start(now);
    harmonic.start(now);
    air.start(now);

    this.whir = { master, low, harmonic, air };

    let tick = 0;
    this.tickTimer = setInterval(() => {
      if (!this.enabled) return;
      this.mechanicalTick(tick++ % 3);
    }, 104);
  }

  stopWhir() {
    if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; }
    if (!this.whir) return;
    const nodes = this.whir;
    try {
      const ctx = this.ensure();
      if (ctx && nodes.master) {
        nodes.master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
      }
      setTimeout(() => {
        try { nodes.low.stop(); } catch (e) { /* already stopped */ }
        try { nodes.harmonic.stop(); } catch (e) { /* already stopped */ }
        try { nodes.air.stop(); } catch (e) { /* already stopped */ }
      }, 190);
    } catch (e) { /* audio context gone */ }
    this.whir = null;
  }

  reelStop(index) {
    const pitch = [610, 540, 475][index] || 540;
    this.metalClack(pitch);
    this.tone({ freq: pitch * 0.48, type: 'triangle', duration: 0.085, gain: 0.07, delay: 0.025 });
    this.noise({ duration: 0.018, gain: 0.05, filterFreq: 1800, filterQ: 5, delay: 0.075 });
  }

  win() {
    const notes = [659.25, 783.99, 987.77];
    notes.forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', duration: 0.32, gain: 0.13, delay: i * 0.095, attack: 0.004 });
      this.tone({ freq: f * 2, type: 'sine', duration: 0.16, gain: 0.035, delay: i * 0.095 + 0.015 });
    });
    this.coinPing(0.31, 0.02);
    this.coinPing(0.42, 0.02);
  }

  jackpot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone({ freq: f, type: 'triangle', duration: 0.48, gain: 0.12, delay: i * 0.095, attack: 0.004 });
      this.tone({ freq: f * 2, type: 'sine', duration: 0.22, gain: 0.03, delay: i * 0.095 + 0.018 });
    });
    this.tone({ freq: 1046.5, freqEnd: 1568, type: 'sine', duration: 0.72, gain: 0.07, delay: 0.34 });
    [0, 0.10, 0.20, 0.32, 0.45, 0.60].forEach((d, i) => this.coinPing(d, 0.055 + i * 0.004));
  }

  bonusTrigger() {
    this.tone({ freq: 392, freqEnd: 784, type: 'triangle', duration: 0.42, gain: 0.11, attack: 0.006 });
    this.tone({ freq: 523.25, freqEnd: 1046.5, type: 'sine', duration: 0.48, gain: 0.06, delay: 0.055 });
    [659.25, 783.99, 987.77].forEach((f, i) => this.tone({ freq: f, type: 'triangle', duration: 0.22, gain: 0.08, delay: 0.30 + i * 0.075 }));
  }

  retrigger() {
    this.tone({ freq: 494, freqEnd: 988, type: 'triangle', duration: 0.28, gain: 0.10, attack: 0.004 });
    this.tone({ freq: 659.25, type: 'sine', duration: 0.25, gain: 0.045, delay: 0.08 });
  }

  cardFlip() {
    this.noise({ duration: 0.035, gain: 0.085, filterFreq: 1050, filterQ: 1.4, delay: 0 });
    this.tone({ freq: 145, type: 'triangle', duration: 0.045, gain: 0.035, delay: 0.006, attack: 0.002 });
    this.noise({ duration: 0.042, gain: 0.075, filterFreq: 1800, filterQ: 0.9, delay: 0.035 });
    this.noise({ duration: 0.036, gain: 0.065, filterFreq: 2500, filterQ: 0.85, delay: 0.070 });
    this.noise({ duration: 0.032, gain: 0.055, filterFreq: 3300, filterQ: 0.75, delay: 0.100 });
    this.noise({ duration: 0.026, gain: 0.045, filterFreq: 4200, filterQ: 0.7, delay: 0.126 });
    this.noise({ duration: 0.022, gain: 0.035, filterFreq: 3000, filterQ: 0.8, delay: 0.148 });
    this.tone({ freq: 2100, type: 'sine', duration: 0.028, gain: 0.045, delay: 0.162, attack: 0.001 });
    this.noise({ duration: 0.028, gain: 0.07, filterFreq: 1700, filterQ: 2.2, delay: 0.166 });
    this.noise({ duration: 0.06, gain: 0.022, filterFreq: 900, filterQ: 0.55, delay: 0.205 });
  }

  gambleWin() {
    [659.25, 783.99, 987.77].forEach((f, i) => this.tone({ freq: f, type: 'triangle', duration: 0.24, gain: 0.11, delay: i * 0.085 }));
    this.coinPing(0.27, 0.035);
  }

  gambleLose() {
    this.tone({ freq: 330, freqEnd: 165, type: 'triangle', duration: 0.32, gain: 0.10 });
    this.noise({ duration: 0.07, gain: 0.06, filterFreq: 500, filterQ: 2.2, delay: 0.15 });
  }

  coinPing(delay = 0, gain = 0.045) {
    this.tone({ freq: 1568, type: 'sine', duration: 0.085, gain, delay, attack: 0.002 });
    this.tone({ freq: 2352, type: 'sine', duration: 0.055, gain: gain * 0.48, delay: delay + 0.012, attack: 0.002 });
  }

  coinCollect() {
    [0, 0.08, 0.16, 0.25, 0.35].forEach((d, i) => this.coinPing(d, 0.055 - i * 0.004));
    this.tone({ freq: 392, type: 'triangle', duration: 0.18, gain: 0.06, delay: 0.38 });
  }
}
