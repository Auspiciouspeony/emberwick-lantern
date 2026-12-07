// A tiny seeded random generator, so the painted scene (stars, grass tufts,
// wave marks, gull paths) is identical for one seed and differs between seeds.
// Mulberry32: small, deterministic, no dependencies.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a stable decoration list once per seed: n values spread over [min, max),
// so the scene never reshuffles between frames.
export function scatter(rng, n, min, max) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(min + rng() * (max - min));
  return out;
}
