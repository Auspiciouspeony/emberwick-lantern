// Emberwick configuration: one place for every number the game shares —
// canvas size, ground lines, UI boxes, hotspot stand points and the palette.
// Nothing here is read from the network; every colour is painted in code.
export const W = 1280;
export const H = 720;

// Cliff scene: the grass the characters stand on.
export const GROUND_Y = 548;
// Lamp-room scene: the stone floor.
export const LAMP_FLOOR_Y = 560;

// Dialogue bar: sits below the ground line so it never hides a character.
export const DIALOGUE = { x: 60, y: 562, w: 1160, h: 84 };
// Inventory strip along the very bottom.
export const STRIP = { x: 0, y: 652, w: 1280, h: 68 };
// Win banner across the top of the win shot — narrow enough to leave the
// lighthouse lamp room and its beam visible at the right.
export const BANNER = { x: 260, y: 36, w: 760, h: 132 };

// Dusk palette, painted as canvas gradients.
export const PALETTE = {
  skyTop: '#191f3d',
  skyMid: '#4b2c5c',
  skyLow: '#c65d3a',
  horizon: '#e8915a',
  seaDeep: '#16324e',
  seaLight: '#2e5f7e',
  wave: '#7fb2d9',
  foam: '#cfe6f2',
  grassFar: '#2f5d33',
  grassNear: '#1e4426',
  path: '#8a6f4d',
  pathEdge: '#6d5638',
  cottageWall: '#e8d9b0',
  cottageRoof: '#8a4a3a',
  cottageTrim: '#5d3a28',
  windowGlow: '#ffd98a',
  towerWhite: '#f2ede2',
  towerRed: '#c0392b',
  towerRoof: '#a03028',
  wrenCloak: '#2a7f7a',
  wrenCloakDark: '#1d5a57',
  wrenSkin: '#e8b98a',
  wrenHair: '#5a3a22',
  bramCoat: '#2c3e6b',
  bramBeard: '#d8d2c2',
  catFur: '#d98a3d',
  catStripe: '#a8621f',
  gold: '#d9a441',
  goldBright: '#ffd98a',
  panel: '#14101e',
  panelSoft: '#1e1830',
  ink: '#f4ead2',
  inkDim: '#c9bda0',
  lampGlass: '#ffe9a8',
};

// Walk speed in pixels per second, and how close Wren must get to act.
export const WALK_SPEED = 280;
export const ARRIVE_EPS = 6;

// Score: a perfect, economical night scores highest.
export const SCORE = { base: 1000, lensBonus: 150, scopeBonus: 50, perMove: 2 };

// Where Wren stands to use each cliff hotspot (x on the ground line).
export const STAND = {
  cottage: 210,
  barrel: 250,
  pail: 520,
  bram: 430,
  cat: 560,
  telescope: 790,
  lighthouseDoor: 1010,
  lamp: 640,
  porthole: 300,
  stairs: 1080,
};
