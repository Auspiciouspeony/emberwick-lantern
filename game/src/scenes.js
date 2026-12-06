// scenes.js — what can be clicked, where, and what it is called.
// One job: the map. Hotspots name their stand point (where Wren walks to),
// their shape, their label and their verb. puzzles.js decides what happens.

export const CLIFF_HOTSPOTS = [
  {
    id: 'door', label: 'Lighthouse door', verb: 'use',
    x: 1040, y: 530, r: 42, standX: 990, standY: 560,
    look: 'The lighthouse door, oak and iron. A brass lock winks in the dusk — and the key is gone.',
  },
  {
    id: 'bram', label: 'Bram, the old sailor', verb: 'talk',
    x: 365, y: 500, r: 46, standX: 430, standY: 560,
    look: 'Bram, who kept this light for forty years before his knees gave out. He is smoking his pipe and watching the sea.',
  },
  {
    id: 'pail', label: 'Bram’s lunch pail', verb: 'use',
    x: 459, y: 538, r: 26, standX: 430, standY: 560,
    look: 'Bram’s tin pail. Something smoked and fishy is wrapped inside.',
  },
  {
    id: 'cat', label: 'Mischief the cat', verb: 'use',
    x: 665, y: 520, r: 34, standX: 610, standY: 560,
    look: 'Mischief, the old keeper’s cat. Something brass glints where she sits — is that the lamp-room key?',
  },
  {
    id: 'barrel', label: 'Oil barrel', verb: 'use',
    x: 180, y: 525, r: 40, standX: 240, standY: 560,
    look: 'A barrel of lamp oil, half full. The dipper hangs beside it.',
  },
  {
    id: 'telescope', label: 'Telescope', verb: 'look',
    x: 820, y: 470, r: 40, standX: 770, standY: 560,
    look: 'Bram’s old telescope, trained on the shipping lane. The Merryweather is out there somewhere.',
  },
  {
    id: 'cottage', label: 'Cottage door', verb: 'use',
    x: 145, y: 500, r: 44, standX: 210, standY: 560,
    look: 'The keeper’s cottage. A lens cloth hangs by the door, and the lantern beside it burns warm.',
  },
  {
    id: 'woodpile', label: 'Woodpile', verb: 'look',
    x: 950, y: 545, r: 30, standX: 900, standY: 560,
    look: 'Neatly stacked driftwood, dry as bone. Good for a fire — no good for a lamp.',
  },
  {
    id: 'sea', label: 'The sea', verb: 'look',
    x: 560, y: 490, r: 60, standX: 560, standY: 560,
    look: 'Grey water, white horses, and the rocks below the cliff. No ship wants to meet them in the dark.',
  },
];

export const LAMP_HOTSPOTS = [
  {
    id: 'lamp', label: 'The great lamp', verb: 'use',
    x: 640, y: 330, r: 90, standX: 640, standY: 560,
    look: 'The great lamp: a Fresnel lens the size of a wardrobe, cold and dark. Its reservoir is low and its glass is sooty.',
  },
  {
    id: 'window', label: 'Round window', verb: 'look',
    x: 180, y: 200, r: 100, standX: 330, standY: 560,
    look: 'Through the round window the sea heaves grey-green. Somewhere out there, the Merryweather is feeling her way in.',
  },
  {
    id: 'stairs', label: 'Stairs down', verb: 'use',
    x: 1180, y: 590, r: 60, standX: 1100, standY: 560,
    look: 'The spiral stairs wind down to the cliff path.',
  },
];

export function hotspotsFor(scene) {
  return scene === 'lamp' ? LAMP_HOTSPOTS : CLIFF_HOTSPOTS;
}

// Ground the player can walk on in each scene.
export function walkBounds(scene) {
  return scene === 'lamp' ? { minX: 120, maxX: 1160, y: 560 } : { minX: 60, maxX: 1220, y: 560 };
}
