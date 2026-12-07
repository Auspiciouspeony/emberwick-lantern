// Dialogue: every line the game speaks, and the little state machine that
// shows one line at a time. Bram remembers what Wren has done — his lines
// change after the first talk, after the cat is fed, and after the lamp is lit.
export function makeDialogue() {
  return { lines: [], i: 0, onClose: null };
}

export function openDialogue(state, lines, onClose) {
  state.dialogue = { lines, i: 0, onClose: onClose || null };
}

// Advance one line; returns true while a line is still showing.
export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d) return false;
  d.i += 1;
  if (d.i >= d.lines.length) {
    const close = d.onClose;
    state.dialogue = null;
    if (close) close();
    return false;
  }
  return true;
}

export function currentLine(state) {
  const d = state.dialogue;
  if (!d) return null;
  return d.lines[d.i];
}

// Bram's greeting changes with the story: first night, after the cat trade,
// after the lamp is lit.
export function bramLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      { who: 'Bram', text: 'There she burns! The whole bay can see her. You did it, Keeper.' },
      { who: 'Wren', text: 'We did it. You, me, and one very smug cat.' },
      { who: 'Bram', text: 'Ha! Mischief will dine on that story for a month.' },
    ];
  }
  if (f.fedCat) {
    return [
      { who: 'Bram', text: 'The cat gave up the key, did she? She only trades for fish. Clever girl.' },
      { who: 'Wren', text: 'Clever and expensive. Now — the lamp. Oil, dry matches, and up the stairs.' },
      { who: 'Bram', text: 'Mind the lens, Keeper. A sooty lens throws a sooty light.' },
    ];
  }
  if (f.metBram) {
    return [
      { who: 'Bram', text: 'The lamp needs three things: oil, a dry match, and the brass key.' },
      { who: 'Wren', text: 'And the key is where?' },
      { who: 'Bram', text: 'Ask Mischief. She keeps it — and she only answers to smoked fish.' },
    ];
  }
  return [
    { who: 'Bram', text: 'Evening, Keeper. First night on the job, and the lamp’s dark as a coal cellar.' },
    { who: 'Wren', text: 'The Merryweather is out there in the dark. I have to light it tonight.' },
    { who: 'Bram', text: 'Then listen close. The lamp needs oil, a dry match, and the brass key.' },
    { who: 'Wren', text: 'Oil in the barrel, matches in my pocket — and the key?' },
    { who: 'Bram', text: 'Mischief the cat keeps it. She only trades for smoked fish. There’s a pail by my bench.' },
  ];
}

export function wrenAside(text) {
  return [{ who: 'Wren', text }];
}

export function catLines(state) {
  const f = state.flags;
  if (f.fedCat) {
    return [
      { who: 'Wren', text: 'Mischief is washing her paws on the warm step, the brass key already forgotten.' },
    ];
  }
  return [
    { who: 'Wren', text: 'Mischief watches me with one green eye. The brass key glints on her collar.' },
    { who: 'Wren', text: 'She won’t give it up for nothing. Cats never do.' },
  ];
}

export function telescopeLines(state) {
  const stage = state.shipStage;
  const seen = [
    'Through the telescope: the Merryweather, far out, her lantern a single prick of light.',
    'Through the telescope: the Merryweather is closer now, riding the swell toward the rocks.',
    'Through the telescope: the Merryweather is nearly upon us — her sails full, the rocks ahead!',
  ];
  return [{ who: 'Wren', text: seen[stage] }];
}
