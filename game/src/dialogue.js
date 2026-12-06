// dialogue.js — every line anyone says, and what Bram remembers.
// One job: words. Bram's lines change with the flags puzzles.js sets —
// he remembers whether you met him, fed his cat, and lit his lamp.

export function bramLines(flags) {
  if (flags.lampLit) {
    return [
      { who: 'Bram', text: 'There she burns! Look at that beam, girl — the Merryweather will see us from ten miles out.' },
      { who: 'Bram', text: 'Forty years I kept that light, and tonight you kept it. Emberwick thanks you, Keeper.' },
      { who: 'Wren', text: 'Then I’d better keep it burning till dawn. Same time tomorrow, Bram?' },
      { who: 'Bram', text: 'Same time tomorrow. And Wren — mind the cat. She’s already eyeing your boots.' },
    ];
  }
  if (flags.fedCat && flags.hasKey) {
    return [
      { who: 'Bram', text: 'Well, I’ll be — Mischief gave up the key! That cat has guarded it like a duchess guards her jewels.' },
      { who: 'Wren', text: 'One smoked fish and she handed it right over. What else does the lamp need?' },
      { who: 'Bram', text: 'Oil in the reservoir, then a dry match to the wick. Your matches are damp, mind — dry them at the cottage lantern first.' },
      { who: 'Bram', text: 'And if the lens looks sooty, wipe it with the cloth by the cottage door. A dirty lens swallows half the light.' },
    ];
  }
  if (flags.fedCat) {
    return [
      { who: 'Bram', text: 'She ate, then? Good. Now where did she drop that key…' },
      { who: 'Wren', text: 'She dropped it right by the wall. I’ve got it, Bram.' },
    ];
  }
  if (flags.metBram) {
    return [
      { who: 'Bram', text: 'Still here, Keeper? The lamp won’t light itself — and the Merryweather won’t wait for the tide.' },
      { who: 'Bram', text: 'Oil from the barrel, the key from that thieving cat, and dry matches. In that order, if you’ve any sense.' },
    ];
  }
  return [
    { who: 'Bram', text: 'Evening, Keeper. First night on the job, and the lamp’s dark as a coal cellar.' },
    { who: 'Wren', text: 'Dark? What happened to the oil — and where’s the key to the lamp room?' },
    { who: 'Bram', text: 'Oil’s low, your matches are damp from the boat over, and Mischief — that cat — ran off with the brass key.' },
    { who: 'Bram', text: 'She’ll trade it for a smoked fish, mind. There’s one in my pail, if you ask nicely. Take it — the ship matters more than my supper.' },
  ];
}

export function wrenAside(text) {
  return [{ who: 'Wren', text }];
}

// One-liners the narrator (Wren thinking) says when an action is refused or noted.
export const NOTES = {
  doorLocked: 'Locked tight. The brass key is missing — and I’ve a strong suspicion where it went.',
  doorNoKey: 'The lock wants a brass key. Mischief has it, I’d bet my boots.',
  needOilFirst: 'The reservoir is nearly dry. It needs oil before any match will matter.',
  matchesDamp: 'These matches are damp from the boat over. They’ll never strike — unless I dry them at the cottage lantern.',
  lampNeedsOil: 'The wick is dry and the reservoir is empty. Oil first, then a flame.',
  lampLitAlready: 'The lamp is burning bright. Emberwick’s light is back.',
  catHungry: 'Mischief watches me with one green eye. She wants something — probably the fish in Bram’s pail.',
  catFed: 'Mischief wolfs the fish, purrs once, and drops something brass at my feet. The key!',
  gotFish: 'A smoked fish from Bram’s pail. Mischief will trade anything for this.',
  gotOilCan: 'An oil can, empty. The barrel by the cottage should fill it.',
  oilFilled: 'The can sloshes, full of lamp oil. Heavy — and exactly what the lamp needs.',
  gotCloth: 'A clean lens cloth. The lamp-room glass is sooty; this will help.',
  lensClean: 'The lens gleams. When the lamp burns, its light will carry for miles.',
  matchesDried: 'Warm air from the cottage lantern dries the matches. They’ll strike now.',
  shipFar: 'Through the telescope: the Merryweather, still a smudge of sail on the horizon. There’s time — not much.',
  shipNear: 'Through the telescope: the Merryweather, close now, her lanterns lit. She needs the light soon.',
  shipClose: 'Through the telescope: the Merryweather, near the rocks! Light the lamp — now!',
  noItem: 'I should pick something up first — or ask Bram what I’m missing.',
  wrongItem: 'That won’t work here. Think, Wren — what does this actually need?',
  lampWin: 'The lamp catches — light floods the lens and the beam swings out over the sea!',
};
