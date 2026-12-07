// inventory.js — the inventory strip: four slots, each item drawn as a
// little canvas icon with its name beneath. Click a slot to select the
// item, click again to put it away, then click a hotspot to use it there.

import { ITEMS } from './state.js';
import { roundRect } from './scene.js';

const STRIP_X = 824;
const STRIP_Y = 596;
const STRIP_W = 432;
const STRIP_H = 100;
const SLOT = 86;

export function inventoryHit(state, px, py) {
  if (py < STRIP_Y || py > STRIP_Y + STRIP_H || px < STRIP_X || px > STRIP_X + STRIP_W) return null;
  const index = Math.floor((px - STRIP_X - 12) / (SLOT + 8));
  if (index < 0 || index >= 4) return null;
  return state.inventory[index] ?? null;
}

function drawFlaskIcon(ctx, x, y) {
  ctx.strokeStyle = '#e8b25e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 18);
  ctx.lineTo(x + 4, y - 18);
  ctx.lineTo(x + 4, y - 8);
  ctx.lineTo(x + 12, y + 10);
  ctx.lineTo(x - 12, y + 10);
  ctx.lineTo(x - 4, y - 8);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,178,94,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 2);
  ctx.lineTo(x + 9, y + 2);
  ctx.lineTo(x + 11, y + 9);
  ctx.lineTo(x - 11, y + 9);
  ctx.closePath();
  ctx.fill();
}

function drawMatchesIcon(ctx, x, y) {
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(x - 14, y - 10, 28, 20);
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, y - 10, 28, 20);
  ctx.strokeStyle = '#e8b25e';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 16);
  ctx.lineTo(x - 2, y - 4);
  ctx.moveTo(x + 2, y - 16);
  ctx.lineTo(x + 8, y - 4);
  ctx.stroke();
  ctx.fillStyle = '#d88a3e';
  ctx.beginPath();
  ctx.arc(x - 8, y - 17, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 2, y - 17, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawKeyIcon(ctx, x, y) {
  ctx.strokeStyle = '#e8b25e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x - 8, y - 4, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 4);
  ctx.lineTo(x + 14, y - 4);
  ctx.moveTo(x + 9, y - 4);
  ctx.lineTo(x + 9, y + 4);
  ctx.moveTo(x + 14, y - 4);
  ctx.lineTo(x + 14, y + 4);
  ctx.stroke();
}

function drawWickIcon(ctx, x, y) {
  ctx.strokeStyle = '#f3e6c8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 8);
  ctx.quadraticCurveTo(x, y - 16, x + 12, y + 8);
  ctx.stroke();
  ctx.strokeStyle = '#c08a3e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 2);
  ctx.quadraticCurveTo(x, y - 8, x + 6, y + 2);
  ctx.stroke();
  ctx.fillStyle = '#e8b25e';
  ctx.beginPath();
  ctx.arc(x, y - 12, 3, 0, Math.PI * 2);
  ctx.fill();
}

const ICONS = { oilFlask: drawFlaskIcon, matches: drawMatchesIcon, brassKey: drawKeyIcon, wick: drawWickIcon };

export function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,18,40,0.88)';
  roundRect(ctx, STRIP_X, STRIP_Y, STRIP_W, STRIP_H, 10);
  ctx.fill();
  ctx.strokeStyle = '#c08a3e';
  ctx.lineWidth = 2;
  roundRect(ctx, STRIP_X, STRIP_Y, STRIP_W, STRIP_H, 10);
  ctx.stroke();
  ctx.fillStyle = '#c08a3e';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', STRIP_X + 14, STRIP_Y + 18);

  for (let i = 0; i < 4; i += 1) {
    const sx = STRIP_X + 12 + i * (SLOT + 8);
    const sy = STRIP_Y + 24;
    const id = state.inventory[i];
    const selected = id && state.selectedItem === id;
    ctx.fillStyle = selected ? 'rgba(232,178,94,0.35)' : 'rgba(243,230,200,0.08)';
    roundRect(ctx, sx, sy, SLOT, 62, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe9a8' : 'rgba(192,138,62,0.7)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, SLOT, 62, 8);
    ctx.stroke();
    if (id) {
      const draw = ICONS[id];
      if (draw) draw(ctx, sx + SLOT / 2, sy + 26);
      ctx.fillStyle = selected ? '#ffe9a8' : '#f3e6c8';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, sx + SLOT / 2, sy + 56);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = 'rgba(243,230,200,0.25)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty —', sx + SLOT / 2, sy + 36);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}
