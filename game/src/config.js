// config.js — every constant the game shares: canvas size, palette, timings, item ids.
// One job: the numbers. Nothing here draws or decides anything.

export const W = 1280;
export const H = 720;
export const GROUND_Y = 560;          // cliff-top walking line (scene: cliff)
export const STRIP_Y = 648;            // inventory strip top
export const WALK_SPEED = 230;         // px per second
export const DIALOGUE_H = 108;

// Dusk palette for the cliff scene: deep indigo sky melting into a last orange band.
export const PAL = {
  skyTop: '#1b2a52',
  skyMid: '#4a3a6e',
  skyLow: '#c96a3f',
  horizon: '#e89a55',
  seaDeep: '#16283f',
  seaLight: '#2c4d6e',
  rockDark: '#2a2438',
  rockLight: '#4a4058',
  grassDark: '#2e4a2f',
  grassLight: '#4d7a3a',
  lighthouseWhite: '#f2ead8',
  lighthouseRed: '#b8452f',
  cottageWall: '#d9c39a',
  cottageRoof: '#7a3b2e',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  gold: '#f2c14e',
  ink: '#14101e',
  paper: '#f7efdd',
  paperDim: '#d8cbb0',
};

// Item ids. Every puzzle step is one of these changing hands.
export const ITEMS = {
  matches: { id: 'matches', name: 'Damp matches', icon: 'matches' },
  matchesDry: { id: 'matchesDry', name: 'Dry matches', icon: 'matchesDry' },
  oilCan: { id: 'oilCan', name: 'Oil can', icon: 'oilCan' },
  oilCanFull: { id: 'oilCanFull', name: 'Oil can (full)', icon: 'oilCanFull' },
  fish: { id: 'fish', name: 'Smoked fish', icon: 'fish' },
  brassKey: { id: 'brassKey', name: 'Brass key', icon: 'brassKey' },
  lensCloth: { id: 'lensCloth', name: 'Lens cloth', icon: 'lensCloth' },
};

// How close the ship is, in story beats. The telescope reports it.
export const SHIP_STAGES = [
  'a smudge of sail on the horizon',
  'closer now — you can see her lanterns',
  'near the rocks — she needs the light!',
];
