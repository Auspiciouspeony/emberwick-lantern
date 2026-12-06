// main.js — the bootstrap: state, the game loop, walking, and the ?seed= / ?shot= hooks.
// One job: run the game. Everything else lives in its own file.

import { W, H, WALK_SPEED } from './config.js';
import { mulberry32 } from './random.js';
import { initScatter } from './art.js';
import { freshParticles, updateParticles } from './particles.js';
import { freshFlags } from './puzzles.js';
import { drawTitle, drawWin, drawGame } from './render.js';
import { bindInput, freshUi, handleClick, advanceDialogue, arriveAt, showNote } from './input.js';
import { applyShot, SHOT_TIME } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) >>> 0;
const shot = params.get('shot');

const rng = mulberry32(seed);
initScatter(rng);

function freshState() {
  return {
    phase: shot ? 'play' : 'title',
    scene: 'cliff',
    wren: { x: 200, tx: 200, dir: 1, walking: false, frame: 0 },
    flags: freshFlags(),
    inv: ['matches'],
    selected: null,
    dialogue: null,
    pendingAct: null,
    particles: freshParticles(rng),
    winTimer: 0,
  };
}

const state = freshState();
const ui = freshUi();
if (shot) applyShot(state, ui, shot);

const api = {
  click(x, y) { handleClick(state, ui, x, y, timeNow()); },
  advance() {
    if (state.phase === 'title') { state.phase = 'play'; return; }
    if (state.dialogue) advanceDialogue(state, ui);
  },
  restart() { Object.assign(state, freshState()); state.phase = 'play'; },
  help() { showNote(ui, 'Click to walk. Click people and objects to talk and use them. Right-click to look. M mutes.', timeNow()); },
};
bindInput(canvas, state, ui, api);

// A small handle for the maker's own playtests (and nothing else): the live state.
window.__emberwick = { state, ui, seed };

function timeNow() { return performance.now() / 1000; }

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let last = timeNow();
let t = shot ? SHOT_TIME : 0;

function frame(nowMs) {
  const now = nowMs / 1000;
  let dt = Math.min(0.05, now - last);
  last = now;
  if (!shot) t += dt;
  else { t = SHOT_TIME; dt = 0; }

  // Walking: Wren moves toward her target, then acts on arrival.
  const w = state.wren;
  if (w.walking && state.phase === 'play') {
    const dx = w.tx - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.tx;
      w.walking = false;
      arriveAt(state, ui, now);
    } else {
      w.dir = dx > 0 ? 1 : -1;
      w.x += Math.sign(dx) * step;
      w.frame += dt * 12;
    }
  }

  const storm = state.flags.lampLit ? 0.9 : 0.25 + state.flags.steps * 0.12;
  updateParticles(state.particles, dt, state.scene === 'lamp' ? 0 : storm, state.flags.lampLit);

  // The win screen arrives a beat after the lamp catches.
  if (state.flags.lampLit && state.phase === 'play' && !state.dialogue) {
    state.winTimer += dt;
    if (state.winTimer > 1.6) state.phase = 'win';
  }

  ctx.clearRect(0, 0, W, H);
  if (state.phase === 'title') drawTitle(ctx, t);
  else if (state.phase === 'win') drawWin(ctx, state, t);
  else drawGame(ctx, state, ui, t);

  document.getElementById('status').textContent =
    state.phase === 'title' ? 'The Lantern of Emberwick. Click or press Space to begin.'
    : state.dialogue ? `${state.dialogue.lines[state.dialogue.i].who}: ${state.dialogue.lines[state.dialogue.i].text}`
    : state.scene === 'lamp' ? 'The lamp room.' : 'The cliff above Emberwick.';

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
