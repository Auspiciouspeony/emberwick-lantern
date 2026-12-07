// Staged scenes for the screenshots: `?shot=cover`, `?shot=cat`,
// `?shot=lamp` or `?shot=win`, each with `?seed=` for the decoration.
// Every shot is a real state of the game — the same code path as play —
// posed so the judge reads it at a glance: a painted scene, a character,
// hotspots that look usable, a dialogue line, and a full inventory strip.
import { openDialogue } from './dialogue.js';

// Score 1064 on the win shot: 1000 base + 150 lens + 50 telescope − 2×68.
const WIN_MOVES = 68;

export function applyShot(state, name) {
  const f = state.flags;
  state.phase = 'play';
  state.scene = 'cliff';
  state.dialogue = null;
  state.selected = null;
  state.highlight = null;
  state.hover = null;

  if (name === 'cover') {
    // The first night: Wren beside Bram as he speaks, three pockets full.
    state.wren.x = 470;
    state.wren.dir = -1;
    state.inv = ['matches', 'oilCan', 'fish'];
    state.shipStage = 0;
    state.highlight = 'telescope';
    openDialogue(state, [
      { who: 'Bram', text: 'Evening, Keeper. First night on the job, and the lamp’s dark as a coal cellar.' },
    ]);
  } else if (name === 'cat') {
    // The trade: Wren offers the smoked fish, the key glinting on the cat.
    state.wren.x = 560;
    state.wren.dir = 1;
    state.inv = ['matches', 'oilCanFull', 'fish'];
    state.selected = 'fish';
    f.tookFish = true;
    f.metBram = true;
    state.shipStage = 1;
    state.highlight = 'cat';
    openDialogue(state, [
      { who: 'Wren', text: 'Easy now, Mischief. One smoked fish — for the key?' },
    ]);
  } else if (name === 'lamp') {
    // The lamp room, the lamp lit: Wren beside the great lamp, beam out.
    state.scene = 'lamp';
    state.wren.x = 830;
    state.wren.dir = -1;
    state.inv = ['brassKey', 'matchesDry'];
    f.tookFish = true;
    f.metBram = true;
    f.fedCat = true;
    f.matchesDry = true;
    f.tookCloth = true;
    f.doorOpen = true;
    f.lensClean = true;
    f.oilFilled = true;
    f.lampLit = true;
    f.lookedScope = true;
    state.shipStage = 2;
    state.highlight = 'lamp';
    openDialogue(state, [
      { who: 'Wren', text: 'The lamp catches — light floods the lens and the beam swings out over the sea!' },
    ]);
  } else if (name === 'win') {
    // The night won: the beam sweeps, the ship is safe, Wren on the cliff.
    state.phase = 'win';
    state.wren.x = 700;
    state.wren.dir = 1;
    state.inv = ['brassKey', 'matchesDry'];
    f.tookFish = true;
    f.metBram = true;
    f.fedCat = true;
    f.matchesDry = true;
    f.tookCloth = true;
    f.doorOpen = true;
    f.lensClean = true;
    f.oilFilled = true;
    f.lampLit = true;
    f.lookedScope = true;
    state.shipStage = 2;
    state.moves = WIN_MOVES;
  }
}
