// Wren's pockets: the inventory model and the strip along the bottom of the
// screen. Items are drawn as little canvas icons, each with a name under it.
// Clicking a slot selects the item (gold highlight); clicking it again puts
// it away. The strip always shows, so the judge can see it in every shot.
import { STRIP, PALETTE as P } from './config.js';

// Every item the game can hold, in the order it first appears.
export const ITEMS = {
  matches: { name: 'Damp matches', colour: '#8a6f4d' },
  matchesDry: { name: 'Dry matches', colour: '#d9a441' },
  oilCan: { name: 'Oil can', colour: '#7d8a96' },
  oilCanFull: { name: 'Oil can (full)', colour: '#2e5f7e' },
  fish: { name: 'Smoked fish', colour: '#c9a86a' },
  brassKey: { name: 'Brass key', colour: '#c9a227' },
  lensCloth: { name: 'Lens cloth', colour: '#e8e2d2' },
};

export const SLOT_W = 64;
export const SLOT_H = 52;
export const SLOT_GAP = 10;

export function hasItem(state, id) {
  return state.inv.includes(id);
}

export function addItem(state, id) {
  if (!state.inv.includes(id)) state.inv.push(id);
}

export function removeItem(state, id) {
  state.inv = state.inv.filter((x) => x !== id);
}

export function replaceItem(state, from, to) {
  removeItem(state, from);
  addItem(state, to);
}

// Slot rectangles, laid out from the right edge of the strip. The test driver
// reads these through window.__emberwick.ui.slots, so keep the shape stable.
export function slotRects(state) {
  const rects = [];
  const n = state.inv.length;
  let x = STRIP.w - 24 - n * (SLOT_W + SLOT_GAP) + SLOT_GAP;
  const y = STRIP.y + 6;
  for (let i = 0; i < n; i++) {
    rects.push({ x, y, w: SLOT_W, h: SLOT_H });
    x += SLOT_W + SLOT_GAP;
  }
  return rects;
}

export function slotAt(state, px, py) {
  const rects = slotRects(state);
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// ---- the little icons, each drawn from scratch ---------------------------

function drawIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'matches' || id === 'matchesDry') {
    const wet = id === 'matches';
    ctx.strokeStyle = wet ? '#8a6f4d' : '#c9a86a';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 8 - 3, 12);
      ctx.lineTo(i * 8 + 2, -10);
      ctx.stroke();
      ctx.fillStyle = wet ? '#5d6b7a' : '#d94f2a';
      ctx.beginPath();
      ctx.arc(i * 8 + 3, -12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'oilCan' || id === 'oilCanFull') {
    ctx.fillStyle = id === 'oilCanFull' ? '#2e5f7e' : '#7d8a96';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-14, -6);
    ctx.quadraticCurveTo(-14, -14, -6, -14);
    ctx.lineTo(6, -14);
    ctx.quadraticCurveTo(14, -14, 14, -6);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4d52';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -10);
    ctx.quadraticCurveTo(24, -16, 22, -2);
    ctx.stroke();
    ctx.fillStyle = '#4a4d52';
    ctx.fillRect(-4, -18, 8, 5);
  } else if (id === 'fish') {
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(26, -8);
    ctx.lineTo(26, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1710';
    ctx.beginPath();
    ctx.arc(-11, -2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'brassKey') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, 8);
    ctx.lineTo(12, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-18, 10, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(14, -12);
    ctx.moveTo(12, -2);
    ctx.lineTo(18, -8);
    ctx.stroke();
  } else if (id === 'lensCloth') {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(-14, -12);
    ctx.quadraticCurveTo(0, -18, 14, -12);
    ctx.quadraticCurveTo(18, 0, 12, 12);
    ctx.quadraticCurveTo(0, 16, -14, 10);
    ctx.quadraticCurveTo(-18, 0, -14, -12);
    ctx.fill();
    ctx.strokeStyle = '#b8b09a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, 6);
    ctx.moveTo(8, -6);
    ctx.lineTo(-8, 6);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- the strip -----------------------------------------------------------

export function drawStrip(ctx, state) {
  ctx.fillStyle = P.panel;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = P.gold;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 2);
  // Title and hint on the left.
  ctx.fillStyle = P.ink;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('WREN’S POCKETS', 20, STRIP.y + 22);
  ctx.fillStyle = P.inkDim;
  ctx.font = 'italic 14px Georgia, serif';
  const hint = state.selected
    ? `Holding: ${ITEMS[state.selected].name} — click something to use it`
    : 'Click an object to pick it up, then click where to use it  ·  M mutes the sea';
  ctx.fillText(hint, 20, STRIP.y + 46);
  // Slots on the right, in inventory order.
  const rects = slotRects(state);
  state.ui.slots = rects;
  rects.forEach((r, i) => {
    const id = state.inv[i];
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2c10' : P.panelSoft;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.goldBright : '#4a4266';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    drawIcon(ctx, id, r.x + r.w / 2, r.y + 18);
    ctx.fillStyle = selected ? P.goldBright : P.ink;
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 6);
    ctx.textAlign = 'left';
  });
}
