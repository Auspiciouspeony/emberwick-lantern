// The puzzle chain: what happens when Wren reaches a hotspot. Every puzzle
// is solved from the story, not by combining everything with everything:
// Bram tells you what the lamp needs, the cat trades for fish, the barrel
// gives oil, the cottage lantern dries the matches, and the key opens the
// lighthouse. Each action is one function keyed by the hotspot's action name.
import {
  openDialogue, bramLines, catLines, telescopeLines, wrenAside,
} from './dialogue.js';
import { hasItem, addItem, removeItem, replaceItem } from './inventory.js';
import { blip, chime } from './audio.js';

// Advance the ship one stage closer, at most to the final stage.
function advanceShip(state) {
  if (state.shipStage < 2) {
    state.shipStage += 1;
    return true;
  }
  return false;
}

export const ACTIONS = {
  // Talk to Bram: he remembers what Wren has done, and his lines change.
  bram(state) {
    openDialogue(state, bramLines(state), () => {
      state.flags.metBram = true;
    });
  },

  // Take a smoked fish from the pail by Bram's bench.
  pail(state) {
    if (state.flags.tookFish) {
      openDialogue(state, wrenAside('The pail is empty now — just salt and fish scales.'));
      return;
    }
    state.flags.tookFish = true;
    addItem(state, 'fish');
    blip(720, 0.12, 0.14);
    openDialogue(state, wrenAside('A smoked fish, still warm from the smokery. Mischief will want this.'));
  },

  // The cat: pet her for a look, or trade the fish for the brass key.
  cat(state) {
    if (state.flags.fedCat) {
      openDialogue(state, catLines(state));
      return;
    }
    if (state.selected === 'fish') {
      state.flags.fedCat = true;
      removeItem(state, 'fish');
      state.selected = null;
      addItem(state, 'brassKey');
      chime([523, 659]);
      advanceShip(state);
      openDialogue(state, [
        { who: 'Wren', text: 'Easy now, Mischief. One smoked fish — for the key?' },
        { who: 'Wren', text: 'She takes it in one gulp… and drops the brass key at my feet. A fair trade.' },
      ]);
      return;
    }
    if (state.selected) {
      openDialogue(state, wrenAside('Mischief sniffs my offering and turns away. She only wants fish.'));
      return;
    }
    openDialogue(state, catLines(state));
  },

  // The oil barrel: first take the empty can, then fill it.
  barrel(state) {
    if (!hasItem(state, 'oilCan') && !hasItem(state, 'oilCanFull')) {
      addItem(state, 'oilCan');
      blip(520, 0.12, 0.14);
      openDialogue(state, wrenAside('An oil can, hung on the barrel. The lamp will need this full.'));
      return;
    }
    if (hasItem(state, 'oilCan')) {
      replaceItem(state, 'oilCan', 'oilCanFull');
      chime([440, 587]);
      openDialogue(state, wrenAside('The can glugs full of lamp oil. Heavy now — and ready.'));
      return;
    }
    openDialogue(state, wrenAside('The barrel is nearly dry, but my can is already full.'));
  },

  // The cottage door: take the lens cloth from its peg, or dry wet matches
  // at the lantern that hangs beside the door.
  cottage(state) {
    if (state.selected === 'matches') {
      state.flags.matchesDry = true;
      replaceItem(state, 'matches', 'matchesDry');
      state.selected = null;
      chime([587, 784]);
      openDialogue(state, [
        { who: 'Wren', text: 'I hold the damp matches by the cottage lantern until they steam dry.' },
        { who: 'Wren', text: 'Dry matches. One strike, and the lamp will catch.' },
      ]);
      return;
    }
    if (!state.flags.tookCloth) {
      state.flags.tookCloth = true;
      addItem(state, 'lensCloth');
      blip(660, 0.12, 0.14);
      openDialogue(state, wrenAside('A clean lens cloth, hung by the door for just this job.'));
      return;
    }
    openDialogue(state, wrenAside('The cottage is warm and lamplit. Bram’s kettle sings inside.'));
  },

  // The telescope: watch the Merryweather close in, stage by stage.
  telescope(state) {
    openDialogue(state, telescopeLines(state), () => {
      state.flags.lookedScope = true;
      advanceShip(state);
    });
  },

  // The lighthouse door: locked until the brass key is used on it.
  lighthouseDoor(state) {
    if (!state.flags.doorOpen) {
      if (state.selected === 'brassKey') {
        state.flags.doorOpen = true;
        state.selected = null;
        chime([392, 523, 659]);
        advanceShip(state);
        openDialogue(state, [
          { who: 'Wren', text: 'The brass key turns with a clunk that echoes up the tower.' },
          { who: 'Wren', text: 'The door swings open. Up the stairs — the lamp room waits.' },
        ]);
        return;
      }
      openDialogue(state, wrenAside('Locked. The brass key opens it — and Mischief the cat keeps the key.'));
      return;
    }
    // The door stands open: walk in.
    state.scene = 'lamp';
    state.wren.x = 900;
    state.wren.dir = -1;
    state.hover = null;
    blip(440, 0.15, 0.12);
  },

  // The great lamp: clean it, fill it, light it — in that order, each with
  // the right thing in hand.
  lamp(state) {
    const f = state.flags;
    if (f.lampLit) {
      openDialogue(state, wrenAside('The lamp burns bright and steady. The beam is already sweeping the bay.'));
      return;
    }
    if (!f.lensClean) {
      if (state.selected === 'lensCloth') {
        f.lensClean = true;
        removeItem(state, 'lensCloth');
        state.selected = null;
        chime([659, 784]);
        openDialogue(state, wrenAside('I wipe the soot from the lens until the glass shines like still water.'));
        return;
      }
      openDialogue(state, wrenAside('The lens is sooty grey. It needs a wipe with the lens cloth first.'));
      return;
    }
    if (!f.oilFilled) {
      if (state.selected === 'oilCanFull') {
        f.oilFilled = true;
        removeItem(state, 'oilCanFull');
        state.selected = null;
        chime([440, 587]);
        openDialogue(state, wrenAside('I pour the oil in, slow and steady. The reservoir is full.'));
        return;
      }
      openDialogue(state, wrenAside('The reservoir is dry. It needs the full oil can.'));
      return;
    }
    if (state.selected === 'matchesDry') {
      f.lampLit = true;
      removeItem(state, 'matchesDry');
      state.selected = null;
      chime([523, 659, 784, 1047]);
      openDialogue(state, [
        { who: 'Wren', text: 'The lamp catches — light floods the lens and the beam swings out over the sea!' },
      ], () => {
        state.winAt = state.time + 1.6;
      });
      return;
    }
    openDialogue(state, wrenAside('Oil in, lens clean. All it needs now is a dry match.'));
  },

  // The porthole: a look at the night sea from inside the tower.
  porthole(state) {
    openDialogue(state, wrenAside(
      state.flags.lampLit
        ? 'Through the porthole: the beam sweeps the waves, and the Merryweather turns toward the light.'
        : 'Through the porthole: the sea is black glass, and somewhere out there the Merryweather gropes for the shore.',
    ));
  },

  // The stairs back down to the cliff.
  stairs(state) {
    state.scene = 'cliff';
    state.wren.x = 1010;
    state.wren.dir = -1;
    state.hover = null;
    blip(440, 0.15, 0.12);
  },
};

// Run an action by name; returns true when a known action ran.
export function runAction(state, actionName) {
  const fn = ACTIONS[actionName];
  if (!fn) return false;
  fn(state);
  return true;
}
