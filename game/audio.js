// audio.js — every sound is synthesized with the Web Audio API: no audio
// files, no network, no licences. The context starts only after the
// player's first click, and M mutes everything.

let audioCtx = null;
let muted = false;
let padNodes = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (padNodes) {
    padNodes.gain.gain.value = muted ? 0 : 0.05;
  }
  return muted;
}

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, dur, type, vol, slideTo) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, lowFreq) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime;
  const len = Math.floor(audioCtx.sampleRate * dur);
  const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  src.start(t);
}

function startWarmPad() {
  if (!audioCtx || padNodes) return;
  const gain = audioCtx.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  gain.connect(audioCtx.destination);
  const freqs = [220, 277.18, 329.63];
  const oscs = freqs.map((f) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = f;
    osc.connect(gain);
    osc.start();
    return osc;
  });
  padNodes = { gain, oscs };
}

export function playSound(name) {
  if (!audioCtx) return;
  switch (name) {
    case 'click':
      tone(660, 0.07, 'sine', 0.12);
      break;
    case 'walk':
      tone(320, 0.05, 'triangle', 0.05);
      break;
    case 'pickup':
      tone(523.25, 0.12, 'sine', 0.15);
      setTimeout(() => tone(783.99, 0.18, 'sine', 0.15), 90);
      break;
    case 'unlock':
      tone(180, 0.16, 'square', 0.1, 90);
      noiseBurst(0.12, 0.12, 500);
      break;
    case 'locked':
      tone(140, 0.12, 'square', 0.1, 110);
      break;
    case 'fit':
      tone(440, 0.1, 'sine', 0.12);
      setTimeout(() => tone(554.37, 0.12, 'sine', 0.12), 80);
      break;
    case 'meow':
      tone(620, 0.28, 'sine', 0.14, 940);
      setTimeout(() => tone(880, 0.2, 'sine', 0.1, 520), 240);
      break;
    case 'purr':
      tone(110, 0.4, 'triangle', 0.08, 90);
      break;
    case 'light':
      noiseBurst(0.5, 0.16, 2400);
      tone(523.25, 0.2, 'sine', 0.14);
      setTimeout(() => tone(659.25, 0.2, 'sine', 0.14), 120);
      setTimeout(() => tone(783.99, 0.3, 'sine', 0.14), 240);
      setTimeout(() => tone(1046.5, 0.5, 'sine', 0.12), 360);
      startWarmPad();
      break;
    case 'look':
      tone(392, 0.08, 'sine', 0.08);
      break;
    default:
      tone(440, 0.08, 'sine', 0.08);
      break;
  }
}
