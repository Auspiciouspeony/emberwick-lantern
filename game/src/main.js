// The Lantern of Emberwick: boot, game state, and the frame loop.
// A point and click adventure in one canvas: Wren, new keeper of the
// Emberwick lighthouse, must relight the great lamp before the ship
// Merryweather reaches the rocks.
import { W, H, GROUND_Y } from './config.js';
import { buildDecor } from './scenes.js';
import { attachInput, updateWalk } from './input.js';
import { drawFrame } from './render.js';
import { applyShot } from './shots.js';
import { makeParticles, updateParticles, spawnSmoke, spawnEmber, spawnFirefly } from './particles.js';
import { startSea, blip, gullCry } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function readParams() {
  const q = new URLSearchParams(window.location.search);
  const seed = Number(q.get('seed')) || 7;
  return { seed, shot: q.get('shot') };
}

function freshState(seed) {
  return {
    phase: 'title',
    scene: 'cliff',
    seed,
    time: 0,
    decor: buildDecor(seed),
    particles: makeParticles(),
    wren: { x: 950, dir: -1, walking: false, targetX: null, pendingAction: null },
    inv: ['matches', 'oilCan'],
    selected: null,
    flags: {
      metBram: false, tookFish: false, fedCat: false, tookCloth: false,
      matchesDry: false, doorOpen: false, lensClean: false, oilFilled: false,
      lampLit: false, lookedScope: false,
    },
    shipStage: 0,
    dialogue: null,
    moves: 0,
    winAt: null,
    hover: null,
    highlight: null,
    mouse: { x: 0, y: 0 },
    ui: { slots: [] },
  };
}

const params = readParams();
let state = freshState(params.seed);

function startGame() {
  state.phase = 'play';
  startSea();
  blip(660, 0.1, 0.12);
}

function restartGame() {
  state = freshState(state.seed);
  state.phase = 'title';
}

attachInput(canvas, state, { startGame, restartGame });

// A staged screenshot state, when the URL asks for one.
if (params.shot) applyShot(state, params.shot);

// ---- ambient life: smoke, embers, fireflies, gulls ------------------------
let smokeTimer = 0;
let emberTimer = 0;
let fireflyTimer = 2;
let gullTimer = 9;

function spawnAmbient(dt) {
  smokeTimer -= dt;
  if (smokeTimer <= 0) {
    smokeTimer = 0.45;
    if (state.scene === 'cliff') spawnSmoke(state.particles.list, 207, 348, state.time);
  }
  if (state.flags.lampLit) {
    emberTimer -= dt;
    if (emberTimer <= 0) {
      emberTimer = 0.24;
      const lx = state.scene === 'lamp' ? 640 : 1065;
      const ly = state.scene === 'lamp' ? 340 : 167;
      spawnEmber(state.particles.list, lx, ly);
    }
  }
  fireflyTimer -= dt;
  if (fireflyTimer <= 0) {
    fireflyTimer = 2.6;
    if (state.scene === 'cliff' && state.phase !== 'title') spawnFirefly(state.particles.list);
  }
  gullTimer -= dt;
  if (gullTimer <= 0) {
    gullTimer = 11 + Math.random() * 9;
    if (state.scene === 'cliff') gullCry();
  }
}

// ---- the frame loop --------------------------------------------------------
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  updateWalk(state, dt);
  updateParticles(state.particles.list, dt);
  spawnAmbient(dt);
  if (state.winAt !== null && state.time >= state.winAt) {
    state.winAt = null;
    state.phase = 'win';
    state.scene = 'cliff';
    state.wren.x = 700;
    state.wren.dir = 1;
    state.dialogue = null;
    state.selected = null;
  }
  drawFrame(ctx, state, state.time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// The debug handle the playtest driver reads: state, and the inventory slots
// the strip laid out this frame. Getters, so a restart still shows the live
// state rather than the one from boot.
window.__emberwick = {};
Object.defineProperty(window.__emberwick, 'state', { get: () => state });
Object.defineProperty(window.__emberwick, 'ui', { get: () => state.ui });
