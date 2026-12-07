// main.js — boots the attic, runs the fixed-timestep loop, and turns
// clicks into walks and walks into actions. Walking and using answer at
// once: click a far hotspot and Mira walks there, then the action fires.

import { createGameState, applyShotPreset, say } from './state.js';
import { VIEW_W, VIEW_H, buildMotes, paintBackdrop, drawLantern, drawMotes, drawFireflies, roundRect } from './scene.js';
import { drawMira, drawCat } from './characters.js';
import { HOTSPOTS, hotspotAt, drawHotspotHints, drawCursorVerb } from './hotspots.js';
import { advanceDialogue, skipDialogue, drawDialogueBar, drawWinRibbon } from './dialogue.js';
import { inventoryHit, drawInventoryStrip } from './inventory.js';
import { ensureAudio, playSound, toggleMute, isMuted } from './audio.js';

const TIMESTEP = 1000 / 60;
const WALK_SPEED = 2.6;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const dpr = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = VIEW_W * dpr;
canvas.height = VIEW_H * dpr;
ctx.scale(dpr, dpr);

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);

let state = createGameState();
if (shot >= 1 && shot <= 4) applyShotPreset(state, shot);

const { motes, flies } = buildMotes(20261206);
let backdrop = paintBackdrop(state);
let backdropKey = backdropSignature(state);

function backdropSignature(s) {
  const f = s.flags;
  return [f.rugLifted, f.chestOpen, f.lanternLit].join(',');
}

// One fixed step: walk, finish arrivals, advance the typewriter, age the flash.
function fixedStep() {
  state.step += 1;
  const mira = state.mira;
  if (mira.targetX !== null) {
    const dx = mira.targetX - mira.x;
    if (Math.abs(dx) <= WALK_SPEED) {
      mira.x = mira.targetX;
      mira.targetX = null;
      mira.walking = false;
      if (mira.pendingAction) {
        const action = mira.pendingAction;
        mira.pendingAction = null;
        const sound = action(state);
        if (sound) playSound(sound);
      }
    } else {
      mira.x += Math.sign(dx) * WALK_SPEED;
      mira.facing = dx > 0 ? 1 : -1;
      mira.walking = true;
    }
  }
  advanceDialogue(state);
  if (state.flash > 0) state.flash -= 1;
  const key = backdropSignature(state);
  if (key !== backdropKey) {
    backdropKey = key;
    backdrop = paintBackdrop(state);
  }
}

function walkTo(x, action) {
  const mira = state.mira;
  mira.targetX = Math.max(120, Math.min(1180, x));
  mira.pendingAction = action || null;
  mira.walking = true;
  playSound('walk');
}

function onClick(px, py) {
  ensureAudio();
  // Only a click on the dialogue bar itself skips the typewriter: a click
  // out in the scene always acts, even while a line is still typing, so a
  // fast player never loses a click to the dialogue.
  if (!state.dialogue.done && px >= 24 && px <= 804 && py >= 596 && py <= 696) {
    skipDialogue(state);
    return;
  }
  // mute button, top-right
  if (px >= 1208 && px <= 1256 && py >= 16 && py <= 48) {
    const nowMuted = toggleMute();
    say(state, 'Mira', nowMuted ? 'Sound off. The attic ticks quietly to itself.' : 'Sound on. Somewhere, a floorboard sighs.');
    return;
  }
  const item = inventoryHit(state, px, py);
  if (item) {
    if (state.selectedItem === item) {
      state.selectedItem = null;
      say(state, 'Mira', 'Put away.');
    } else {
      state.selectedItem = item;
      say(state, 'Mira', item === 'matches'
        ? 'Matches, ready to strike.'
        : item === 'oilFlask'
          ? 'Lamp oil — the lantern drinks this.'
          : item === 'brassKey'
            ? 'The brass key. It feels like it opens something old.'
            : 'A fresh wick, braided tight.');
    }
    playSound('click');
    return;
  }
  const hot = hotspotAt(px, py);
  if (hot) {
    playSound('click');
    walkTo(hot.walkX, hot.act);
    return;
  }
  if (py < 560) {
    walkTo(px, null);
  }
}

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_W / rect.width;
  const scaleY = VIEW_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvasCoords(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.mouse.inside = true;
  const hot = hotspotAt(p.x, p.y);
  state.hover = hot ? hot.id : null;
  canvas.style.cursor = hot ? 'pointer' : 'default';
});

canvas.addEventListener('pointerleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvasCoords(event);
  onClick(p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    ensureAudio();
    const nowMuted = toggleMute();
    say(state, 'Mira', nowMuted ? 'Sound off.' : 'Sound on.');
  } else if (event.key === 'r' || event.key === 'R') {
    state = createGameState();
    backdropKey = backdropSignature(state);
    backdrop = paintBackdrop(state);
    say(state, 'Mira', 'Dusk already. Grandmother\'s lantern is dark, and Biscuit won\'t wake till it burns again.');
  }
});

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(backdrop, 0, 0);
  drawMotes(ctx, motes, state.step, state.flags.lanternLit);
  drawFireflies(ctx, flies, state.step, state.flags.lanternLit);
  drawLantern(ctx, state, state.step);
  drawCat(ctx, state, state.step);
  drawMira(ctx, state.mira, state.step);
  drawHotspotHints(ctx, state, state.step);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawWinRibbon(ctx, state, state.step);
  drawCursorVerb(ctx, state);

  // top-right mute button
  ctx.save();
  ctx.fillStyle = 'rgba(26,18,40,0.85)';
  roundRect(ctx, 1208, 16, 48, 32, 8);
  ctx.fill();
  ctx.strokeStyle = '#c08a3e';
  ctx.lineWidth = 2;
  roundRect(ctx, 1208, 16, 48, 32, 8);
  ctx.stroke();
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(isMuted() ? '✕' : '♪', 1232, 39);
  ctx.textAlign = 'left';
  ctx.restore();

  // lantern-lit flash on the strike
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,220,140,${state.flash / 14 * 0.35})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

let lastTime = performance.now();
let accumulator = 0;

function gameLoop(currentTime) {
  const frameTime = Math.min(currentTime - lastTime, 250);
  lastTime = currentTime;
  accumulator += frameTime;
  while (accumulator >= TIMESTEP) {
    fixedStep();
    accumulator -= TIMESTEP;
  }
  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
