// A small, original sequencer. Only schedule a fraction of a beat in advance
// so pausing or muting the game also stops the score immediately.
export class Sound {
  constructor() {
    this.on = true;
    try {
      this.on = localStorage.getItem('neon-brawl-astra:sound') !== 'off';
    } catch {}
    this.playing = false;
  }

  unlock() {
    if (!this.on || !window.AudioContext) return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 0.42;
      this.bus.connect(this.ctx.destination);
      this.buffer = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
      const data = this.buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  toggle() {
    this.on = !this.on;
    this.unlock();
    try {
      localStorage.setItem('neon-brawl-astra:sound', this.on ? 'on' : 'off');
    } catch {}
    if (this.ctx) {
      this.bus.gain.setTargetAtTime(this.on ? 0.42 : 0, this.ctx.currentTime, 0.015);
      this.beatAt = this.ctx.currentTime;
    }
    this.fx('select');
  }

  tone(type, hz, end, len, volume, delay = 0) {
    const ctx = this.ctx;
    if (!this.on || !ctx) return;
    const at = ctx.currentTime + delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
    gain.connect(this.bus);
    let node, param;
    if (type === 'noise') {
      node = ctx.createBufferSource();
      node.buffer = this.buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.72;
      param = filter.frequency;
      node.connect(filter).connect(gain);
    } else {
      node = ctx.createOscillator();
      param = node.frequency;
      node.type = type;
      node.connect(gain);
    }
    param.setValueAtTime(hz, at);
    param.exponentialRampToValueAtTime(end, at + len);
    node.start(at);
    node.stop(at + len + 0.01);
  }

  fx(action) {
    if (!this.on || !this.ctx) return;
    const note = (pitch, d = 0.1, v = 0.16, delay = 0, type = 'square') =>
      this.tone(type, pitch, pitch, d, v, delay);
    switch (action) {
      case 'nav':
        note(690, 0.055, 0.085);
        break;
      case 'select':
        note(550);
        note(825, 0.17, 0.13, 0.06);
        break;
      case 'round':
        note(392, 0.5, 0.13);
        note(587, 0.43, 0.09, 0.08);
        break;
      case 'fight':
        this.tone('sawtooth', 220, 990, 0.38, 0.28);
        this.tone('noise', 3700, 100, 0.42, 0.31);
        break;
      case 'jump':
        this.tone('triangle', 110, 570, 0.24, 0.14);
        break;
      case 'swing':
        this.tone('noise', 850, 3100, 0.13, 0.28);
        break;
      case 'hit':
        this.tone('sine', 178, 40, 0.34, 0.92);
        this.tone('noise', 3700, 370, 0.23, 0.95);
        this.tone('triangle', 95, 27, 0.25, 0.56, 0.04);
        break;
      case 'block':
      case 'clash':
        this.tone('noise', 8400, 2400, 0.16, 0.55);
        note(960, 0.13, 0.11);
        note(1390, 0.1, 0.07);
        break;
      case 'power':
        this.tone('sawtooth', 150, 910, 0.54, 0.27);
        break;
      case 'fire':
        this.tone('square', 700, 48, 0.38, 0.16);
        this.tone('noise', 4200, 250, 0.43, 0.39);
        break;
      case 'ko':
        this.tone('triangle', 350, 36, 0.85, 0.77);
        this.tone('noise', 2400, 50, 0.92, 0.72);
        break;
      case 'over':
        [262, 330, 392, 523, 659, 784].forEach((hz, i) => note(hz, 0.45, 0.16, i * 0.11));
        break;
    }
  }

  play(run) {
    if (run === this.playing) return;
    this.playing = run;
    this.beatAt = this.ctx?.currentTime || 0;
    this.step = 0;
  }

  update() {
    if (!this.playing || !this.on || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.beatAt < now - 0.15) this.beatAt = now;
    while (this.beatAt < now + 0.085) {
      const dt = Math.max(0, this.beatAt - now);
      const i = this.step % 16;
      const bar = Math.floor(this.step / 16) % 8;
      const base = [38, 38, 34, 36, 38, 41, 34, 36][bar];
      const hz = (key) => 440 * 2 ** ((key - 69) / 12);
      if (i % 4 === 0) this.tone('sine', 142, 39, 0.2, 0.39, dt);
      if (i % 8 === 4) this.tone('noise', 2200, 640, 0.18, 0.2, dt);
      if (i % 2 === 0 || i === 15) this.tone('noise', 8900, 6000, i % 4 === 2 ? 0.12 : 0.05, 0.1, dt);
      if (![4, 8, 12, 15].includes(i)) {
        const f = hz(base + [0, 12, 0, 0, 0, 7, 0, 12, 0, 12, 0, 7, 0, 0, 12, 0][i]);
        this.tone('sawtooth', f, f, 0.14, 0.08, dt);
      }
      const melody = (
        bar % 2
          ? [12, 0, 7, 0, 0, 3, 7, 0, 5, 0, 3, 0, 0, 7, 0, 0]
          : [0, 0, 7, 0, 12, 0, 15, 0, 14, 0, 0, 7, 0, 5, 0, 0]
      )[i];
      if (melody) {
        const f = hz(base + 12 + melody);
        this.tone('square', f, f, 0.28, 0.05, dt);
        this.tone('triangle', f * 2, f * 2, 0.4, 0.04, dt + 0.09);
      }
      this.step++;
      this.beatAt += 60 / 134 / 4;
    }
  }
}
