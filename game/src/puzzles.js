// puzzles.js — the story's machinery: flags, what each click does, and the win.
// One job: rules. Rendering and dialogue text live elsewhere.
//
// The chain, in story order (no combining everything with everything):
//   1. Talk to Bram -> he tells you the lamp needs oil, dry matches, and the brass key.
//   2. Take the smoked fish from his pail (he offers it) -> give it to Mischief -> the key.
//   3. Fill the oil can at the barrel.
//   4. Dry the damp matches at the cottage lantern.
//   5. Unlock the lighthouse door with the key -> lamp room.
//   6. (Optional) Wipe the sooty lens with the cloth from the cottage door.
//   7. Pour oil into the lamp, strike a dry match -> the light is lit. Win.

import { NOTES } from './dialogue.js';
import { addItem, hasItem, removeItem, replaceItem } from './inventory.js';
import { sfx } from './audio.js';

export function freshFlags() {
  return {
    metBram: false,
    gotFish: false,
    fedCat: false,
    hasKey: false,
    doorOpen: false,
    oilCanTaken: false,
    oilFilled: false,
    matchesDry: false,
    lensClean: false,
    sawShip: false,
    lampLit: false,
    won: false,
    steps: 0,          // puzzle steps solved: drives the ship's approach
    moves: 0,          // clicks that did something: drives the score
  };
}

export function shipStage(flags) {
  if (flags.steps >= 5) return 2;
  if (flags.steps >= 2) return 1;
  return 0;
}

// Act on a hotspot. Returns { say } — a narrator line to show — or { talk: 'bram' }.
export function actOn(state, hotspot) {
  const f = state.flags;
  const inv = state.inv;
  const sel = state.selected;
  f.moves++;
  const say = (text) => ({ say: text });

  // Using a held item on a hotspot.
  if (sel) {
    const used = useItemOn(state, sel, hotspot.id);
    if (used) return used;
    return say(NOTES.wrongItem);
  }

  switch (hotspot.id) {
    case 'bram': {
      f.metBram = true;
      sfx.talk();
      return { talk: 'bram' };
    }
    case 'pail':
      return takeFish(state);
    case 'cat': {
      if (f.fedCat) return say('Mischief is washing her paws, very pleased with herself. The key is already mine.');
      if (hasItem(inv, 'fish')) {
        removeItem(inv, 'fish');
        f.fedCat = true; f.hasKey = true; f.steps++;
        addItem(inv, 'brassKey');
        sfx.meow(); sfx.pickup();
        return say(NOTES.catFed);
      }
      return say(NOTES.catHungry);
    }
    case 'barrel': {
      if (!f.oilCanTaken) {
        f.oilCanTaken = true;
        addItem(inv, 'oilCan');
        sfx.pickup();
        return say(NOTES.gotOilCan);
      }
      if (hasItem(inv, 'oilCan')) {
        replaceItem(inv, 'oilCan', 'oilCanFull');
        f.steps++;
        sfx.pour();
        return say(NOTES.oilFilled);
      }
      return say('The barrel sloshes — half full of good lamp oil.');
    }
    case 'door': {
      if (f.doorOpen) { state.scene = 'lamp'; state.wren.x = 1080; state.wren.tx = 1080; return say('Up the winding stair, to the lamp room.'); }
      if (f.hasKey) {
        f.doorOpen = true; f.steps++;
        sfx.unlock();
        return say('The brass key turns — the lighthouse door swings open.');
      }
      return say(NOTES.doorLocked);
    }
    case 'cottage': {
      if (!hasItem(inv, 'lensCloth')) {
        addItem(inv, 'lensCloth');
        sfx.pickup();
        return say(NOTES.gotCloth);
      }
      return say('The cottage is warm and smells of peat smoke. The lantern by the door burns steady.');
    }
    case 'telescope': {
      f.sawShip = true;
      const stage = shipStage(f);
      sfx.blip();
      return say([NOTES.shipFar, NOTES.shipNear, NOTES.shipClose][stage]);
    }
    case 'woodpile':
      return say(hotspot.look);
    case 'sea':
      return say(hotspot.look);
    case 'lamp': {
      if (f.lampLit) return say(NOTES.lampLitAlready);
      if (!f.oilFilled) return say(NOTES.lampNeedsOil);
      if (!f.matchesDry) return say(NOTES.matchesDamp);
      return say('The lamp is oiled and ready — but it needs a flame. Strike a dry match on it.');
    }
    case 'window':
      return say(hotspot.look);
    case 'stairs':
      state.scene = 'cliff'; state.wren.x = 980; state.wren.tx = 980;
      return say('Back down to the cliff path. The wind is picking up.');
    default:
      return say(hotspot.look || 'Nothing to do here.');
  }
}

function useItemOn(state, item, hotspotId) {
  const f = state.flags;
  const inv = state.inv;
  const say = (text) => ({ say: text });

  if (hotspotId === 'cat' && item === 'fish') {
    removeItem(inv, 'fish');
    f.fedCat = true; f.hasKey = true; f.steps++;
    addItem(inv, 'brassKey');
    sfx.meow(); sfx.pickup();
    return say(NOTES.catFed);
  }
  if (hotspotId === 'door' && item === 'brassKey') {
    if (f.doorOpen) { state.scene = 'lamp'; state.wren.x = 1080; state.wren.tx = 1080; return say('Up the winding stair, to the lamp room.'); }
    f.doorOpen = true; f.steps++;
    sfx.unlock();
    return say('The brass key turns — the lighthouse door swings open.');
  }
  if (hotspotId === 'barrel' && item === 'oilCan') {
    replaceItem(inv, 'oilCan', 'oilCanFull');
    f.steps++;
    sfx.pour();
    return say(NOTES.oilFilled);
  }
  if (hotspotId === 'cottage' && item === 'matches') {
    replaceItem(inv, 'matches', 'matchesDry');
    f.matchesDry = true; f.steps++;
    sfx.strike();
    return say(NOTES.matchesDried);
  }
  if (hotspotId === 'lamp' && item === 'oilCanFull') {
    if (f.oilFilled) return say('The reservoir is already full of oil.');
    removeItem(inv, 'oilCanFull');
    f.oilFilled = true; f.steps++;
    sfx.pour();
    return say('Oil glugs into the reservoir. The gauge rises — the lamp is ready for a flame.');
  }
  if (hotspotId === 'lamp' && item === 'matchesDry') {
    if (!f.oilFilled) return say(NOTES.lampNeedsOil);
    f.lampLit = true; f.won = true; f.steps++;
    sfx.strike(); sfx.lampOn();
    return say(NOTES.lampWin);
  }
  if (hotspotId === 'lamp' && item === 'matches') {
    return say(NOTES.matchesDamp);
  }
  if (hotspotId === 'lamp' && item === 'lensCloth') {
    if (f.lensClean) return say('The lens already gleams.');
    f.lensClean = true; f.steps++;
    sfx.blip();
    return say(NOTES.lensClean);
  }
  return null; // not a valid combination — caller says "that won't work here"
}

// Bram's pail: the fish is offered in dialogue, but taking it is a click too.
export function takeFish(state) {
  const f = state.flags;
  if (!f.metBram) return { say: 'Bram’s pail. I should talk to him first — it’s his supper, after all.' };
  if (f.gotFish || f.fedCat) return { say: 'The pail is empty now. Mischief saw to that.' };
  f.gotFish = true;
  addItem(state.inv, 'fish');
  sfx.pickup();
  return { say: NOTES.gotFish };
}

export function score(state) {
  const f = state.flags;
  let s = 1000;
  s -= f.moves * 4;
  if (f.lensClean) s += 150;
  if (f.sawShip) s += 50;
  return Math.max(100, s);
}

export function rankFor(s) {
  if (s >= 1150) return 'Keeper First Class';
  if (s >= 1000) return 'True Keeper of Emberwick';
  if (s >= 800) return 'Keeper, by the skin of your teeth';
  return 'Keeper — the light is lit, and that is what matters';
}
