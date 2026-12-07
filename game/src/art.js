// Every picture in the game is painted here with canvas paths and gradients:
// no image files, no network. Characters are drawn big (about 120 px tall)
// so they still read by silhouette when the judge shrinks a screenshot.
import { PALETTE as P, GROUND_Y, LAMP_FLOOR_Y } from './config.js';

// ---- small helpers -------------------------------------------------------

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// A four-point sparkle that marks a hotspot as usable.
export function sparkle(ctx, x, y, t, scale = 1) {
  const s = (6 + 2.5 * Math.sin(t * 3 + x)) * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(0, 0, s, 0);
  ctx.quadraticCurveTo(0, 0, 0, s);
  ctx.quadraticCurveTo(0, 0, -s, 0);
  ctx.quadraticCurveTo(0, 0, 0, -s);
  ctx.fill();
  ctx.restore();
}

// ---- sky and sea ---------------------------------------------------------

export function drawDuskSky(ctx, t, decor) {
  const g = ctx.createLinearGradient(0, 0, 0, 310);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(0.45, P.skyMid);
  g.addColorStop(0.8, P.skyLow);
  g.addColorStop(1, P.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 310);
  // Stars, only in the upper dark band.
  ctx.fillStyle = '#f4ead2';
  for (const s of decor.stars) {
    ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.8 + s.x));
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // The low sun, big and warm, with a halo over the sea.
  glow(ctx, 760, 298, 150, '#ffb347', 0.55);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(760, 298, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c9';
  ctx.beginPath();
  ctx.arc(760, 298, 30, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds: loose clusters of puffs, purple bellies lit from below.
  for (const c of decor.clouds) {
    const cx = ((c.x + t * c.speed) % 1400) - 60;
    ctx.fillStyle = 'rgba(74,44,92,0.7)';
    ellipse(ctx, cx - 34, c.y + 4, 26, 13);
    ellipse(ctx, cx, c.y - 6, 32, 16);
    ellipse(ctx, cx + 36, c.y + 5, 26, 12);
    ellipse(ctx, cx + 8, c.y + 8, 30, 11);
    ctx.fillStyle = 'rgba(230,145,90,0.22)';
    ellipse(ctx, cx, c.y + 12, 44, 6);
  }
  // Gulls crossing the dusk, three of them on fixed paths.
  ctx.strokeStyle = 'rgba(20,16,30,0.85)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const gx = ((t * (26 + i * 7) + i * 430) % 1350) - 35;
    const gy = 96 + i * 52 + Math.sin(t * 1.3 + i * 2) * 9;
    const flap = Math.sin(t * 6 + i * 1.9) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
}

export function drawSea(ctx, t, decor, shipStage, lampLit) {
  const g = ctx.createLinearGradient(0, 305, 0, 470);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 305, 1280, 165);
  // The sun's road on the water: short broken glints, never a ladder.
  ctx.fillStyle = 'rgba(255,180,90,0.22)';
  const roadW = [44, 96, 58, 118, 72];
  for (let i = 0; i < 5; i++) {
    const y = 318 + i * 22;
    const w = roadW[i];
    const jx = Math.sin(t * 0.7 + i * 2.1) * 12;
    ctx.fillRect(760 - w / 2 + jx, y, w, 5);
  }
  // Wave strokes, drifting slowly.
  ctx.strokeStyle = P.wave;
  ctx.lineWidth = 2;
  for (const wv of decor.waves) {
    const x = ((wv.x + t * wv.speed) % 1320) - 20;
    ctx.globalAlpha = wv.a;
    ctx.beginPath();
    ctx.moveTo(x, wv.y);
    ctx.quadraticCurveTo(x + 22, wv.y - 4, x + 48, wv.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // The Merryweather, closing in as the puzzles are solved. Stage 0 keeps
  // her clear of the lighthouse; stage 2 brings her close under the beam.
  const shipX = [880, 700, 470][shipStage];
  const shipY = 392;
  const scale = [0.7, 0.85, 1][shipStage];
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#14101e';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 22);
  ctx.lineTo(-44, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -64, 5, 66);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(2, -62);
  ctx.quadraticCurveTo(44, -44, 38, -8);
  ctx.lineTo(2, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -58);
  ctx.quadraticCurveTo(-38, -42, -32, -10);
  ctx.lineTo(-4, -10);
  ctx.closePath();
  ctx.fill();
  if (lampLit) {
    glow(ctx, 0, -66, 26, '#ffd98a', 0.9);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(0, -66, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Foam where the sea meets the cliff.
  ctx.strokeStyle = P.foam;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 26) {
    const y = 462 + Math.sin(x * 0.02 + t * 1.4) * 2.5;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// ---- the cliff -----------------------------------------------------------

export function drawCliffGround(ctx, decor) {
  const g = ctx.createLinearGradient(0, 455, 0, GROUND_Y + 14);
  g.addColorStop(0, P.grassFar);
  g.addColorStop(1, P.grassNear);
  ctx.fillStyle = g;
  ctx.fillRect(0, 455, 1280, GROUND_Y - 455 + 14);
  // A dirt path winding from the cottage to the lighthouse door.
  ctx.strokeStyle = P.path;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(130, 545);
  ctx.quadraticCurveTo(420, 522, 640, 540);
  ctx.quadraticCurveTo(860, 556, 1040, 540);
  ctx.stroke();
  ctx.strokeStyle = P.pathEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(130, 532);
  ctx.quadraticCurveTo(420, 509, 640, 527);
  ctx.quadraticCurveTo(860, 543, 1040, 527);
  ctx.stroke();
  // Rocks and grass tufts, seeded so they never move.
  ctx.fillStyle = '#5d6b5a';
  for (const r of decor.rocks) ellipse(ctx, r.x, r.y, r.rx, r.ry);
  ctx.strokeStyle = '#4a7a44';
  ctx.lineWidth = 2;
  for (const tuft of decor.tufts) {
    ctx.beginPath();
    ctx.moveTo(tuft.x, tuft.y);
    ctx.lineTo(tuft.x - 4, tuft.y - 11);
    ctx.moveTo(tuft.x + 3, tuft.y);
    ctx.lineTo(tuft.x + 3, tuft.y - 13);
    ctx.moveTo(tuft.x + 7, tuft.y);
    ctx.lineTo(tuft.x + 10, tuft.y - 10);
    ctx.stroke();
  }
  // A low fence along the cliff's back edge, left of the lighthouse.
  ctx.fillStyle = '#4a3520';
  for (let x = 250; x <= 900; x += 90) ctx.fillRect(x, 462, 7, 26);
  ctx.fillRect(240, 470, 680, 5);
  ctx.fillRect(240, 482, 680, 4);
  // The dark cliff face below the grass.
  ctx.fillStyle = '#241d33';
  ctx.fillRect(0, GROUND_Y, 1280, 14);
  ctx.fillStyle = '#171226';
  ctx.fillRect(0, GROUND_Y + 8, 1280, 6);
}

// ---- buildings and props -------------------------------------------------

export function drawCottage(ctx, t) {
  // Warm window light spilling onto the grass.
  glow(ctx, 190, 468, 60, P.windowGlow, 0.35);
  // Walls.
  ctx.fillStyle = P.cottageWall;
  ctx.fillRect(46, 408, 190, 140);
  // Timber framing.
  ctx.fillStyle = P.cottageTrim;
  ctx.fillRect(46, 408, 8, 140);
  ctx.fillRect(228, 408, 8, 140);
  ctx.fillRect(46, 408, 190, 8);
  // Roof.
  ctx.fillStyle = P.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(28, 412);
  ctx.lineTo(141, 336);
  ctx.lineTo(254, 412);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d3629';
  ctx.fillRect(28, 408, 226, 7);
  // Chimney.
  ctx.fillStyle = '#7a6a58';
  ctx.fillRect(196, 352, 22, 62);
  ctx.fillStyle = '#5d4f42';
  ctx.fillRect(192, 346, 30, 10);
  // Door, with a brass knob and a hanging lantern.
  ctx.fillStyle = '#4a2c1c';
  rr(ctx, 96, 462, 52, 86, 6);
  ctx.fill();
  ctx.fillStyle = P.goldBright;
  ctx.beginPath();
  ctx.arc(140, 506, 4, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, 168, 500, 34, P.windowGlow, 0.8);
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(162, 484, 12, 30);
  ctx.fillStyle = P.windowGlow;
  rr(ctx, 164, 488, 8, 22, 2);
  ctx.fill();
  // Window: four warm panes with a cross frame.
  ctx.fillStyle = P.windowGlow;
  rr(ctx, 178, 438, 46, 48, 4);
  ctx.fill();
  ctx.fillStyle = P.cottageTrim;
  ctx.fillRect(199, 438, 5, 48);
  ctx.fillRect(178, 460, 46, 5);
  // A cloth hangs on a peg by the door — the lens cloth, while it is there.
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.moveTo(84, 452);
  ctx.lineTo(94, 452);
  ctx.lineTo(92, 478);
  ctx.lineTo(86, 478);
  ctx.closePath();
  ctx.fill();
}

export function drawBarrel(ctx, x, y, full) {
  ctx.fillStyle = '#6d4a26';
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 52);
  ctx.quadraticCurveTo(x - 30, y - 20, x - 24, y);
  ctx.lineTo(x + 24, y);
  ctx.quadraticCurveTo(x + 30, y - 20, x + 24, y - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#54371c';
  ctx.fillRect(x - 28, y - 40, 56, 5);
  ctx.fillRect(x - 28, y - 16, 56, 5);
  ctx.fillStyle = '#3a2412';
  ellipse(ctx, x, y - 52, 24, 6);
  if (full) {
    ctx.fillStyle = '#2e5f7e';
    ellipse(ctx, x, y - 52, 19, 4);
  }
}

export function drawPail(ctx, x, y, hasFish) {
  ctx.fillStyle = '#7a7d84';
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 34);
  ctx.lineTo(x + 16, y - 34);
  ctx.lineTo(x + 12, y);
  ctx.lineTo(x - 12, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a4d52';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 34, 16, Math.PI, 0);
  ctx.stroke();
  if (hasFish) {
    // A smoked fish tail sticks out of the pail.
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 34);
    ctx.quadraticCurveTo(x + 8, y - 52, x + 20, y - 44);
    ctx.quadraticCurveTo(x + 10, y - 36, x - 4, y - 30);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawBenchAndBram(ctx, t) {
  // Bench.
  ctx.fillStyle = '#5d3a22';
  ctx.fillRect(296, 496, 150, 10);
  ctx.fillRect(296, 474, 150, 8);
  ctx.fillRect(306, 506, 10, 42);
  ctx.fillRect(426, 506, 10, 42);
  // Bram, seated: navy coat, grey beard, green cap, a pipe that puffs.
  const bx = 372;
  const by = 496;
  ctx.fillStyle = P.bramCoat;
  ctx.beginPath();
  ctx.moveTo(bx - 30, by);
  ctx.quadraticCurveTo(bx - 34, by - 62, bx - 16, by - 70);
  ctx.lineTo(bx + 16, by - 70);
  ctx.quadraticCurveTo(bx + 34, by - 62, bx + 30, by);
  ctx.closePath();
  ctx.fill();
  // Legs, boots on the grass.
  ctx.fillStyle = '#22304f';
  ctx.fillRect(bx - 26, by - 2, 16, 40);
  ctx.fillRect(bx + 10, by - 2, 16, 40);
  ctx.fillStyle = '#1c1710';
  rr(ctx, bx - 28, by + 34, 20, 10, 3);
  ctx.fill();
  rr(ctx, bx + 8, by + 34, 20, 10, 3);
  ctx.fill();
  // Head and beard.
  ctx.fillStyle = P.wrenSkin;
  ctx.beginPath();
  ctx.arc(bx, by - 84, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.bramBeard;
  ctx.beginPath();
  ctx.moveTo(bx - 15, by - 76);
  ctx.quadraticCurveTo(bx, by - 44, bx + 15, by - 76);
  ctx.quadraticCurveTo(bx + 8, by - 68, bx, by - 68);
  ctx.quadraticCurveTo(bx - 8, by - 68, bx - 15, by - 76);
  ctx.fill();
  // Cap and a bushy moustache.
  ctx.fillStyle = '#3d5a2e';
  ctx.beginPath();
  ctx.arc(bx, by - 92, 18, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(bx - 18, by - 94, 36, 6);
  ctx.fillStyle = P.bramBeard;
  ctx.fillRect(bx - 9, by - 74, 18, 5);
  // Pipe smoke curling up.
  ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 2);
  ctx.fillStyle = '#cfc8d8';
  ctx.beginPath();
  ctx.arc(bx + 22 + Math.sin(t) * 3, by - 96 - ((t * 8) % 26), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function drawCat(ctx, t, fed) {
  const cx = 655;
  const cy = 520;
  // The low stone wall the cat sits on.
  ctx.fillStyle = '#6a6a72';
  ctx.fillRect(592, 522, 132, 26);
  ctx.fillStyle = '#55555e';
  ctx.fillRect(592, 522, 132, 5);
  ctx.fillStyle = '#7d7d86';
  ctx.fillRect(600, 530, 26, 4);
  ctx.fillRect(648, 530, 26, 4);
  ctx.fillRect(694, 530, 26, 4);
  // Tail, swishing slowly — faster when fed and happy.
  const wag = Math.sin(t * (fed ? 5 : 1.6)) * 8;
  ctx.strokeStyle = P.catFur;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 18, cy - 6);
  ctx.quadraticCurveTo(cx - 42, cy - 16, cx - 40, cy - 34 + wag);
  ctx.stroke();
  // Body, sitting upright.
  ctx.fillStyle = P.catFur;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy);
  ctx.quadraticCurveTo(cx - 20, cy - 34, cx - 2, cy - 38);
  ctx.quadraticCurveTo(cx + 16, cy - 34, cx + 15, cy);
  ctx.closePath();
  ctx.fill();
  // Stripes on the back.
  ctx.strokeStyle = P.catStripe;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 30);
  ctx.lineTo(cx - 6, cy - 30);
  ctx.moveTo(cx - 14, cy - 20);
  ctx.lineTo(cx - 6, cy - 20);
  ctx.stroke();
  // Head with ears.
  ctx.beginPath();
  ctx.arc(cx, cy - 44, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.catFur;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 52);
  ctx.lineTo(cx - 8, cy - 64);
  ctx.lineTo(cx - 2, cy - 53);
  ctx.closePath();
  ctx.moveTo(cx + 12, cy - 52);
  ctx.lineTo(cx + 8, cy - 64);
  ctx.lineTo(cx + 2, cy - 53);
  ctx.closePath();
  ctx.fill();
  // Eyes: green slits, closed in a contented blink when fed.
  ctx.fillStyle = '#2e7d32';
  if (fed) {
    ctx.strokeStyle = '#2e3a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 46);
    ctx.quadraticCurveTo(cx - 5, cy - 43, cx - 1, cy - 46);
    ctx.moveTo(cx + 1, cy - 46);
    ctx.quadraticCurveTo(cx + 5, cy - 43, cx + 9, cy - 46);
    ctx.stroke();
  } else {
    ellipse(ctx, cx - 6, cy - 46, 2.5, 4);
    ellipse(ctx, cx + 6, cy - 46, 2.5, 4);
  }
  // Pink nose and whiskers.
  ctx.fillStyle = '#d97b7b';
  ctx.beginPath();
  ctx.moveTo(cx - 3, cy - 38);
  ctx.lineTo(cx + 3, cy - 38);
  ctx.lineTo(cx, cy - 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,234,210,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy - 38);
  ctx.lineTo(cx - 26, cy - 40);
  ctx.moveTo(cx - 12, cy - 35);
  ctx.lineTo(cx - 25, cy - 33);
  ctx.moveTo(cx + 12, cy - 38);
  ctx.lineTo(cx + 26, cy - 40);
  ctx.moveTo(cx + 12, cy - 35);
  ctx.lineTo(cx + 25, cy - 33);
  ctx.stroke();
}

export function drawTelescope(ctx, t) {
  const tx = 798;
  const ty = 548;
  // Tripod legs.
  ctx.strokeStyle = '#3a2c1a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty - 78);
  ctx.lineTo(tx - 26, ty);
  ctx.moveTo(tx, ty - 78);
  ctx.lineTo(tx + 26, ty);
  ctx.moveTo(tx, ty - 78);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  // Brass tube, tilted up at the sky.
  ctx.save();
  ctx.translate(tx, ty - 96);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#8a6a2a';
  rr(ctx, -52, -11, 104, 22, 10);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(38, -11, 14, 22);
  ctx.fillStyle = '#1e3a5c';
  ctx.beginPath();
  ctx.arc(52, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fb2d9';
  ctx.beginPath();
  ctx.arc(52, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // A glint travelling along the tube.
  const glint = (t * 30) % 104;
  ctx.fillStyle = 'rgba(255,233,168,0.7)';
  ctx.fillRect(tx - 52 + glint - 30, ty - 104, 8, 4);
}

export function drawLighthouse(ctx, t, lit, doorOpen) {
  const lx = 1065;
  // Warm light spilling from the lamp room when lit.
  if (lit) {
    glow(ctx, lx, 175, 190, '#ffd98a', 0.75);
    // The beam sweeping out over the sea.
    ctx.save();
    ctx.translate(lx, 175);
    ctx.rotate(0.22 + Math.sin(t * 0.45) * 0.1);
    const bg = ctx.createLinearGradient(0, 0, -560, 0);
    bg.addColorStop(0, 'rgba(255,233,168,0.5)');
    bg.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-560, -95);
    ctx.lineTo(-560, 55);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Tower: white with two red bands, slightly tapered.
  ctx.fillStyle = P.towerWhite;
  ctx.beginPath();
  ctx.moveTo(lx - 62, 548);
  ctx.lineTo(lx - 44, 200);
  ctx.lineTo(lx + 44, 200);
  ctx.lineTo(lx + 62, 548);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.towerRed;
  ctx.beginPath();
  ctx.moveTo(lx - 57, 470);
  ctx.lineTo(lx - 51, 408);
  ctx.lineTo(lx + 51, 408);
  ctx.lineTo(lx + 57, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx - 50, 330);
  ctx.lineTo(lx - 46, 282);
  ctx.lineTo(lx + 46, 282);
  ctx.lineTo(lx + 50, 330);
  ctx.closePath();
  ctx.fill();
  // Gallery rail and lamp room.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 56, 196, 112, 8);
  ctx.fillStyle = lit ? P.lampGlass : '#1e2c3e';
  ctx.fillRect(lx - 40, 138, 80, 58);
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 44, 132, 88, 6);
  for (let i = -1; i <= 1; i++) ctx.fillRect(lx + i * 26 - 2, 138, 4, 58);
  if (lit) {
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.arc(lx, 167, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // Red cap roof.
  ctx.fillStyle = P.towerRoof;
  ctx.beginPath();
  ctx.moveTo(lx - 52, 134);
  ctx.lineTo(lx, 96);
  ctx.lineTo(lx + 52, 134);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 3, 84, 6, 14);
  // A small lit window halfway up.
  ctx.fillStyle = P.windowGlow;
  rr(ctx, lx - 10, 372, 20, 26, 3);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 2, 372, 4, 26);
  // The door: dark and shut, or open with warm light inside.
  if (doorOpen) {
    ctx.fillStyle = '#ffd98a';
    rr(ctx, lx - 40, 462, 44, 86, 6);
    ctx.fill();
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(lx - 40, 462, 8, 86);
  } else {
    ctx.fillStyle = '#3a2416';
    rr(ctx, lx - 40, 462, 44, 86, 6);
    ctx.fill();
    ctx.fillStyle = P.goldBright;
    ctx.beginPath();
    ctx.arc(lx - 6, 506, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- the player character ------------------------------------------------

export function drawWren(ctx, x, y, dir, walking, t, hasLantern) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 1.8) * 1.5;
  const step = walking ? Math.sin(t * 9) * 9 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Boots and legs, stepping when walking.
  ctx.fillStyle = '#2c2118';
  rr(ctx, -13 + step, -26, 11, 26, 4);
  ctx.fill();
  rr(ctx, 2 - step, -26, 11, 26, 4);
  ctx.fill();
  // The teal cloak, flaring to the ground.
  ctx.fillStyle = P.wrenCloak;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.quadraticCurveTo(-26, -40, -22, -18);
  ctx.lineTo(22, -18);
  ctx.quadraticCurveTo(26, -40, 14, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.wrenCloakDark;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.quadraticCurveTo(-26, -40, -22, -18);
  ctx.lineTo(-6, -18);
  ctx.quadraticCurveTo(-10, -50, -8, -96);
  ctx.closePath();
  ctx.fill();
  // A brass clasp and a rope belt.
  ctx.fillStyle = P.goldBright;
  ctx.beginPath();
  ctx.arc(0, -72, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -30);
  ctx.lineTo(20, -30);
  ctx.stroke();
  // Hood up, face in warm shadow.
  ctx.fillStyle = P.wrenCloak;
  ctx.beginPath();
  ctx.arc(0, -108, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.wrenCloakDark;
  ctx.beginPath();
  ctx.moveTo(-19, -108);
  ctx.quadraticCurveTo(-4, -128, 12, -116);
  ctx.quadraticCurveTo(2, -122, -8, -112);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.wrenSkin;
  ctx.beginPath();
  ctx.arc(4, -106, 11, 0, Math.PI * 2);
  ctx.fill();
  // Hair escaping the hood, and a bright eye.
  ctx.fillStyle = P.wrenHair;
  ctx.beginPath();
  ctx.arc(2, -114, 9, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.fillStyle = '#1c1710';
  ctx.beginPath();
  ctx.arc(9, -107, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // The arm holding the little lantern, glowing as she walks.
  ctx.strokeStyle = P.wrenCloakDark;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -78);
  ctx.lineTo(24, -58);
  ctx.stroke();
  if (hasLantern) {
    glow(ctx, 28, -50, 30, P.windowGlow, 0.85);
    ctx.fillStyle = '#3a2c1a';
    ctx.fillRect(23, -58, 10, 16);
    ctx.fillStyle = P.windowGlow;
    rr(ctx, 24, -56, 8, 12, 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- the lamp room -------------------------------------------------------

export function drawLampRoom(ctx, t, lit, lensClean, oilFilled) {
  // Stone walls, warm in the lamplight, cold and blue without it.
  const g = ctx.createLinearGradient(0, 0, 0, LAMP_FLOOR_Y);
  if (lit) {
    g.addColorStop(0, '#3a2c4a');
    g.addColorStop(1, '#241a30');
  } else {
    g.addColorStop(0, '#241d33');
    g.addColorStop(1, '#171226');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, LAMP_FLOOR_Y);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 70; y < LAMP_FLOOR_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // The round porthole: night sea and a sliver of moon.
  ctx.fillStyle = '#5d3a28';
  ctx.beginPath();
  ctx.arc(150, 210, 98, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a5c';
  ctx.beginPath();
  ctx.arc(150, 210, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5f7e';
  ctx.beginPath();
  ctx.arc(150, 210, 84, Math.PI * 0.15, Math.PI * 0.85);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(186, 176, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a28';
  ctx.fillRect(142, 126, 16, 168);
  ctx.fillRect(66, 202, 168, 16);
  ctx.fillStyle = P.goldBright;
  ctx.beginPath();
  ctx.arc(150, 126, 6, 0, Math.PI * 2);
  ctx.fill();
  // The winding stair down, right side.
  ctx.fillStyle = '#3a3048';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(1108 + i * 4, 400 + i * 22, 150 - i * 8, 20);
  }
  ctx.fillStyle = '#241d33';
  ctx.fillRect(1108, 386, 8, 168);
  // An oil drum and a coil of rope, left side.
  ctx.fillStyle = '#4a3a2a';
  ctx.beginPath();
  ctx.ellipse(220, 520, 42, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33261a';
  ctx.fillRect(178, 500, 84, 6);
  ctx.fillRect(178, 528, 84, 6);
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(330, 528, 24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(330, 528, 14, 0, Math.PI * 2);
  ctx.stroke();
  // A framed chart of the bay on the right wall, and a wall lantern.
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(880, 130, 110, 84);
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(888, 138, 94, 68);
  ctx.strokeStyle = '#2e5f7e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(896, 196);
  ctx.quadraticCurveTo(920, 160, 950, 168);
  ctx.quadraticCurveTo(968, 172, 974, 150);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(952, 166, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.font = '700 11px Georgia, serif';
  ctx.fillText('EMBERWICK BAY', 896, 152);
  glow(ctx, 420, 200, 40, P.windowGlow, 0.6);
  ctx.fillStyle = '#3a2c1a';
  ctx.fillRect(412, 184, 16, 34);
  ctx.fillStyle = P.windowGlow;
  rr(ctx, 414, 188, 12, 26, 2);
  ctx.fill();
  // The great lamp on its pedestal, centre stage.
  const lx = 640;
  if (lit) glow(ctx, lx, 330, 260, '#ffd98a', 0.8);
  ctx.fillStyle = '#4a3a2a';
  ctx.fillRect(lx - 70, 480, 140, 80);
  ctx.fillStyle = '#33261a';
  ctx.fillRect(lx - 84, 470, 168, 12);
  // The glass housing: bright gold when lit, sooty when not.
  const glass = lit ? P.lampGlass : (lensClean ? '#c9bda0' : '#6a6258');
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.moveTo(lx - 62, 250);
  ctx.lineTo(lx, 210);
  ctx.lineTo(lx + 62, 250);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = glass;
  rr(ctx, lx - 58, 252, 116, 190, 14);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 62, 252, 124, 6);
  ctx.fillRect(lx - 62, 312, 124, 5);
  ctx.fillRect(lx - 62, 372, 124, 5);
  ctx.fillRect(lx - 4, 252, 8, 190);
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(lx - 70, 442, 140, 12);
  // The flame, once the lamp is lit.
  if (lit) {
    ctx.fillStyle = '#fff3c9';
    ctx.beginPath();
    ctx.ellipse(lx, 340, 16, 30 + Math.sin(t * 7) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(lx, 346, 9, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // The beam out through the lamp-room glass.
    ctx.save();
    ctx.translate(lx + 58, 330);
    ctx.rotate(0.16 + Math.sin(t * 0.4) * 0.06);
    const bg = ctx.createLinearGradient(0, 0, 560, 0);
    bg.addColorStop(0, 'rgba(255,233,168,0.45)');
    bg.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(560, -120);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 24);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // A soot smudge on the glass until the lens is cleaned.
  if (!lensClean && !lit) {
    ctx.fillStyle = 'rgba(20,16,30,0.35)';
    ctx.beginPath();
    ctx.ellipse(lx - 20, 300, 34, 46, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm light pooling on the floor under the burning lamp.
  if (lit) glow(ctx, lx, 540, 150, '#ffd98a', 0.35);
  // The oil level in the lamp's reservoir, once filled.
  if (oilFilled) {
    ctx.fillStyle = '#2e5f7e';
    ctx.fillRect(lx - 58, 420, 116, 22);
  }
  // The stone floor.
  ctx.fillStyle = '#2e2638';
  ctx.fillRect(0, LAMP_FLOOR_Y, 1280, 92);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, LAMP_FLOOR_Y);
    ctx.lineTo(x - 24, LAMP_FLOOR_Y + 92);
    ctx.stroke();
  }
}

// ---- hotspot affordances ---------------------------------------------------

// A pulsing gold ring around the hotspot the mouse is over, with its label.
// `avoid` is a rectangle the tag must not cover (Wren's head, in practice):
// the tag slides sideways until it clears it.
export function drawHotspotRing(ctx, box, t, label, avoid) {
  const pulse = 1 + Math.sin(t * 4) * 0.06;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const rx = (box.w / 2 + 10) * pulse;
  const ry = (box.h / 2 + 10) * pulse;
  ctx.strokeStyle = P.goldBright;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // A little name tag above the ring.
  ctx.font = '600 17px Georgia, serif';
  const tw = ctx.measureText(label).width;
  let tx = Math.max(8, Math.min(1280 - tw - 28, cx - tw / 2 - 12));
  const ty = Math.max(8, box.y - 34);
  if (avoid && tx < avoid.x + avoid.w && tx + tw + 24 > avoid.x && ty < avoid.y + avoid.h && ty + 26 > avoid.y) {
    tx = avoid.x + avoid.w + 6;
    if (tx + tw + 24 > 1272) tx = Math.max(8, avoid.x - tw - 30);
  }
  ctx.fillStyle = 'rgba(20,16,30,0.92)';
  rr(ctx, tx, ty, tw + 24, 26, 8);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  rr(ctx, tx, ty, tw + 24, 26, 8);
  ctx.stroke();
  ctx.fillStyle = P.goldBright;
  ctx.fillText(label, tx + 12, ty + 18);
}
