// Synthesised sound only: clicks, dial ticks, lock thunks, rain hush.
// No audio files, no network. The context wakes on the first click.
let ctx = null;
let rainGain = null;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startRain();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const c = ensure();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, c.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  o.connect(g).connect(c.destination);
  o.start();
  o.stop(c.currentTime + dur);
}

function noise(dur, gain = 0.08, freq = 900) {
  const c = ensure();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

function startRain() {
  if (!ctx || rainGain) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06;
    d[i] = last * 2.4;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.035;
  src.connect(rainGain).connect(ctx.destination);
  src.start();
}

export const sfx = {
  wake() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
  click() { tone(660, 0.05, 'triangle', 0.06); },
  pickup() { tone(520, 0.09, 'triangle', 0.1, 260); },
  drawer() { noise(0.22, 0.1, 500); tone(140, 0.18, 'sine', 0.08, -40); },
  lamp() { tone(1180, 0.16, 'sine', 0.05, 420); },
  scale() { tone(220, 0.2, 'sine', 0.09, -60); noise(0.08, 0.05, 1400); },
  key() { tone(880, 0.05, 'square', 0.035); },
  dial() { tone(340, 0.06, 'square', 0.05, 90); },
  denied() { tone(160, 0.22, 'sawtooth', 0.07, -50); },
  unlock() {
    tone(392, 0.12, 'triangle', 0.12);
    setTimeout(() => tone(587, 0.14, 'triangle', 0.12), 90);
    setTimeout(() => tone(784, 0.22, 'triangle', 0.12), 180);
    noise(0.1, 0.06, 2200);
  },
  thunk() { tone(82, 0.3, 'sine', 0.18, -24); noise(0.16, 0.08, 300); },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) =>
      setTimeout(() => tone(f, 0.34, 'triangle', 0.12), i * 130));
  },
};
