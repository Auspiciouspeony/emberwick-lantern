// Drifting motes that make the painted scenes feel alive: chimney smoke,
// lamp embers, fireflies over the grass, glints on the sea. Every particle
// is a plain object; the list is capped so the frame stays cheap.
import { W } from './config.js';

const MAX_PARTICLES = 220;

export function makeParticles() {
  return { list: [] };
}

function add(list, p) {
  if (list.length >= MAX_PARTICLES) list.shift();
  list.push(p);
}

// A smoke puff rising from the cottage chimney, drifting with the wind.
export function spawnSmoke(list, x, y, t) {
  add(list, {
    kind: 'smoke', x: x + Math.sin(t * 0.7) * 3, y, vx: 14 + Math.random() * 8,
    vy: -16 - Math.random() * 6, r: 5 + Math.random() * 4, life: 0, max: 3.4,
  });
}

// A warm ember rising from the lit lamp, and a firefly over the grass.
export function spawnEmber(list, x, y) {
  add(list, {
    kind: 'ember', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 10,
    vx: (Math.random() - 0.5) * 12, vy: -22 - Math.random() * 18,
    r: 1.5 + Math.random() * 1.5, life: 0, max: 1.6,
  });
}

export function spawnFirefly(list) {
  add(list, {
    kind: 'firefly', x: 60 + Math.random() * (W - 120), y: 430 + Math.random() * 100,
    vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 8,
    r: 1.6 + Math.random(), life: 0, max: 5 + Math.random() * 4,
  });
}

export function updateParticles(list, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.life += dt;
    if (p.life >= p.max) { list.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'smoke') p.r += dt * 3.2;
    if (p.kind === 'firefly') {
      p.x += Math.sin((p.life + p.y) * 1.7) * 0.35;
    }
  }
}

export function drawParticles(ctx, list) {
  for (const p of list) {
    const k = 1 - p.life / p.max;
    if (p.kind === 'smoke') {
      ctx.globalAlpha = 0.22 * k;
      ctx.fillStyle = '#cfc8d8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'ember') {
      ctx.globalAlpha = 0.9 * k;
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = (0.35 + 0.45 * Math.abs(Math.sin(p.life * 2.4))) * k;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
