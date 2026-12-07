// The frame: draw the scene, the characters, the particles, then the UI —
// dialogue bar, inventory strip, title and win screens. The dialogue bar
// sits below the ground line, so no character is ever hidden behind it.
import {
  W, H, GROUND_Y, LAMP_FLOOR_Y, DIALOGUE, STRIP, BANNER,
  PALETTE as P, SCORE,
} from './config.js';
import { drawWren, rr } from './art.js';
import { drawCliff, drawLamp, drawHotspotMarks } from './scenes.js';
import { drawStrip } from './inventory.js';
import { currentLine } from './dialogue.js';
import { drawParticles } from './particles.js';

export function computeScore(state) {
  const f = state.flags;
  let score = SCORE.base;
  if (f.lensClean) score += SCORE.lensBonus;
  if (f.lookedScope) score += SCORE.scopeBonus;
  score -= SCORE.perMove * state.moves;
  return Math.max(0, score);
}

export function rankTitle(score) {
  if (score >= 1050) return 'True Keeper of Emberwick';
  if (score >= 900) return 'Keeper of the Light';
  return 'Night Watcher';
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogueBar(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  ctx.fillStyle = 'rgba(20,16,30,0.94)';
  rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  rr(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 12);
  ctx.stroke();
  ctx.fillStyle = P.goldBright;
  ctx.font = '700 18px Georgia, serif';
  ctx.fillText(line.who, DIALOGUE.x + 22, DIALOGUE.y + 28);
  ctx.fillStyle = P.ink;
  ctx.font = '21px Georgia, serif';
  const lines = wrapText(ctx, line.text, DIALOGUE.w - 44);
  lines.forEach((ln, i) => {
    ctx.fillText(ln, DIALOGUE.x + 22, DIALOGUE.y + 56 + i * 24);
  });
  ctx.fillStyle = P.inkDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', DIALOGUE.x + DIALOGUE.w - 18, DIALOGUE.y + DIALOGUE.h - 10);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state, t) {
  drawCliff(ctx, state, t);
  // Dusk settles over the scene behind the title.
  ctx.fillStyle = 'rgba(20,16,30,0.55)';
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = P.goldBright;
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('— A POINT AND CLICK ADVENTURE —', W / 2, 168);
  ctx.fillStyle = P.ink;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('The Lantern', W / 2, 244);
  ctx.fillText('of Emberwick', W / 2, 316);
  ctx.fillStyle = P.inkDim;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The great lamp is dark, and the Merryweather is coming in.', W / 2, 368);
  ctx.fillStyle = P.goldBright;
  ctx.font = '20px Georgia, serif';
  const pulse = 0.65 + 0.35 * Math.sin(t * 2.4);
  ctx.globalAlpha = pulse;
  ctx.fillText('— click to begin the night —', W / 2, 440);
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.inkDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to walk · talk to Bram · light the lamp before the ship reaches the rocks', W / 2, 500);
  ctx.textAlign = 'left';
}

function drawWinBanner(ctx, state) {
  const score = computeScore(state);
  ctx.fillStyle = 'rgba(20,16,30,0.82)';
  rr(ctx, BANNER.x, BANNER.y, BANNER.w, BANNER.h, 14);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  rr(ctx, BANNER.x, BANNER.y, BANNER.w, BANNER.h, 14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = P.goldBright;
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', W / 2, BANNER.y + 30);
  ctx.fillStyle = P.ink;
  ctx.font = '700 42px Georgia, serif';
  ctx.fillText('The Merryweather is safe.', W / 2, BANNER.y + 76);
  ctx.fillStyle = P.inkDim;
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Her captain dips his lantern twice in thanks — and below,', W / 2, BANNER.y + 102);
  ctx.fillText('Mischief the cat purrs herself to sleep on the warm step.', W / 2, BANNER.y + 124);
  ctx.textAlign = 'left';
  // Score line under the banner, in gold.
  ctx.fillStyle = P.goldBright;
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score ${score} — ${rankTitle(score)}`, W / 2, BANNER.y + BANNER.h + 34);
  ctx.fillStyle = P.inkDim;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click or press R to keep the light another night', W / 2, BANNER.y + BANNER.h + 62);
  ctx.textAlign = 'left';
}

export function drawFrame(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.phase === 'title') {
    drawTitle(ctx, state, t);
    // Wren stands on the cliff in front of the dimmed title scene.
    drawWren(ctx, 950, GROUND_Y, -1, false, t, true);
    drawParticles(ctx, state.particles.list);
    return;
  }
  // The scene itself.
  if (state.scene === 'cliff') drawCliff(ctx, state, t);
  else drawLamp(ctx, state, t);
  // Hotspot sparkles and the ring on the hovered one.
  if (state.phase === 'play') drawHotspotMarks(ctx, state, t);
  // Wren, standing on the scene's ground line.
  const groundY = state.scene === 'cliff' ? GROUND_Y : LAMP_FLOOR_Y;
  drawWren(ctx, state.wren.x, groundY, state.wren.dir, state.wren.walking, t, true);
  drawParticles(ctx, state.particles.list);
  // The win banner floats over the scene; the strip stays at the bottom.
  if (state.phase === 'win') drawWinBanner(ctx, state);
  if (state.phase === 'play') drawDialogueBar(ctx, state);
  drawStrip(ctx, state);
}
