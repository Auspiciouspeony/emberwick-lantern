// particles.js — the moving air of the game: gulls, sparks, rain, the lamp beam.
// One job: small moving things. The scenes paint the big ones.

import { W } from './config.js';

export function freshParticles(rng) {
  return {
    gulls: Array.from({ length: 5 }, (_, i) => ({
      x: rng() * W, y: 90 + rng() * 140, speed: 22 + rng() * 26, phase: rng() * 6.28, i,
    })),
    sparks: [],
    rain: [],
    beamT: 0,
  };
}

export function updateParticles(p, dt, storm, lampLit) {
  for (const g of p.gulls) {
    g.x += g.speed * dt;
    if (g.x > W + 60) { g.x = -60; g.y = 80 + Math.random() * 160; }
  }
  for (const s of p.sparks) {
    s.life -= dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 30 * dt;
  }
  p.sparks = p.sparks.filter((s) => s.life > 0);
  // Rain thickens as the storm builds; the lamp room stays dry.
  const want = Math.floor(storm * 60);
  while (p.rain.length < want) p.rain.push({ x: Math.random() * W, y: Math.random() * -80, v: 420 + Math.random() * 160 });
  while (p.rain.length > want) p.rain.pop();
  for (const r of p.rain) {
    r.y += r.v * dt; r.x -= 60 * dt;
    if (r.y > 660) { r.y = -20; r.x = Math.random() * (W + 100); }
  }
  if (lampLit) p.beamT += dt;
}

export function burstSparks(p, x, y, n = 14, color = '#ffd98c') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283;
    const sp = 40 + Math.random() * 90;
    p.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.5 + Math.random() * 0.6, color });
  }
}

export function drawGulls(ctx, p, t) {
  ctx.strokeStyle = 'rgba(20,16,30,0.85)';
  ctx.lineWidth = 2.5;
  for (const g of p.gulls) {
    const flap = Math.sin(t * 6 + g.phase) * 6;
    const y = g.y + Math.sin(t * 0.8 + g.phase) * 8;
    ctx.beginPath();
    ctx.moveTo(g.x - 10, y + flap);
    ctx.quadraticCurveTo(g.x, y - 4, g.x, y);
    ctx.quadraticCurveTo(g.x, y - 4, g.x + 10, y + flap);
    ctx.stroke();
  }
}

export function drawSparks(ctx, p) {
  for (const s of p.sparks) {
    ctx.globalAlpha = Math.max(0, s.life * 1.4);
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
}

export function drawRain(ctx, p) {
  ctx.strokeStyle = 'rgba(180,200,230,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const r of p.rain) {
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x - 6, r.y + 16);
  }
  ctx.stroke();
}
