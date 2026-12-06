// inventory.js — the strip at the bottom of the screen: what Wren carries,
// which item is in her hand, and the little pictures for each one.
// One job: the bag. puzzles.js decides what goes in and out.

import { ITEMS, STRIP_Y, W } from './config.js';

export function hasItem(inv, id) { return inv.includes(id); }

export function addItem(inv, id) {
  if (!inv.includes(id)) inv.push(id);
  return inv;
}

export function removeItem(inv, id) {
  const i = inv.indexOf(id);
  if (i >= 0) inv.splice(i, 1);
  return inv;
}

export function replaceItem(inv, from, to) {
  removeItem(inv, from);
  addItem(inv, to);
  return inv;
}

// Draw one item's icon inside a 44px box. Pure shapes — no images.
export function drawItemIcon(ctx, icon, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  if (icon === 'matches' || icon === 'matchesDry') {
    ctx.strokeStyle = '#8a6a44';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 7, 10); ctx.lineTo(i * 7 + 2, -8); ctx.stroke();
      ctx.fillStyle = icon === 'matchesDry' ? '#e86a3f' : '#5a6a7a';
      ctx.beginPath(); ctx.arc(i * 7 + 2, -11, 3.4, 0, 6.29); ctx.fill();
    }
    if (icon === 'matches') {
      ctx.fillStyle = 'rgba(90,140,180,0.8)';
      ctx.beginPath(); ctx.arc(8, 12, 3, 0, 6.29); ctx.arc(-6, 13, 2.4, 0, 6.29); ctx.fill();
    }
  } else if (icon === 'oilCan' || icon === 'oilCanFull') {
    ctx.fillStyle = '#7a8894';
    ctx.beginPath(); ctx.roundRect(-12, -6, 24, 20, 4); ctx.fill();
    ctx.fillStyle = '#5a6672';
    ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(20, -12); ctx.lineTo(20, -2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a6672';
    ctx.beginPath(); ctx.arc(-2, -8, 6, Math.PI, 0); ctx.stroke();
    if (icon === 'oilCanFull') {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(22, -13, 2.6, 0, 6.29); ctx.fill();
    }
  } else if (icon === 'fish') {
    ctx.fillStyle = '#b8a88a';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-21, -6); ctx.lineTo(-21, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c1410';
    ctx.beginPath(); ctx.arc(8, -1, 1.6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#8a7a68';
    ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(-4, 5); ctx.moveTo(2, -5); ctx.lineTo(2, 5); ctx.stroke();
  } else if (icon === 'brassKey') {
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-8, 0, 7, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(16, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(11, 6); ctx.moveTo(16, 0); ctx.lineTo(16, 6); ctx.stroke();
  } else if (icon === 'lensCloth') {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(12, -12); ctx.lineTo(10, 10); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a8894';
    ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(8, -6); ctx.moveTo(-8, 3); ctx.lineTo(8, 1); ctx.stroke();
  }
  ctx.restore();
}

export function drawStrip(ctx, inv, selected, hoverSlot, time) {
  ctx.fillStyle = 'rgba(16,12,28,0.92)';
  ctx.fillRect(0, STRIP_Y, W, 72);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(0, STRIP_Y, W, 2);
  ctx.fillStyle = '#f7efdd';
  ctx.font = '600 13px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('WREN’S POCKETS', 18, STRIP_Y + 16);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = '#d8cbb0';
  ctx.fillText(selected ? `Holding: ${ITEMS[selected].name} — click something to use it` : 'Click an object to pick it up, then click where to use it  ·  M mutes the sea', 18, STRIP_Y + 38);
  // Slots, right side.
  const slotW = 64, slotH = 48, gap = 10;
  const totalW = inv.length * (slotW + gap);
  let x = W - 18 - totalW;
  const slots = [];
  inv.forEach((id, i) => {
    const sx = x + i * (slotW + gap);
    const sy = STRIP_Y + 12;
    const hot = hoverSlot === i || selected === id;
    ctx.fillStyle = selected === id ? '#f2c14e' : hot ? '#4a4058' : '#2e2836';
    ctx.beginPath(); ctx.roundRect(sx, sy, slotW, slotH, 8); ctx.fill();
    ctx.strokeStyle = selected === id ? '#14101e' : '#6a6258';
    ctx.lineWidth = selected === id ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, ITEMS[id].icon, sx + slotW / 2, sy + 20, 1);
    ctx.fillStyle = selected === id ? '#14101e' : '#f7efdd';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, sx + slotW / 2, sy + 42);
    slots.push({ id, x: sx, y: sy, w: slotW, h: slotH });
  });
  return slots;
}
