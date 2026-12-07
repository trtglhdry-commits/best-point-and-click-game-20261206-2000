// hotspots.js — the three usable hotspots plus the talking cat.
// Each hotspot knows its walk-to point, its verb, and what happens when
// Mira arrives. Hovering one makes it glow and names the verb at the cursor.

import { liftRug, openChest, useLantern, talkToCat } from './state.js';

export const HOTSPOTS = [
  {
    id: 'rug',
    name: 'Worn Rug',
    x: 640, y: 520, rx: 200, ry: 44,
    walkX: 640,
    verb: (state) => (state.flags.rugLifted ? 'Look at Rug' : 'Lift Rug'),
    act: liftRug,
  },
  {
    id: 'chest',
    name: 'Sea-Chest',
    x: 880, y: 440, rx: 110, ry: 90,
    walkX: 800,
    verb: (state) => (state.flags.chestOpen ? 'Look in Chest' : 'Unlock Chest'),
    act: openChest,
  },
  {
    id: 'lantern',
    name: 'Brass Lantern',
    x: 430, y: 392, rx: 60, ry: 80,
    walkX: 500,
    verb: (state) => {
      if (state.flags.lanternLit) return 'Admire Lantern';
      if (state.flags.wickFitted) return 'Light Lantern';
      return 'Fit the Wick';
    },
    act: useLantern,
  },
  {
    id: 'cat',
    name: 'Biscuit the Cat',
    x: 1000, y: 490, rx: 70, ry: 60,
    walkX: 920,
    verb: () => 'Talk to Biscuit',
    act: talkToCat,
  },
];

export function hotspotAt(px, py) {
  for (const h of HOTSPOTS) {
    const dx = (px - h.x) / h.rx;
    const dy = (py - h.y) / h.ry;
    if (dx * dx + dy * dy <= 1) return h;
  }
  return null;
}

export function drawHotspotHints(ctx, state, step) {
  for (const h of HOTSPOTS) {
    const hovered = state.hover === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(step * 0.08 + h.x);
    ctx.save();
    ctx.strokeStyle = hovered
      ? `rgba(255,220,120,${0.85 + pulse * 0.15})`
      : `rgba(255,220,120,${0.3 + pulse * 0.25})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(h.x, h.y, h.rx * 0.92, h.ry * 0.92, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // sparkle marker above the hotspot
    const sy = h.y - h.ry - 14 + Math.sin(step * 0.1 + h.x) * 3;
    ctx.fillStyle = `rgba(255,230,150,${0.5 + pulse * 0.5})`;
    ctx.beginPath();
    ctx.moveTo(h.x, sy - 7);
    ctx.lineTo(h.x + 2.5, sy - 2.5);
    ctx.lineTo(h.x + 7, sy);
    ctx.lineTo(h.x + 2.5, sy + 2.5);
    ctx.lineTo(h.x, sy + 7);
    ctx.lineTo(h.x - 2.5, sy + 2.5);
    ctx.lineTo(h.x - 7, sy);
    ctx.lineTo(h.x - 2.5, sy - 2.5);
    ctx.closePath();
    ctx.fill();
    // name tag
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(h.name).width + 16;
    ctx.fillStyle = hovered ? 'rgba(44,30,78,0.92)' : 'rgba(44,30,78,0.65)';
    ctx.beginPath();
    ctx.roundRect(h.x - w / 2, h.y + h.ry + 4, w, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#f3e6c8';
    ctx.textAlign = 'center';
    ctx.fillText(h.name, h.x, h.y + h.ry + 19);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// The floating verb label that follows the cursor: the cursor says what
// answers back before the player clicks.
export function drawCursorVerb(ctx, state) {
  if (!state.hover || !state.mouse.inside) return;
  const h = HOTSPOTS.find((spot) => spot.id === state.hover);
  if (!h) return;
  const label = h.verb(state);
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(Math.max(state.mouse.x + 16, 8), 1280 - w - 8);
  const y = Math.min(Math.max(state.mouse.y - 34, 8), 700);
  ctx.fillStyle = 'rgba(44,30,78,0.95)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#e8b25e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 9, y + 18);
  ctx.restore();
}
