// characters.js — draws Mira the lantern-keeper and Biscuit the cat.
// Both read only by silhouette: Mira's teal cloak and amber scarf, Biscuit's
// curled ginger shape. Walk bob and ear flicks come from the fixed step.

import { WALK_Y } from './scene.js';

export function drawMira(ctx, mira, step) {
  const x = mira.x;
  const y = WALK_Y;
  const bob = mira.walking ? Math.abs(Math.sin(step * 0.35)) * 3 : 0;
  const legSwing = mira.walking ? Math.sin(step * 0.35) * 7 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(mira.facing, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -42);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(5, -42);
  ctx.lineTo(5 - legSwing, 0);
  ctx.stroke();

  // teal cloak
  ctx.fillStyle = '#2f6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.quadraticCurveTo(-24, -40, -18, -38);
  ctx.lineTo(18, -38);
  ctx.quadraticCurveTo(24, -40, 16, -88);
  ctx.quadraticCurveTo(0, -96, -16, -88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f8a8a';
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.quadraticCurveTo(0, -96, 16, -88);
  ctx.lineTo(12, -70);
  ctx.lineTo(-12, -70);
  ctx.closePath();
  ctx.fill();

  // amber scarf
  ctx.fillStyle = '#e8a33e';
  ctx.fillRect(-13, -84, 26, 9);
  ctx.fillRect(8, -78, 8, 22);
  ctx.fillRect(14, -72, 6, 14);

  // head, hair bun, face
  ctx.fillStyle = '#f3c9a0';
  ctx.beginPath();
  ctx.arc(2, -104, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1c';
  ctx.beginPath();
  ctx.arc(0, -108, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-6, -120, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1e4e';
  ctx.beginPath();
  ctx.arc(7, -105, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // satchel strap and brass clasp
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -82);
  ctx.lineTo(12, -52);
  ctx.stroke();
  ctx.fillStyle = '#c08a3e';
  ctx.beginPath();
  ctx.arc(12, -52, 4, 0, Math.PI * 2);
  ctx.fill();

  // arm reaching toward the facing side
  ctx.strokeStyle = '#2f6b6b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -76);
  ctx.lineTo(20, -58 + (mira.walking ? legSwing * 0.4 : 0));
  ctx.stroke();
  ctx.restore();
}

export function drawCat(ctx, state, step) {
  const asleep = !state.flags.lanternLit;
  const x = 1000;
  const y = 512;
  ctx.save();
  ctx.translate(x, y);
  // cushion
  ctx.fillStyle = '#5a6b9e';
  ctx.beginPath();
  ctx.ellipse(0, 8, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a8a';
  ctx.beginPath();
  ctx.ellipse(0, 5, 54, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d88a3e';
  ctx.strokeStyle = '#b06a28';
  ctx.lineWidth = 2;
  if (asleep) {
    // curled sleeping ring
    ctx.beginPath();
    ctx.ellipse(0, -4, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10, -6, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // head tucked on paws
    ctx.beginPath();
    ctx.arc(-26, -14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // ears, one flicking on a slow step cycle
    const flick = Math.sin(step * 0.06) > 0.92 ? 4 : 0;
    ctx.beginPath();
    ctx.moveTo(-36, -24);
    ctx.lineTo(-32, -36 - flick);
    ctx.lineTo(-26, -25);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, -26);
    ctx.lineTo(-16, -36);
    ctx.lineTo(-12, -25);
    ctx.closePath();
    ctx.fill();
    // tail wrapped around
    ctx.beginPath();
    ctx.arc(28, 2, 16, -Math.PI * 0.4, Math.PI * 0.7);
    ctx.stroke();
    // slow breathing
    const breath = Math.sin(step * 0.05) * 1.5;
    ctx.fillStyle = 'rgba(255,240,200,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -4 + breath, 40, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // "Z" drifting up
    ctx.fillStyle = '#f3e6c8';
    ctx.font = 'bold 16px Georgia, serif';
    const zY = -44 - ((step * 0.35) % 24);
    ctx.globalAlpha = 0.9 - ((step * 0.35) % 24) / 30;
    ctx.fillText('z', 18, zY);
    ctx.globalAlpha = 1;
  } else {
    // sitting up, awake, tail curled, eyes open
    ctx.beginPath();
    ctx.ellipse(0, -14, 26, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -44, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-13, -54);
    ctx.lineTo(-10, -68);
    ctx.lineTo(-4, -56);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -56);
    ctx.lineTo(10, -68);
    ctx.lineTo(13, -54);
    ctx.closePath();
    ctx.fill();
    // amber eyes
    ctx.fillStyle = '#2c1e4e';
    ctx.beginPath();
    ctx.arc(-6, -46, 2.2, 0, Math.PI * 2);
    ctx.arc(6, -46, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // pink nose + whiskers
    ctx.fillStyle = '#d88a8a';
    ctx.beginPath();
    ctx.arc(0, -40, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(243,230,200,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-12, -42);
    ctx.lineTo(-26, -44);
    ctx.moveTo(-12, -38);
    ctx.lineTo(-26, -36);
    ctx.moveTo(12, -42);
    ctx.lineTo(26, -44);
    ctx.moveTo(12, -38);
    ctx.lineTo(26, -36);
    ctx.stroke();
    // tail curl, swaying gently
    const sway = Math.sin(step * 0.08) * 4;
    ctx.strokeStyle = '#b06a28';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(24, 2);
    ctx.quadraticCurveTo(48 + sway, -6, 40 + sway, -26);
    ctx.stroke();
  }
  ctx.restore();
}
