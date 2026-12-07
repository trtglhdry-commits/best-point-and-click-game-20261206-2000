// scene.js — paints the attic: one pre-rendered backdrop canvas plus the
// living layers (lantern glow, dust motes, fireflies) drawn every frame.
// The backdrop is painted once from code, no image files, no network.

import { mulberry32 } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 560;
export const WALK_Y = 470;

const MOTES = 42;
const FIREFLIES = 26;

export function buildMotes(seed) {
  const rand = mulberry32(seed);
  const motes = [];
  for (let i = 0; i < MOTES; i += 1) {
    motes.push({
      x: 40 + rand() * 1200,
      y: 90 + rand() * 420,
      r: 0.8 + rand() * 1.8,
      speed: 0.12 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
    });
  }
  const flies = [];
  for (let i = 0; i < FIREFLIES; i += 1) {
    flies.push({
      x: 300 + rand() * 680,
      y: 180 + rand() * 300,
      r: 1.6 + rand() * 1.6,
      speed: 0.3 + rand() * 0.5,
      phase: rand() * Math.PI * 2,
    });
  }
  return { motes, flies };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankFloor(ctx) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
  for (let i = 0; i < 7; i += 1) {
    const y = FLOOR_Y + 8 + i * 22;
    ctx.fillStyle = i % 2 === 0 ? '#6b4527' : '#54371f';
    ctx.fillRect(0, y, VIEW_W, 20);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y + 19, VIEW_W, 2);
    for (let x = (i * 173) % 320; x < VIEW_W; x += 320) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x, y, 2, 20);
    }
  }
  ctx.fillStyle = 'rgba(255,220,150,0.06)';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, 6);
}

function roundWindow(ctx) {
  const cx = 1060;
  const cy = 190;
  const r = 105;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2c1e4e');
  sky.addColorStop(0.55, '#7a3b63');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(cx - 42, cy - 48, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,234,208,0.35)';
  ctx.beginPath();
  ctx.arc(cx - 42, cy - 48, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  const stars = [[-70, -70], [-20, -80], [30, -70], [60, -30], [-80, -10], [10, -40], [75, 10], [-45, 20]];
  for (const [sx, sy] of stars) {
    ctx.fillRect(cx + sx, cy + sy, 3, 3);
  }
  ctx.fillStyle = '#241533';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + 62);
  ctx.lineTo(cx - 70, cy + 20);
  ctx.lineTo(cx - 40, cy + 62);
  ctx.lineTo(cx - 10, cy + 34);
  ctx.lineTo(cx + 30, cy + 62);
  ctx.lineTo(cx + 70, cy + 26);
  ctx.lineTo(cx + r, cy + 62);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

function bookshelf(ctx) {
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(36, 150, 190, 330);
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(36, 150, 190, 12);
  const rows = [186, 268, 350, 432];
  const colors = ['#a34a3a', '#3f6b4f', '#c08a3e', '#5a6b9e', '#8a4a6b', '#4a7a8a'];
  const rand = mulberry32(77);
  for (const y of rows) {
    ctx.fillStyle = '#3a2417';
    ctx.fillRect(44, y + 52, 174, 8);
    let x = 46;
    while (x < 206) {
      const w = 14 + rand() * 12;
      const h = 40 + rand() * 14;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.fillRect(x, y + 54 - h, w, h);
      ctx.fillStyle = 'rgba(255,240,200,0.5)';
      ctx.fillRect(x + 3, y + 54 - h + 6, w - 6, 3);
      x += w + 3;
    }
  }
  ctx.fillStyle = '#c08a3e';
  ctx.beginPath();
  ctx.arc(150, 200, 12, 0, Math.PI * 2);
  ctx.fill();
}

function framedPicture(ctx) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(300, 130, 130, 100);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(310, 140, 110, 80);
  const g = ctx.createLinearGradient(310, 140, 420, 220);
  g.addColorStop(0, '#e8b25e');
  g.addColorStop(1, '#3f6b4f');
  ctx.fillStyle = g;
  ctx.fillRect(314, 144, 102, 72);
  ctx.fillStyle = '#2c1e4e';
  ctx.beginPath();
  ctx.moveTo(314, 216);
  ctx.lineTo(360, 160);
  ctx.lineTo(416, 216);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(392, 158, 9, 0, Math.PI * 2);
  ctx.fill();
}

function rug(ctx, lifted) {
  ctx.save();
  ctx.translate(640, 520);
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 210, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b25e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 190, 38, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#c08a3e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 150, 28, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8b25e';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 120, Math.sin(a) * 22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (lifted) {
    // one corner folded back, and the dark hollow where the key lay
    ctx.fillStyle = '#2c1e4e';
    ctx.beginPath();
    ctx.ellipse(-120, 4, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a34a3a';
    ctx.beginPath();
    ctx.moveTo(-190, -6);
    ctx.quadraticCurveTo(-150, -52, -96, -22);
    ctx.lineTo(-120, 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8b25e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-190, -6);
    ctx.quadraticCurveTo(-150, -52, -96, -22);
    ctx.stroke();
  }
  ctx.restore();
}

function seaChest(ctx, open) {
  ctx.save();
  ctx.translate(880, 470);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 52, 110, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(-100, -40, 200, 90);
  if (!open) {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(-100, -40);
    ctx.quadraticCurveTo(0, -95, 100, -40);
    ctx.lineTo(100, -40);
    ctx.closePath();
    ctx.fill();
  } else {
    // lid swung back and up, warm glow from inside
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(-100, -40);
    ctx.quadraticCurveTo(-112, -112, -58, -120);
    ctx.lineTo(58, -120);
    ctx.quadraticCurveTo(112, -112, 100, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,210,120,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, -38, 70, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.ellipse(0, -44, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2c1e4e';
  ctx.fillRect(-100, -8, 200, 10);
  ctx.fillStyle = '#c08a3e';
  ctx.fillRect(-14, -30, 28, 34);
  ctx.fillStyle = '#7a5a1e';
  ctx.beginPath();
  ctx.arc(0, -12, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lanternTable(ctx) {
  ctx.save();
  ctx.translate(430, 470);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 52, 90, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(-70, -8, 140, 16);
  ctx.fillRect(-58, 8, 12, 44);
  ctx.fillRect(46, 8, 12, 44);
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(-70, 8, 140, 6);
  ctx.restore();
}

function beamsAndCobweb(ctx) {
  ctx.fillStyle = '#3a2417';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(260, 0);
  ctx.lineTo(0, 120);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(VIEW_W, 0);
  ctx.lineTo(VIEW_W - 260, 0);
  ctx.lineTo(VIEW_W, 120);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,230,200,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 10 + i * 14);
    ctx.lineTo(90 - i * 12, 100);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 20 + i * 16, 0, Math.PI / 2.4);
    ctx.stroke();
  }
}

function stringLights(ctx) {
  ctx.strokeStyle = '#2c1e4e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 60);
  ctx.quadraticCurveTo(640, 150, 1040, 60);
  ctx.stroke();
  const bulbs = ['#e8b25e', '#a34a3a', '#3f6b4f', '#5a6b9e'];
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const x = 240 + t * 800;
    const y = 60 + Math.sin(t * Math.PI) * 62;
    ctx.fillStyle = bulbs[i % bulbs.length];
    ctx.beginPath();
    ctx.arc(x, y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,0.35)';
    ctx.beginPath();
    ctx.arc(x, y + 8, 11, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Paint the whole attic once; the caller keeps the returned canvas.
export function paintBackdrop(state) {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  const ctx = canvas.getContext('2d');

  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#3a2a4e');
  wall.addColorStop(0.6, '#5a3a52');
  wall.addColorStop(1, '#7a4a3a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, FLOOR_Y - 14, VIEW_W, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, FLOOR_Y - 4, VIEW_W, 4);

  plankFloor(ctx);
  roundWindow(ctx);
  bookshelf(ctx);
  framedPicture(ctx);
  beamsAndCobweb(ctx);
  stringLights(ctx);
  rug(ctx, state.flags.rugLifted);
  seaChest(ctx, state.flags.chestOpen);
  lanternTable(ctx);

  ctx.fillStyle = '#8a6b4a';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The Lantern Keeper\'s Attic', 500, 52);
  return canvas;
}

// The brass lantern, drawn live so its flame can flicker and its glow breathe.
export function drawLantern(ctx, state, step) {
  const x = 430;
  const y = 392;
  const lit = state.flags.lanternLit;
  const flicker = lit ? Math.sin(step * 0.35) * 0.12 + Math.sin(step * 0.11) * 0.08 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 10, x, y, 300 + flicker * 60);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(0.5, 'rgba(255,150,50,0.18)');
    glow.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 320, y - 320, 640, 640);
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2c1e4e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(0, -72, 14, -66);
  ctx.stroke();
  ctx.fillStyle = '#c08a3e';
  ctx.beginPath();
  ctx.moveTo(-16, -46);
  ctx.lineTo(16, -46);
  ctx.lineTo(10, -56);
  ctx.lineTo(-10, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? `rgba(255,${190 + Math.round(flicker * 40)},90,0.95)` : 'rgba(120,130,150,0.55)';
  ctx.beginPath();
  ctx.moveTo(-20, -46);
  ctx.lineTo(20, -46);
  ctx.lineTo(14, 6);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a5a1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -46);
  ctx.lineTo(20, -46);
  ctx.lineTo(14, 6);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, -20);
  ctx.lineTo(20, -20);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.ellipse(0, -18 + flicker * 4, 6, 14 + flicker * 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6b2a';
  ctx.fillRect(-22, 6, 44, 8);
  ctx.fillRect(-12, 14, 24, 6);
  ctx.restore();
}

export function drawMotes(ctx, motes, step, lit) {
  ctx.save();
  for (const m of motes) {
    const drift = Math.sin(step * 0.01 * m.speed + m.phase) * 14;
    const alpha = lit ? 0.55 : 0.28;
    ctx.fillStyle = `rgba(255,230,170,${alpha})`;
    ctx.beginPath();
    ctx.arc(m.x + drift, m.y + Math.sin(step * 0.008 + m.phase) * 8, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFireflies(ctx, flies, step, lit) {
  if (!lit) return;
  ctx.save();
  for (const f of flies) {
    const x = f.x + Math.sin(step * 0.02 * f.speed + f.phase) * 40;
    const y = f.y + Math.cos(step * 0.015 * f.speed + f.phase) * 26;
    const glow = 0.5 + 0.5 * Math.sin(step * 0.09 + f.phase * 3);
    ctx.fillStyle = `rgba(255,220,110,${0.35 + glow * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, f.r + glow, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export { roundRect };
