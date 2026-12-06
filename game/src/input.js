// input.js — mouse and keyboard: where the pointer is, what it hovers,
// and turning a click into a walk order or a hotspot action.
// One job: input. puzzles.js decides what the click means.

import { W, H, STRIP_Y } from './config.js';
import { hotspotsFor, walkBounds } from './scenes.js';
import { actOn } from './puzzles.js';
import { bramLines } from './dialogue.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';
import { burstSparks } from './particles.js';

export function freshUi() {
  return {
    mouse: { x: 0, y: 0, inside: false },
    hover: null,
    hoverSlot: -1,
    slots: [],
    note: null,
    noteUntil: 0,
  };
}

function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (clientX - r.left) * (W / r.width),
    y: (clientY - r.top) * (H / r.height),
  };
}

function pickHotspot(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of hotspotsFor(state.scene)) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d < h.r + 14 && d < bestD) { best = h; bestD = d; }
  }
  return best;
}

export function bindInput(canvas, state, ui, api) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    ui.mouse.x = p.x; ui.mouse.y = p.y; ui.mouse.inside = true;
    ui.hover = null;
    ui.hoverSlot = -1;
    if (p.y < STRIP_Y && !state.dialogue) ui.hover = pickHotspot(state, p.x, p.y);
    if (p.y >= STRIP_Y) {
      ui.slots.forEach((s, i) => {
        if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) ui.hoverSlot = i;
      });
    }
  });
  canvas.addEventListener('pointerleave', () => { ui.mouse.inside = false; ui.hover = null; });

  canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.phase !== 'play') return;
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    const h = pickHotspot(state, p.x, p.y);
    if (h) showNote(ui, h.look);
  });

  canvas.addEventListener('pointerdown', (e) => {
    ensureAudio();
    if (e.button !== 0) return;
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    api.click(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      ensureAudio();
      const m = toggleMute();
      showNote(ui, m ? 'The sea goes quiet.' : 'The sea comes back.');
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      api.advance();
    }
    if ((e.key === 'r' || e.key === 'R') && state.phase === 'win') api.restart();
    if (e.key === 'Escape' && state.selected) { state.selected = null; }
    if (e.key === 'h' || e.key === 'H') api.help();
  });
}

export function showNote(ui, text, now = performance.now() / 1000) {
  ui.note = text;
  ui.noteUntil = now + 4.5;
}

// The click itself: title -> play, dialogue -> advance, strip -> select item,
// hotspot -> walk there then act, ground -> walk.
export function handleClick(state, ui, x, y, now) {
  if (state.phase === 'title') { state.phase = 'play'; sfx.blip(); return; }
  if (state.phase === 'win') return;
  if (state.dialogue) { advanceDialogue(state, ui); return; }

  // Inventory strip: select / deselect an item.
  if (y >= STRIP_Y) {
    for (const s of ui.slots) {
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
        state.selected = state.selected === s.id ? null : s.id;
        sfx.blip();
        return;
      }
    }
    return;
  }

  const h = pickHotspot(state, x, y);
  if (h) {
    orderWalkThenAct(state, ui, h);
    return;
  }

  // Plain ground: walk there.
  const b = walkBounds(state.scene);
  const tx = Math.max(b.minX, Math.min(b.maxX, x));
  state.wren.tx = tx;
  state.wren.walking = true;
  state.selected = null;
}

function orderWalkThenAct(state, ui, hotspot) {
  state.wren.tx = hotspot.standX;
  state.wren.walking = true;
  state.pendingAct = hotspot;
}

export function arriveAt(state, ui, now) {
  const h = state.pendingAct;
  if (!h) return;
  state.pendingAct = null;
  const res = actOn(state, h);
  if (res.talk) {
    openDialogue(state);
  } else if (res.say) {
    showNote(ui, res.say, now);
    if (state.flags.lampLit) burstSparks(state.particles, 640, 330, 22);
  }
}

export function openDialogue(state) {
  state.dialogue = { lines: bramLines(state.flags), i: 0 };
  sfx.talk();
}

export function advanceDialogue(state, ui) {
  const d = state.dialogue;
  if (!d) return;
  if (d.i + 1 < d.lines.length) { d.i++; sfx.talk(); }
  else { state.dialogue = null; }
}
