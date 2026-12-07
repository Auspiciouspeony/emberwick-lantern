// All sound is synthesised with WebAudio: no audio files, no network.
// The sea is looped filtered noise, gulls are little pitch slides, and every
// action answers with a short blip or chime. M toggles it; it starts muted
// until the first click, because browsers need a user gesture for audio.
let ctx = null;
let muted = false;
let seaNodes = null;

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

// Start the sea: brown-ish noise through a low-pass filter, swelling slowly.
export function startSea() {
  const ac = ensureCtx();
  if (!ac || seaNodes) return;
  const len = ac.sampleRate * 3;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ac.createGain();
  gain.gain.value = 0.0;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start();
  lfo.start();
  gain.gain.linearRampToValueAtTime(muted ? 0 : 0.05, ac.currentTime + 2);
  seaNodes = { gain };
}

// A short sine blip at a frequency, fading out — clicks, picks, steps.
export function blip(freq = 660, dur = 0.09, vol = 0.12) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + dur + 0.02);
}

// Two-note chime for a puzzle solved, three notes for the lamp lit.
export function chime(notes = [523, 659, 784]) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  notes.forEach((f, i) => {
    setTimeout(() => blip(f, 0.35, 0.14), i * 110);
  });
}

// A gull cry: a quick downward slide, quiet and far away.
export function gullCry() {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(1180, ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(760, ac.currentTime + 0.22);
  g.gain.setValueAtTime(0.035, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);
  o.connect(g);
  g.connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + 0.3);
}

export function toggleMute() {
  muted = !muted;
  if (seaNodes && ctx) {
    seaNodes.gain.gain.linearRampToValueAtTime(muted ? 0 : 0.05, ctx.currentTime + 0.3);
  }
  return muted;
}

export function isMuted() {
  return muted;
}
