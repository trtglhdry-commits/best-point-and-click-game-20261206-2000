// dialogue.js — the parchment dialogue bar: speaker, typewriter line,
// and the win ribbon. The typewriter advances one character per fixed
// step, so a line reads at the same speed on every machine.

import { roundRect } from './scene.js';

const BAR_X = 24;
const BAR_Y = 596;
const BAR_W = 780;
const BAR_H = 100;

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (!d.done && d.shown < d.line.length) {
    d.shown += 1;
    if (d.shown >= d.line.length) d.done = true;
  }
}

export function skipDialogue(state) {
  state.dialogue.shown = state.dialogue.line.length;
  state.dialogue.done = true;
}

export function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  ctx.save();
  ctx.fillStyle = 'rgba(26,18,40,0.88)';
  roundRect(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, 10);
  ctx.fill();
  ctx.strokeStyle = '#c08a3e';
  ctx.lineWidth = 2;
  roundRect(ctx, BAR_X, BAR_Y, BAR_W, BAR_H, 10);
  ctx.stroke();

  // speaker tab
  ctx.fillStyle = '#c08a3e';
  roundRect(ctx, BAR_X + 14, BAR_Y - 14, 150, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#2c1e4e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(d.speaker, BAR_X + 89, BAR_Y + 5);
  ctx.textAlign = 'left';

  // the line, wrapped to the bar, typewriter-revealed
  const text = d.line.slice(0, d.shown);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '20px Georgia, serif';
  const words = text.split(' ');
  let line = '';
  let y = BAR_Y + 36;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > BAR_W - 40 && line !== '') {
      ctx.fillText(line, BAR_X + 20, y);
      line = word;
      y += 26;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, BAR_X + 20, y);

  if (!d.done) {
    ctx.fillStyle = '#e8b25e';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('click to skip ▸', BAR_X + BAR_W - 130, BAR_Y + BAR_H - 12);
  }
  ctx.restore();
}

export function drawWinRibbon(ctx, state, step) {
  if (!state.flags.won) return;
  const pulse = 0.6 + 0.4 * Math.sin(step * 0.06);
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#2c1e4e';
  roundRect(ctx, 340, 96, 600, 64, 12);
  ctx.fill();
  ctx.strokeStyle = `rgba(232,178,94,${0.6 + pulse * 0.4})`;
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 96, 600, 64, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ The attic glows again ✦', 640, 122);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#f3e6c8';
  ctx.fillText('Night shift done, keeper — press R to play again.', 640, 148);
  ctx.textAlign = 'left';
  ctx.restore();
}
