// The two scenes and their hotspots: what can be clicked, where it sits,
// what it is called, and which puzzle action it runs. A hotspot is a box on
// the canvas; the ring and label make it look usable, and a sparkle marks it
// even before the mouse arrives.
import { GROUND_Y, LAMP_FLOOR_Y, STAND } from './config.js';
import {
  drawDuskSky, drawSea, drawCliffGround, drawCottage, drawBarrel, drawPail,
  drawBenchAndBram, drawCat, drawTelescope, drawLighthouse, drawLampRoom,
  drawHotspotRing, sparkle,
} from './art.js';
import { makeRng, scatter } from './random.js';

// Seeded decoration, built once per game: stars, clouds, wave marks, rocks,
// grass tufts. Same seed, same painting; a new seed shuffles the details.
export function buildDecor(seed) {
  const rng = makeRng(seed);
  return {
    stars: scatter(rng, 90, 0, 1280).map((x, i) => ({
      x, y: 8 + rng() * 150, r: rng() < 0.12 ? 2.4 : 1.4,
    })),
    clouds: [
      { x: 120, y: 120, speed: 3 },
      { x: 620, y: 74, speed: 2 },
      { x: 1020, y: 150, speed: 4 },
    ],
    waves: scatter(rng, 26, 0, 1280).map((x) => ({
      x, y: 318 + rng() * 130, speed: 6 + rng() * 10, a: 0.25 + rng() * 0.4,
    })),
    rocks: scatter(rng, 9, 40, 1240).map((x) => ({
      x, y: 500 + rng() * 40, rx: 8 + rng() * 14, ry: 4 + rng() * 5,
    })),
    tufts: scatter(rng, 46, 20, 1260).map((x) => ({
      x, y: 470 + rng() * 70,
    })),
  };
}

// Every clickable thing on the cliff. `verb` is the cursor's answer.
export function cliffHotspots(state) {
  const f = state.flags;
  return [
    {
      id: 'cottage', label: 'Cottage door', verb: 'Knock', action: 'cottage',
      box: { x: 46, y: 336, w: 190, h: 212 }, standX: STAND.cottage,
    },
    {
      id: 'barrel', label: 'Oil barrel', verb: 'Take oil', action: 'barrel',
      box: { x: 232, y: 488, w: 58, h: 60 }, standX: STAND.barrel,
    },
    {
      id: 'pail', label: 'Pail of smoked fish', verb: 'Take fish', action: 'pail',
      box: { x: 440, y: 500, w: 48, h: 48 }, standX: STAND.pail,
    },
    {
      id: 'bram', label: 'Old Bram', verb: 'Talk', action: 'bram',
      box: { x: 296, y: 400, w: 150, h: 148 }, standX: STAND.bram,
    },
    {
      id: 'cat', label: 'Mischief the cat', verb: 'Pet', action: 'cat',
      box: { x: 592, y: 452, w: 132, h: 96 }, standX: STAND.cat,
    },
    {
      id: 'telescope', label: 'Telescope', verb: 'Look', action: 'telescope',
      box: { x: 736, y: 420, w: 128, h: 128 }, standX: STAND.telescope,
    },
    {
      id: 'lighthouseDoor', label: f.doorOpen ? 'Lighthouse door (open)' : 'Lighthouse door', verb: f.doorOpen ? 'Enter' : 'Unlock', action: 'lighthouseDoor',
      box: { x: 1000, y: 460, w: 130, h: 88 }, standX: STAND.lighthouseDoor,
    },
  ];
}

export function lampHotspots(state) {
  return [
    {
      id: 'lamp', label: 'The great lamp', verb: 'Use', action: 'lamp',
      box: { x: 578, y: 210, w: 124, h: 244 }, standX: STAND.lamp,
    },
    {
      id: 'porthole', label: 'Porthole', verb: 'Look', action: 'porthole',
      box: { x: 52, y: 112, w: 196, h: 196 }, standX: STAND.porthole,
    },
    {
      id: 'stairs', label: 'Stairs down', verb: 'Go down', action: 'stairs',
      box: { x: 1100, y: 380, w: 150, h: 180 }, standX: STAND.stairs,
    },
  ];
}

export function hotspotsFor(state) {
  return state.scene === 'cliff' ? cliffHotspots(state) : lampHotspots(state);
}

export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const b = list[i].box;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return list[i];
  }
  return null;
}

// ---- painting each scene -------------------------------------------------

export function drawCliff(ctx, state, t) {
  const d = state.decor;
  drawDuskSky(ctx, t, d);
  drawSea(ctx, t, d, state.shipStage, state.flags.lampLit);
  drawCliffGround(ctx, d);
  drawCottage(ctx, t);
  drawBarrel(ctx, 261, 548, state.inv.includes('oilCanFull'));
  drawPail(ctx, 464, 548, !state.flags.tookFish);
  drawBenchAndBram(ctx, t);
  drawCat(ctx, t, state.flags.fedCat);
  drawTelescope(ctx, t);
  drawLighthouse(ctx, t, state.flags.lampLit, state.flags.doorOpen);
}

export function drawLamp(ctx, state, t) {
  drawLampRoom(ctx, t, state.flags.lampLit, state.flags.lensClean, state.flags.oilFilled);
}

// The sparkles that mark every hotspot as usable, plus the ring on the one
// the mouse is over (or the one a staged shot highlights).
export function drawHotspotMarks(ctx, state, t) {
  const list = hotspotsFor(state);
  for (const h of list) {
    const b = h.box;
    const sx = b.x + b.w / 2;
    const sy = b.y + 8;
    sparkle(ctx, sx, sy, t, 0.9);
  }
  const focus = state.hover || (state.highlight ? list.find((h) => h.id === state.highlight) : null);
  if (focus) {
    // Keep the name tag off Wren's head: her head box, on this scene's floor.
    const floorY = state.scene === 'cliff' ? 548 : 560;
    const avoid = { x: state.wren.x - 26, y: floorY - 132, w: 52, h: 132 };
    drawHotspotRing(ctx, focus.box, t, `${focus.verb} — ${focus.label}`, avoid);
  }
}

export { LAMP_FLOOR_Y, GROUND_Y };
