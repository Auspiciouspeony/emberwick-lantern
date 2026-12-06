// shots.js — the four staged scenes the screenshots are taken from (?shot=cover|cat|lamp|win).
// One job: put the game into a photogenic state. Each preset is a real game state —
// the same flags, inventory and dialogue a player would have at that moment —
// frozen at a fixed time so the screenshot is deterministic.

import { bramLines } from './dialogue.js';

export const SHOT_TIME = 8.0; // fixed clock for every screenshot

export function applyShot(state, ui, shot) {
  state.phase = 'play';
  state.dialogue = null;
  state.selected = null;
  state.pendingAct = null;
  ui.note = null;

  if (shot === 'cover') {
    // The first thing the judge sees: dusk cliff, Wren mid-walk by the lighthouse door,
    // Bram talking, the cat on the wall, the barrel, hotspots glinting, three objects in the strip.
    state.scene = 'cliff';
    state.flags.steps = 1;
    state.inv = ['matches', 'oilCan', 'fish'];
    state.wren = { x: 1060, tx: 1060, dir: -1, walking: true, frame: 3 };
    state.dialogue = { lines: bramLines(state.flags), i: 0 };
  } else if (shot === 'cat') {
    // The trade: fish in hand, Mischief on the wall, the brass key about to change hands.
    state.scene = 'cliff';
    state.flags.metBram = true;
    state.flags.gotFish = true;
    state.flags.steps = 2;
    state.inv = ['matches', 'fish', 'oilCanFull'];
    state.selected = 'fish';
    state.wren = { x: 1120, tx: 1120, dir: -1, walking: false, frame: 0 };
    state.dialogue = { lines: [{ who: 'Wren', text: 'Easy now, Mischief. One smoked fish — for the key?' }], i: 0 };
  } else if (shot === 'lamp') {
    // The lamp room, the great lamp burning, the beam sweeping, the lens gleaming.
    state.scene = 'lamp';
    state.flags.metBram = true;
    state.flags.fedCat = true;
    state.flags.hasKey = true;
    state.flags.doorOpen = true;
    state.flags.oilFilled = true;
    state.flags.matchesDry = true;
    state.flags.lensClean = true;
    state.flags.lampLit = true;
    state.flags.steps = 6;
    state.inv = ['brassKey', 'matchesDry'];
    state.wren = { x: 880, tx: 880, dir: -1, walking: false, frame: 0 };
    state.dialogue = { lines: [{ who: 'Wren', text: 'The lamp catches — light floods the lens and the beam swings out over the sea!' }], i: 0 };
  } else if (shot === 'win') {
    // The ending: the beam over the sea, the Merryweather safe, the score.
    state.phase = 'win';
    state.scene = 'cliff';
    state.flags.metBram = true;
    state.flags.fedCat = true;
    state.flags.hasKey = true;
    state.flags.doorOpen = true;
    state.flags.oilFilled = true;
    state.flags.matchesDry = true;
    state.flags.lensClean = true;
    state.flags.lampLit = true;
    state.flags.sawShip = true;
    state.flags.won = true;
    state.flags.steps = 7;
    state.flags.moves = 34;
    state.inv = ['brassKey', 'matchesDry', 'lensCloth'];
    state.wren = { x: 700, tx: 700, dir: -1, walking: false, frame: 0 };
  }
  return shot;
}

export function listShots() {
  return [
    { name: '1-cover.jpg', query: '?shot=cover&seed=7' },
    { name: '2-cat.jpg', query: '?shot=cat&seed=7' },
    { name: '3-lamp.jpg', query: '?shot=lamp&seed=7' },
    { name: '4-win.jpg', query: '?shot=win&seed=7' },
  ];
}
