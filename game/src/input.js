// Mouse, touch and keyboard: the whole control scheme. Click to walk;
// Wren walks to the hotspot first and only then acts, so a click never
// fires from across the scene. Clicking an inventory slot selects the item;
// clicking the same slot again puts it away. M mutes, R restarts a won game.
import { W, H, WALK_SPEED, ARRIVE_EPS, STRIP } from './config.js';
import { hotspotAt } from './scenes.js';
import { runAction } from './puzzles.js';
import { advanceDialogue } from './dialogue.js';
import { slotAt } from './inventory.js';
import { blip, toggleMute } from './audio.js';

function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

export function attachInput(canvas, state, hooks) {
  canvas.addEventListener('pointermove', (e) => {
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    if (state.phase === 'play' && !state.dialogue) {
      state.hover = hotspotAt(state, p.x, p.y);
      canvas.style.cursor = state.hover ? 'pointer' : 'default';
    } else {
      state.hover = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGameCoords(canvas, e.clientX, e.clientY);
    handleClick(state, p.x, p.y, hooks);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
      toggleMute();
    } else if ((e.key === 'r' || e.key === 'R') && state.phase === 'win') {
      hooks.restartGame();
    } else if (e.key === 'Escape' && state.dialogue) {
      advanceDialogue(state);
    }
  });
}

function handleClick(state, x, y, hooks) {
  // The title screen: any click begins the night.
  if (state.phase === 'title') {
    hooks.startGame();
    return;
  }
  // The win screen: any click starts another night.
  if (state.phase === 'win') {
    hooks.restartGame();
    return;
  }
  if (state.phase !== 'play') return;

  // A dialogue line is showing: advance it, whatever was clicked.
  if (state.dialogue) {
    blip(880, 0.05, 0.07);
    advanceDialogue(state);
    return;
  }

  // The inventory strip: pick an item up or put it away.
  if (y >= STRIP.y) {
    const slot = slotAt(state, x, y);
    if (slot >= 0) {
      const id = state.inv[slot];
      state.selected = state.selected === id ? null : id;
      blip(state.selected ? 760 : 520, 0.07, 0.1);
    } else {
      state.selected = null;
    }
    return;
  }

  // A hotspot: walk to its stand point, then act.
  const hot = hotspotAt(state, x, y);
  if (hot) {
    state.wren.targetX = hot.standX;
    state.wren.pendingAction = hot.action;
    state.wren.walking = true;
    state.wren.dir = hot.standX >= state.wren.x ? 1 : -1;
    return;
  }

  // Open ground: just walk there (and put the held item away).
  const minX = state.scene === 'cliff' ? 60 : 120;
  const maxX = state.scene === 'cliff' ? 1220 : 1160;
  state.wren.targetX = Math.max(minX, Math.min(maxX, x));
  state.wren.pendingAction = null;
  state.wren.walking = true;
  state.wren.dir = state.wren.targetX >= state.wren.x ? 1 : -1;
  state.selected = null;
}

// Called every frame: move Wren toward her target, and run the pending
// action the moment she arrives.
export function updateWalk(state, dt) {
  const w = state.wren;
  if (!w.walking || w.targetX === null) return;
  const dx = w.targetX - w.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= Math.max(step, ARRIVE_EPS)) {
    w.x = w.targetX;
    w.walking = false;
    w.targetX = null;
    const action = w.pendingAction;
    w.pendingAction = null;
    if (action) {
      state.moves += 1;
      runAction(state, action);
    }
    return;
  }
  w.x += Math.sign(dx) * step;
  w.dir = dx > 0 ? 1 : -1;
}
