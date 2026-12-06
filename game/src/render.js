// render.js — one frame of the game: scene, people, dialogue box, inventory strip,
// cursor, and the title / win screens. One job: draw the current state.

import { W, H, PAL, STRIP_Y, DIALOGUE_H, GROUND_Y } from './config.js';
import {
  drawSky, drawSea, drawCliffGround, drawLighthouse, drawCottage,
  drawBenchAndProps, drawCat, drawBram, drawWren, drawLampRoom,
} from './art.js';
import { drawStrip } from './inventory.js';
import { drawGulls, drawSparks, drawRain } from './particles.js';
import { hotspotsFor } from './scenes.js';
import { score, rankFor } from './puzzles.js';

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawTitle(ctx, t) {
  drawSky(ctx, t, 0.25);
  drawSea(ctx, t);
  drawCliffGround(ctx, t);
  drawLighthouse(ctx, t, false, false);
  drawCottage(ctx, t);
  ctx.fillStyle = 'rgba(13,21,38,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('A POINT AND CLICK ADVENTURE', W / 2, 168);
  ctx.fillStyle = PAL.paper;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('The Lantern', W / 2, 240);
  ctx.fillText('of Emberwick', W / 2, 308);
  ctx.fillStyle = PAL.paperDim;
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The lamp is dark. The ship is coming. You are the keeper now.', W / 2, 356);
  ctx.fillStyle = PAL.paper;
  ctx.font = '17px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.globalAlpha = blink;
  ctx.fillText('Click or press Space to begin', W / 2, 430);
  ctx.globalAlpha = 1;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = PAL.paperDim;
  ctx.fillText('Click to walk · click people and objects to talk and use them · right-click to look', W / 2, 470);
  ctx.fillText('M mutes the sea · H shows this help again', W / 2, 494);
}

export function drawWin(ctx, state, t) {
  drawSky(ctx, t, 0.9);
  drawSea(ctx, t);
  drawCliffGround(ctx, t);
  drawLighthouse(ctx, t, true, true);
  // The beam sweeps out over the sea.
  const cx = 1053, cy = 276;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.25 + Math.sin(t * 0.4) * 0.12);
  const bg = ctx.createLinearGradient(0, 0, -900, 0);
  bg.addColorStop(0, 'rgba(255,230,150,0.75)');
  bg.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-900, -90); ctx.lineTo(-900, 90); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
  ctx.restore();
  // The Merryweather, safe, riding the beam.
  ctx.fillStyle = '#2e2836';
  ctx.beginPath();
  ctx.moveTo(300, 520); ctx.lineTo(420, 520); ctx.lineTo(400, 545); ctx.lineTo(320, 545); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9c39a';
  ctx.fillRect(355, 470, 6, 52);
  ctx.fillStyle = '#f7efdd';
  ctx.beginPath(); ctx.moveTo(361, 474); ctx.lineTo(361, 512); ctx.lineTo(400, 512); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(358, 468, 5, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(13,21,38,0.55)';
  ctx.fillRect(0, 0, W, H);
  const s = score(state);
  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.gold;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', W / 2, 190);
  ctx.fillStyle = PAL.paper;
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText('The Merryweather is safe.', W / 2, 256);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = PAL.paperDim;
  ctx.fillText('Her captain dips his lantern twice in thanks — and somewhere below,', W / 2, 300);
  ctx.fillText('Mischief the cat purrs herself to sleep on the warm step.', W / 2, 328);
  ctx.fillStyle = PAL.paper;
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Score ${s} — ${rankFor(s)}`, W / 2, 392);
  ctx.font = '16px Georgia, serif';
  const blink = 0.6 + 0.4 * Math.sin(t * 2.4);
  ctx.globalAlpha = blink;
  ctx.fillText('Press R to keep the light another night', W / 2, 446);
  ctx.globalAlpha = 1;
}

export function drawGame(ctx, state, ui, t) {
  const f = state.flags;
  const storm = f.lampLit ? 0.9 : 0.25 + f.steps * 0.12;
  if (state.scene === 'lamp') {
    drawLampRoom(ctx, t, f);
  } else {
    drawSky(ctx, t, storm);
    drawSea(ctx, t);
    drawCliffGround(ctx, t);
    drawCottage(ctx, t);
    drawBenchAndProps(ctx, t, f);
    drawLighthouse(ctx, t, f.lampLit, f.doorOpen);
    drawBram(ctx, 365, 512, t, !!state.dialogue);
    drawCat(ctx, 665, 524, t, f.fedCat);
    drawGulls(ctx, state.particles, t);
    drawRain(ctx, state.particles);
  }
  // Hotspot glints: a soft sparkle on anything usable, so the scene reads as a game.
  if (state.scene !== 'lamp' || true) {
    for (const h of hotspotsFor(state.scene)) {
      const pulse = 0.35 + 0.3 * Math.sin(t * 2 + h.x);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = PAL.gold;
      ctx.beginPath();
      ctx.arc(h.x, h.y - h.r - 6, 3, 0, 6.29); ctx.fill();
      ctx.globalAlpha = pulse * 0.5;
      ctx.beginPath(); ctx.arc(h.x, h.y - h.r - 6, 7, 0, 6.29); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // Wren walks in front of the scenery.
  const w = state.wren;
  if (state.scene === 'lamp') drawWren(ctx, w.x, 560, w.dir, w.walking, w.frame, t);
  else drawWren(ctx, w.x, GROUND_Y + 84, w.dir, w.walking, w.frame, t);
  drawSparks(ctx, state.particles);

  // Hover label: what this is, and what clicking does.
  if (ui.hover && !state.dialogue) {
    ctx.textAlign = 'center';
    ctx.font = '600 15px Georgia, serif';
    const label = `${ui.hover.verb === 'talk' ? 'Talk to' : ui.hover.verb === 'look' ? 'Look at' : 'Use'} ${ui.hover.label}`;
    const tw = ctx.measureText(label).width + 24;
    const lx = Math.max(tw / 2 + 8, Math.min(W - tw / 2 - 8, ui.mouse.x));
    ctx.fillStyle = 'rgba(16,12,28,0.9)';
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, ui.mouse.y - 44, tw, 28, 8); ctx.fill();
    ctx.fillStyle = PAL.paper;
    ctx.fillText(label, lx, ui.mouse.y - 29);
  }

  // Narrator line (Wren thinking), fading above the strip.
  if (ui.note && ui.noteUntil > t) {
    ctx.textAlign = 'center';
    ctx.font = 'italic 17px Georgia, serif';
    const lines = wrapText(ctx, ui.note, 900);
    const y0 = STRIP_Y - 18 - (lines.length - 1) * 22;
    ctx.fillStyle = 'rgba(16,12,28,0.85)';
    const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 32;
    ctx.beginPath(); ctx.roundRect(W / 2 - maxW / 2, y0 - 20, maxW, lines.length * 22 + 14, 8); ctx.fill();
    ctx.fillStyle = PAL.paper;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * 22));
  }

  // Dialogue box: centred but narrow, so Wren stays visible beside it.
  if (state.dialogue) {
    const d = state.dialogue;
    const line = d.lines[d.i];
    const boxY = H - DIALOGUE_H - 84;
    const boxX = 260, boxW = W - 520;
    ctx.fillStyle = 'rgba(16,12,28,0.94)';
    ctx.beginPath(); ctx.roundRect(boxX, boxY, boxW, DIALOGUE_H, 12); ctx.fill();
    ctx.strokeStyle = PAL.gold; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.gold;
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(line.who, boxX + 28, boxY + 28);
    ctx.fillStyle = PAL.paper;
    ctx.font = '18px Georgia, serif';
    const lines = wrapText(ctx, line.text, boxW - 56);
    lines.forEach((l, i) => ctx.fillText(l, boxX + 28, boxY + 56 + i * 24));
    ctx.textAlign = 'right';
    ctx.fillStyle = PAL.paperDim;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(d.i + 1 < d.lines.length ? 'click to continue ▸' : 'click to close ▸', boxX + boxW - 28, boxY + DIALOGUE_H - 14);
  }

  // Inventory strip (always on top).
  ui.slots = drawStrip(ctx, state.inv, state.selected, ui.hoverSlot, t);

  // Custom cursor: an arrow plus a small badge for the hover verb.
  if (ui.mouse.inside) {
    const { x, y } = ui.mouse;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#f7efdd';
    ctx.strokeStyle = '#14101e';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 18); ctx.lineTo(5, 13); ctx.lineTo(9, 20); ctx.lineTo(12, 18); ctx.lineTo(8, 11); ctx.lineTo(14, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (ui.hover) {
      ctx.fillStyle = PAL.gold;
      ctx.beginPath(); ctx.arc(20, -4, 11, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#14101e';
      ctx.font = '700 12px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const mark = ui.hover.verb === 'talk' ? '…' : ui.hover.verb === 'look' ? '◉' : '✋';
      ctx.fillText(mark, 20, -3);
    }
    ctx.restore();
  }
}
