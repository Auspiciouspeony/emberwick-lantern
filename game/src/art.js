// art.js — every picture in the game is painted here, in code: dusk sky, sea, rocks,
// lighthouse, cottage, the two people and the cat. No image files anywhere.
// One job: draw things. Game logic never lives here.

import { PAL, W, H, GROUND_Y } from './config.js';
import { range } from './random.js';

// Precomputed scatter, seeded once per page load so stars and tufts never jump.
let scatter = null;
export function initScatter(rng) {
  scatter = {
    stars: Array.from({ length: 90 }, () => ({ x: rng() * W, y: rng() * 190, r: range(rng, 0.6, 1.8), tw: range(rng, 0, 6.28) })),
    tufts: Array.from({ length: 46 }, () => ({ x: rng() * W, y: range(rng, GROUND_Y - 6, 640), s: range(rng, 0.7, 1.5) })),
    rocks: Array.from({ length: 9 }, () => ({ x: range(rng, 0, W), y: range(rng, 600, 640), w: range(rng, 26, 70), h: range(rng, 12, 30) })),
    foam: Array.from({ length: 26 }, () => ({ x: rng() * W, y: range(rng, 470, 560), len: range(rng, 20, 70), sp: range(rng, 0.2, 0.7) })),
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, t, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, PAL.skyTop);
  g.addColorStop(0.55, PAL.skyMid);
  g.addColorStop(0.85, PAL.skyLow);
  g.addColorStop(1, PAL.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 480);
  // Low sun, half-sunk into the sea haze.
  const sunG = ctx.createRadialGradient(880, 430, 6, 880, 430, 130);
  sunG.addColorStop(0, 'rgba(255,214,140,0.95)');
  sunG.addColorStop(0.4, 'rgba(240,150,80,0.55)');
  sunG.addColorStop(1, 'rgba(240,150,80,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(730, 280, 300, 220);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(880, 430, 34, 0, 6.29); ctx.fill();
  // Stars fading in at the top.
  for (const s of scatter.stars) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.9 + s.tw);
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // Storm clouds rolling in from the left as the story advances: soft and high.
  if (storm > 0) {
    ctx.fillStyle = `rgba(52,44,84,${0.14 + storm * 0.22})`;
    for (let i = 0; i < 4; i++) {
      const cx = ((t * 6 + i * 340) % (W + 360)) - 180;
      ctx.beginPath();
      ctx.ellipse(cx, 52 + i * 24, 150, 20, 0, 0, 6.29); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 80, 64 + i * 24, 110, 16, 0, 0, 6.29); ctx.fill();
    }
  }
}

export function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 460, 0, 570);
  g.addColorStop(0, PAL.seaLight);
  g.addColorStop(1, PAL.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, W, 110);
  // Sun road: a glittering path on the water.
  ctx.fillStyle = 'rgba(255,190,110,0.20)';
  for (let i = 0; i < 7; i++) {
    const y = 470 + i * 13;
    const w = 60 + i * 26;
    ctx.fillRect(880 - w / 2 + Math.sin(t * 0.8 + i) * 8, y, w, 3);
  }
  // Slow wave lines and drifting foam.
  ctx.strokeStyle = 'rgba(190,220,240,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const y = 478 + i * 18 + Math.sin(x * 0.02 + t * 0.9 + i * 1.7) * 3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,240,250,0.35)';
  for (const f of scatter.foam) {
    const x = ((f.x + t * 14 * f.sp) % (W + 80)) - 40;
    ctx.fillRect(x, f.y, f.len, 2);
  }
}

export function drawCliffGround(ctx, t) {
  // The cliff top: dark grass with a worn dirt path.
  const g = ctx.createLinearGradient(0, GROUND_Y - 40, 0, 648);
  g.addColorStop(0, PAL.grassLight);
  g.addColorStop(1, PAL.grassDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, GROUND_Y - 34, W, 648 - (GROUND_Y - 34));
  // Dirt path from the cottage door to the lighthouse.
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.moveTo(120, 648); ctx.lineTo(180, GROUND_Y + 6);
  ctx.lineTo(1010, GROUND_Y + 6); ctx.lineTo(1080, 648);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(60,40,20,0.35)';
  for (let i = 0; i < 26; i++) {
    const px = 200 + i * 32 + ((i * 37) % 20);
    ctx.fillRect(px, GROUND_Y + 22 + ((i * 53) % 60), 5, 3);
  }
  // Grass tufts and rocks.
  ctx.strokeStyle = '#5d8a44';
  ctx.lineWidth = 2;
  for (const tf of scatter.tufts) {
    ctx.beginPath();
    ctx.moveTo(tf.x, tf.y);
    ctx.lineTo(tf.x - 3 * tf.s, tf.y - 9 * tf.s);
    ctx.moveTo(tf.x + 2, tf.y);
    ctx.lineTo(tf.x + 2, tf.y - 11 * tf.s);
    ctx.moveTo(tf.x + 4, tf.y);
    ctx.lineTo(tf.x + 7 * tf.s, tf.y - 8 * tf.s);
    ctx.stroke();
  }
  for (const r of scatter.rocks) {
    ctx.fillStyle = PAL.rockLight;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.w / 2, r.h / 2, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = PAL.rockDark;
    ctx.beginPath();
    ctx.ellipse(r.x - 4, r.y + 3, r.w / 2.4, r.h / 3, 0, 0, 6.29); ctx.fill();
  }
  // Sea cliff edge at the bottom of the frame: rocks falling to the water.
  ctx.fillStyle = PAL.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 648); ctx.lineTo(0, 610); ctx.lineTo(90, 624); ctx.lineTo(210, 606);
  ctx.lineTo(330, 626); ctx.lineTo(470, 608); ctx.lineTo(600, 624); ctx.lineTo(740, 610);
  ctx.lineTo(880, 626); ctx.lineTo(1020, 608); ctx.lineTo(1150, 624); ctx.lineTo(1280, 610);
  ctx.lineTo(1280, 648); ctx.closePath(); ctx.fill();
}

export function drawLighthouse(ctx, t, lampLit, doorOpen) {
  const x = 1010;
  // Tower: white with two red bands, tapering slightly.
  ctx.fillStyle = PAL.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x, 300); ctx.lineTo(x + 86, 300); ctx.lineTo(x + 78, 560); ctx.lineTo(x + 8, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x + 2, 360); ctx.lineTo(x + 84, 360); ctx.lineTo(x + 82, 400); ctx.lineTo(x + 4, 400); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 5, 470); ctx.lineTo(x + 81, 470); ctx.lineTo(x + 79, 505); ctx.lineTo(x + 7, 505); ctx.closePath(); ctx.fill();
  // Lamp room: dark glass, glowing when lit.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(x + 14, 252, 58, 48);
  if (lampLit) {
    const lg = ctx.createRadialGradient(x + 43, 276, 4, x + 43, 276, 90);
    lg.addColorStop(0, 'rgba(255,230,150,0.95)');
    lg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = lg; ctx.fillRect(x - 50, 180, 190, 190);
    ctx.fillStyle = '#ffe89a';
    ctx.fillRect(x + 18, 256, 50, 40);
  } else {
    ctx.fillStyle = '#3a4152';
    ctx.fillRect(x + 18, 256, 50, 40);
    ctx.strokeStyle = '#14101e'; ctx.lineWidth = 2;
    ctx.strokeRect(x + 18, 256, 50, 40);
    ctx.beginPath(); ctx.moveTo(x + 43, 256); ctx.lineTo(x + 43, 296); ctx.stroke();
  }
  // Roof cap and railing.
  ctx.fillStyle = PAL.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x + 8, 252); ctx.lineTo(x + 78, 252); ctx.lineTo(x + 43, 226); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(x + 40, 214, 6, 14);
  // Door at the base.
  ctx.fillStyle = doorOpen ? '#1a1210' : PAL.woodDark;
  rr(ctx, x + 30, 500, 26, 60, 8); ctx.fill();
  if (!doorOpen) {
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(x + 50, 532, 3, 0, 6.29); ctx.fill();
  }
  // A small lit window halfway up.
  ctx.fillStyle = '#ffd98c';
  rr(ctx, x + 36, 420, 14, 18, 3); ctx.fill();
}

export function drawCottage(ctx, t) {
  const x = 60, y = 420;
  ctx.fillStyle = PAL.cottageWall;
  ctx.fillRect(x, y, 170, 140);
  // Roof.
  ctx.fillStyle = PAL.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(x - 14, y); ctx.lineTo(x + 85, y - 62); ctx.lineTo(x + 184, y); ctx.closePath(); ctx.fill();
  // Chimney with drifting smoke.
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(x + 140, y - 58, 22, 52);
  ctx.fillStyle = 'rgba(220,220,220,0.35)';
  for (let i = 0; i < 3; i++) {
    const sy = y - 66 - ((t * 12 + i * 26) % 78);
    ctx.beginPath();
    ctx.arc(x + 151 + Math.sin(t + i * 2) * 6, sy, 7 + i * 3, 0, 6.29); ctx.fill();
  }
  // Warm window.
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x + 96, y + 44, 52, 52);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(x + 101, y + 49, 42, 42);
  ctx.strokeStyle = PAL.woodDark; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 122, y + 49); ctx.lineTo(x + 122, y + 91);
  ctx.moveTo(x + 101, y + 70); ctx.lineTo(x + 143, y + 70);
  ctx.stroke();
  // Door with a hanging lantern beside it.
  ctx.fillStyle = PAL.woodDark;
  rr(ctx, x + 22, y + 66, 44, 74, 6); ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath(); ctx.arc(x + 58, y + 106, 3, 0, 6.29); ctx.fill();
  // The cottage lantern: the one lit light by the door.
  const lx = x + 76, ly = y + 78;
  const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  lg.addColorStop(0, 'rgba(255,210,120,0.8)');
  lg.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - 46, ly - 46, 92, 92);
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(lx - 7, ly - 12, 14, 24);
  ctx.fillStyle = '#ffe6a0';
  ctx.fillRect(lx - 4, ly - 8, 8, 16);
}

export function drawBenchAndProps(ctx, t, flags) {
  // Wooden bench where Bram sits, left of centre.
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(300, 512, 130, 12);
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(310, 524, 10, 34);
  ctx.fillRect(410, 524, 10, 34);
  ctx.fillRect(300, 470, 10, 44);
  // Bram's lunch pail by the bench leg.
  ctx.fillStyle = '#7a8894';
  rr(ctx, 446, 528, 26, 22, 4); ctx.fill();
  ctx.fillStyle = '#5a6672';
  ctx.fillRect(446, 524, 26, 5);
  // Oil barrel near the cottage.
  ctx.fillStyle = '#5e4630';
  ctx.beginPath(); ctx.ellipse(180, 540, 30, 34, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7a5a3c';
  ctx.beginPath(); ctx.ellipse(180, 512, 30, 10, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(180, 526, 30, 10, 0, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(180, 542, 30, 8, 0, 0, 6.29); ctx.stroke();
  // Woodpile by the lighthouse path.
  ctx.fillStyle = PAL.wood;
  for (let i = 0; i < 5; i++) {
    rr(ctx, 930 + (i % 2) * 8, 536 - Math.floor(i / 2) * 12, 34, 10, 5); ctx.fill();
  }
  // Telescope on its tripod, pointing at the sea.
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(820, 470); ctx.lineTo(806, 540);
  ctx.moveTo(820, 470); ctx.lineTo(834, 540);
  ctx.moveTo(820, 470); ctx.lineTo(820, 540);
  ctx.stroke();
  ctx.save();
  ctx.translate(820, 466); ctx.rotate(-0.5);
  ctx.fillStyle = '#8a6a3c';
  rr(ctx, -34, -9, 68, 18, 8); ctx.fill();
  ctx.fillStyle = '#2c4d6e';
  ctx.beginPath(); ctx.arc(36, 0, 9, 0, 6.29); ctx.fill();
  ctx.restore();
  // Low stone wall the cat sits on.
  ctx.fillStyle = '#6a6258';
  ctx.fillRect(600, 528, 130, 26);
  ctx.fillStyle = '#857c6e';
  ctx.fillRect(600, 528, 130, 8);
}

export function drawCat(ctx, x, y, t, fed) {
  // Mischief: an orange tabby, tail curled, watching the gulls.
  const bob = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#c97b2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, 0, 0, 6.29); ctx.fill();           // body
  ctx.beginPath(); ctx.arc(20, -12, 11, 0, 6.29); ctx.fill();                    // head
  ctx.beginPath(); ctx.moveTo(12, -20); ctx.lineTo(15, -30); ctx.lineTo(20, -21); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(24, -21); ctx.lineTo(27, -30); ctx.lineTo(30, -20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a4f16'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-6, -8); ctx.moveTo(-12, -2); ctx.lineTo(-4, -2); ctx.stroke();
  // Tail, curled up when fed.
  ctx.strokeStyle = '#c97b2e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.quadraticCurveTo(-34, -6, fed ? -26 : -30, -22 - (fed ? 6 : 0));
  ctx.stroke();
  ctx.lineCap = 'butt';
  // Eye and whiskers.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(23, -13, 2, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(28, -10); ctx.lineTo(38, -12); ctx.moveTo(28, -7); ctx.lineTo(38, -6); ctx.stroke();
  ctx.restore();
}

export function drawBram(ctx, x, y, t, talking) {
  // Bram: old sailor, grey beard, navy peacoat, flat cap, sitting on the bench.
  const bob = talking ? Math.sin(t * 6) * 1.5 : Math.sin(t * 1.1) * 1;
  ctx.save();
  ctx.translate(x, y + bob);
  // Legs (seated).
  ctx.fillStyle = '#2e3440';
  ctx.fillRect(-16, 6, 12, 26);
  ctx.fillRect(4, 6, 12, 26);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(-18, 30, 16, 6);
  ctx.fillRect(2, 30, 16, 6);
  // Peacoat body.
  ctx.fillStyle = '#2c3e5e';
  rr(ctx, -20, -34, 40, 44, 10); ctx.fill();
  ctx.fillStyle = '#d8cbb0';
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(6, -34); ctx.lineTo(0, -20); ctx.closePath(); ctx.fill();
  // Head, beard, cap.
  ctx.fillStyle = '#d9a986';
  ctx.beginPath(); ctx.arc(0, -46, 13, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(0, -38, 11, 0.15, 3.0); ctx.fill();                    // beard
  ctx.fillStyle = '#3a4a3a';
  ctx.beginPath(); ctx.arc(0, -52, 13, Math.PI, 0); ctx.fill();                    // cap
  ctx.fillRect(-14, -54, 28, 4);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(-5, -47, 1.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(5, -47, 1.8, 0, 6.29); ctx.fill();
  // One arm resting, one holding his pipe when talking.
  ctx.strokeStyle = '#2c3e5e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -26); ctx.lineTo(-24, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(24, -8); ctx.stroke();
  if (talking) {
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(22, -16, 10, 6);
    ctx.fillStyle = 'rgba(220,220,220,0.5)';
    ctx.beginPath(); ctx.arc(30, -22, 3, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}

export function drawWren(ctx, x, y, dir, walking, frame, t) {
  // Wren: the keeper — teal coat, red scarf, hair tied back, carrying her lantern.
  const bob = walking ? Math.abs(Math.sin(frame * 0.55)) * 3 : Math.sin(t * 1.2) * 1;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Legs: alternating stride while walking.
  const stride = walking ? Math.sin(frame * 0.55) * 7 : 0;
  ctx.strokeStyle = '#2e3440'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-4 + stride, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(4 - stride, 0); ctx.stroke();
  // Teal coat.
  ctx.fillStyle = '#2f6f6a';
  rr(ctx, -13, -58, 26, 36, 8); ctx.fill();
  ctx.fillStyle = '#27605b';
  rr(ctx, -13, -30, 26, 8, 3); ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(-12, -58, 24, 7);
  ctx.beginPath();
  ctx.moveTo(-10, -52); ctx.lineTo(-22 - Math.sin(t * 3) * 3, -46); ctx.lineTo(-10, -44);
  ctx.closePath(); ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(0, -68, 11, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath(); ctx.arc(0, -71, 11, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-4, -58, 5, 0, 6.29); ctx.fill();                     // tied hair
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(4, -69, 1.6, 0, 6.29); ctx.fill();
  // Arm holding her lantern out front.
  ctx.strokeStyle = '#2f6f6a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(20, -38); ctx.stroke();
  const lg = ctx.createRadialGradient(24, -34, 2, 24, -34, 26);
  lg.addColorStop(0, 'rgba(255,210,120,0.75)');
  lg.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lg; ctx.fillRect(-2, -60, 52, 52);
  ctx.fillStyle = '#2c2418';
  ctx.fillRect(19, -42, 10, 16);
  ctx.fillStyle = '#ffe6a0';
  ctx.fillRect(21, -39, 6, 10);
  ctx.restore();
}

export function drawLampRoom(ctx, t, flags) {
  // Interior of the lamp room: round stone walls, the great Fresnel lens in the middle,
  // a window on the storm sea, stairs curling down.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2f3e');
  g.addColorStop(0.7, '#241f2e');
  g.addColorStop(1, '#17121e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Round window on the storm sea.
  ctx.fillStyle = '#0d1526';
  ctx.beginPath(); ctx.arc(180, 200, 110, 0, 6.29); ctx.fill();
  const seaG = ctx.createLinearGradient(0, 120, 0, 300);
  seaG.addColorStop(0, '#4a3a6e'); seaG.addColorStop(0.6, '#2c4d6e'); seaG.addColorStop(1, '#16283f');
  ctx.fillStyle = seaG;
  ctx.beginPath(); ctx.arc(180, 200, 100, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(100 + i * 40, 210 + Math.sin(t + i) * 6, 30, 2);
  }
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(180, 200, 108, 0, 6.29); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(180, 92); ctx.lineTo(180, 308); ctx.moveTo(72, 200); ctx.lineTo(288, 200); ctx.stroke();
  // Stone floor.
  ctx.fillStyle = '#2e2836';
  ctx.fillRect(0, 560, W, 160);
  ctx.fillStyle = '#3a3244';
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 170 + 20, 600, 120, 4);
  // Stairs curling down at the right.
  ctx.fillStyle = '#4a4058';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1130 - i * 4, 560 + i * 14, 120, 12);
  }
  // The great lamp: brass base, oil reservoir, Fresnel lens panels.
  const cx = 640;
  ctx.fillStyle = '#8a6a3c';
  rr(ctx, cx - 90, 520, 180, 40, 8); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(cx - 60, 470, 120, 52);
  // Reservoir gauge.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(cx - 90, 430, 14, 44);
  ctx.fillStyle = flags.oilFilled ? PAL.gold : '#3a3244';
  const fillH = flags.oilFilled ? 40 : 6;
  ctx.fillRect(cx - 88, 472 - fillH, 10, fillH);
  // Lens: tall glass panels around the burner.
  const lit = flags.lampLit;
  if (lit) {
    const lg = ctx.createRadialGradient(cx, 330, 10, cx, 330, 320);
    lg.addColorStop(0, 'rgba(255,230,150,0.9)');
    lg.addColorStop(0.35, 'rgba(255,200,100,0.35)');
    lg.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = lg; ctx.fillRect(cx - 320, 10, 640, 640);
  }
  ctx.fillStyle = lit ? '#ffe89a' : '#3a4152';
  rr(ctx, cx - 70, 240, 140, 190, 20); ctx.fill();
  ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 70, 270 + i * 36); ctx.lineTo(cx + 70, 270 + i * 36);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(cx, 240); ctx.lineTo(cx, 430); ctx.stroke();
  // Burner flame.
  if (lit) {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(cx, 330, 16, 26 + Math.sin(t * 7) * 4, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.ellipse(cx, 336, 8, 14, 0, 0, 6.29); ctx.fill();
  } else {
    ctx.fillStyle = '#20242e';
    ctx.beginPath(); ctx.ellipse(cx, 336, 10, 8, 0, 0, 6.29); ctx.fill();
  }
  // Brass roof of the lamp housing.
  ctx.fillStyle = '#8a6a3c';
  ctx.beginPath();
  ctx.moveTo(cx - 86, 240); ctx.lineTo(cx + 86, 240); ctx.lineTo(cx, 196); ctx.closePath(); ctx.fill();
  // Sooty lens note: a smudge that the cloth clears.
  if (!flags.lensClean) {
    ctx.fillStyle = 'rgba(20,16,30,0.45)';
    ctx.beginPath(); ctx.ellipse(cx - 30, 290, 34, 44, 0.3, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 34, 360, 26, 36, -0.2, 0, 6.29); ctx.fill();
  }
  // Rotating beam when lit: a slow sweep across the room.
  if (lit) {
    const a = t * 0.35;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.translate(cx, 330);
    ctx.rotate(Math.sin(a) * 0.9);
    const bg = ctx.createLinearGradient(0, 0, 620, 0);
    bg.addColorStop(0, 'rgba(255,230,150,0.85)');
    bg.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(620, -70); ctx.lineTo(620, 70); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}
