// audio.js — every sound is synthesised with WebAudio: no audio files, no network.
// One job: make noise. The game calls these; nothing here knows about puzzles.

let ctx = null;
let muted = false;
let waveNodes = null;

export function ensureAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    startWaves();
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (ctx) ctx.suspend().catch(() => {});
  if (ctx && !muted) ctx.resume().catch(() => {});
  return muted;
}
export function isMuted() { return muted; }

function startWaves() {
  // Looping sea wash: brown noise through a slow-breathing lowpass filter.
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420; filter.Q.value = 0.6;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(); lfo.start();
  waveNodes = { src, lfo };
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const sfx = {
  step() { tone(180 + Math.random() * 60, 0.07, 'triangle', 0.05); },
  pickup() { tone(660, 0.12, 'sine', 0.12); tone(990, 0.18, 'sine', 0.1, 0.07); },
  blip() { tone(520, 0.06, 'square', 0.045); },
  talk() { tone(440 + Math.random() * 120, 0.08, 'sine', 0.06); },
  unlock() { tone(220, 0.1, 'square', 0.08); tone(330, 0.14, 'square', 0.08, 0.09); tone(440, 0.2, 'square', 0.08, 0.18); },
  denied() { tone(160, 0.16, 'sawtooth', 0.06, 0, 110); },
  splash() { tone(300, 0.3, 'sine', 0.08, 0, 90); },
  pour() { tone(500, 0.4, 'sine', 0.05, 0, 240); },
  strike() { tone(1200, 0.05, 'square', 0.07); tone(900, 0.1, 'sawtooth', 0.05, 0.03); },
  lampOn() {
    tone(196, 0.5, 'sine', 0.1); tone(294, 0.5, 'sine', 0.08, 0.05);
    tone(392, 0.8, 'sine', 0.1, 0.15); tone(523, 1.0, 'sine', 0.08, 0.3);
  },
  gull() { tone(1400, 0.18, 'sine', 0.04, 0, 900); tone(1500, 0.14, 'sine', 0.03, 0.16, 1100); },
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.14));
    tone(1318, 0.9, 'triangle', 0.08, 0.6);
  },
  meow() { tone(700, 0.22, 'sine', 0.07, 0, 950); tone(950, 0.18, 'sine', 0.05, 0.2, 700); },
};
