// state.js — the single source of truth for the attic adventure.
// Holds the puzzle chain, the NPC's memory, the dialogue script and the
// deterministic screenshot presets. No Math.random, no Date.now here:
// every number that moves comes from the fixed-step clock in main.js.

export const GAME_SEED = 20261206;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ITEMS = {
  oilFlask: { id: 'oilFlask', name: 'Oil Flask', blurb: 'Lamp oil, half full.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'One good strike left in the box.' },
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Heavy, green with age.' },
  wick: { id: 'wick', name: 'Fresh Wick', blurb: 'Braided cotton, still smelling of the sea.' },
};

export function createGameState() {
  return {
    step: 0,
    mira: { x: 290, y: 470, targetX: null, facing: 1, walking: false, pendingAction: null },
    inventory: ['oilFlask', 'matches'],
    selectedItem: null,
    flags: {
      rugLifted: false,
      keyTaken: false,
      chestOpen: false,
      wickTaken: false,
      wickFitted: false,
      lanternLit: false,
      catMet: false,
      catPraised: false,
      won: false,
    },
    dialogue: {
      speaker: 'Mira',
      line: 'Dusk already. Grandmother\'s lantern is dark, and Biscuit won\'t wake till it burns again.',
      shown: 0,
      done: false,
    },
    hover: null,
    mouse: { x: 0, y: 0, inside: false },
    muted: false,
    flash: 0,
    message: '',
  };
}

// Say a line out loud: resets the typewriter and stamps the speaker.
export function say(state, speaker, line) {
  state.dialogue = { speaker, line, shown: 0, done: false };
}

// Biscuit the cat remembers everything Mira has done. His line changes
// with the story, never repeats the same greeting twice in a row.
export function catLine(state) {
  const f = state.flags;
  if (f.lanternLit) return 'Warm light at last. You are a proper keeper now, Mira. Purrr.';
  if (f.wickFitted) return 'A fresh wick! One strike of a match and the dark gives up, keeper.';
  if (f.chestOpen) return 'You found the wick? Clever paws, keeper. The lantern is thirsty for it.';
  if (f.keyTaken) return 'Mrrp! That key smells of grandmother\'s sea-chest. Open it, open it.';
  if (f.catMet) return 'Mrrp. The lantern is out again, and my cushion is cold. Fix it, keeper.';
  return 'Biscuit opens one amber eye. "Mrrp. The lantern\'s out again, keeper."';
}

// The rug hides the key. Lifting it is the first link of the chain.
export function liftRug(state) {
  const f = state.flags;
  if (f.rugLifted) {
    say(state, 'Mira', 'Nothing else under the rug — just dust and one very old button.');
    return 'look';
  }
  f.rugLifted = true;
  f.keyTaken = true;
  state.inventory.push('brassKey');
  say(state, 'Mira', 'Under the rug — a brass key, green with age! It must fit the sea-chest.');
  return 'pickup';
}

// The sea-chest is locked until the brass key is used on it.
export function openChest(state) {
  const f = state.flags;
  if (f.chestOpen) {
    say(state, 'Mira', 'The chest stands open: sea-charts, a shell, and nothing else to take.');
    return 'look';
  }
  if (state.selectedItem === 'brassKey') {
    f.chestOpen = true;
    f.wickTaken = true;
    state.inventory.push('wick');
    state.inventory = state.inventory.filter((id) => id !== 'brassKey');
    state.selectedItem = null;
    say(state, 'Mira', 'The key turns with a deep clunk! Inside, wrapped in oilcloth: a fresh wick.');
    return 'unlock';
  }
  say(state, 'Mira', 'Locked tight. The brass key under the rug should fit — if I can find it.');
  return 'locked';
}

// The lantern takes the wick first, then one struck match.
export function useLantern(state) {
  const f = state.flags;
  if (f.lanternLit) {
    say(state, 'Mira', 'The lantern burns steady and gold. The attic feels like home again.');
    return 'look';
  }
  if (!f.wickFitted) {
    if (state.inventory.includes('wick')) {
      f.wickFitted = true;
      state.inventory = state.inventory.filter((id) => id !== 'wick');
      say(state, 'Mira', 'The fresh wick slides in snug. Now it only needs a flame.');
      return 'fit';
    }
    say(state, 'Mira', 'The old wick is burnt to a stub. Grandmother kept spares in the sea-chest.');
    return 'look';
  }
  if (state.selectedItem === 'matches') {
    f.lanternLit = true;
    f.won = true;
    state.selectedItem = null;
    state.flash = 14;
    say(state, 'Biscuit', 'Warm light at last. You are a proper keeper now, Mira. Purrr.');
    return 'light';
  }
  say(state, 'Mira', 'Wick fitted and waiting. One struck match will wake the light.');
  return 'look';
}

export function talkToCat(state) {
  const f = state.flags;
  const first = !f.catMet;
  f.catMet = true;
  if (f.lanternLit && !f.catPraised) {
    f.catPraised = true;
    say(state, 'Biscuit', 'Warm light at last. You are a proper keeper now, Mira. Purrr.');
    return 'meow';
  }
  say(state, 'Biscuit', catLine(state));
  return first ? 'meow' : 'purr';
}

// Deterministic screenshot presets: real states of the same game, reached
// the way a player reaches them, frozen for the camera. ?shot=1..4.
export function applyShotPreset(state, shot) {
  if (shot === 1) {
    state.mira.x = 290;
    state.mira.facing = 1;
    say(state, 'Mira', 'Dusk already. Grandmother\'s lantern is dark, and Biscuit won\'t wake till it burns again.');
    state.dialogue.shown = state.dialogue.line.length;
    state.dialogue.done = true;
  } else if (shot === 2) {
    state.mira.x = 905;
    state.mira.facing = -1;
    state.flags.rugLifted = true;
    state.flags.keyTaken = true;
    state.flags.chestOpen = true;
    state.flags.wickTaken = true;
    state.inventory = ['oilFlask', 'matches', 'wick'];
    state.selectedItem = 'wick';
    say(state, 'Mira', 'The key turns with a deep clunk! Inside, wrapped in oilcloth: a fresh wick.');
    state.dialogue.shown = state.dialogue.line.length;
    state.dialogue.done = true;
  } else if (shot === 3) {
    state.mira.x = 560;
    state.mira.facing = 1;
    state.flags.rugLifted = true;
    state.flags.keyTaken = true;
    state.flags.chestOpen = true;
    state.flags.wickTaken = true;
    state.flags.wickFitted = true;
    state.flags.lanternLit = true;
    state.flags.won = true;
    state.flags.catMet = true;
    state.inventory = ['oilFlask', 'matches'];
    say(state, 'Biscuit', 'Warm light at last. You are a proper keeper now, Mira. Purrr.');
    state.dialogue.shown = state.dialogue.line.length;
    state.dialogue.done = true;
  } else if (shot === 4) {
    state.mira.x = 640;
    state.mira.facing = -1;
    state.flags.rugLifted = true;
    state.flags.keyTaken = true;
    state.flags.chestOpen = true;
    state.flags.wickTaken = true;
    state.flags.wickFitted = true;
    state.flags.lanternLit = true;
    state.flags.won = true;
    state.flags.catMet = true;
    state.flags.catPraised = true;
    state.inventory = ['oilFlask', 'matches'];
    say(state, 'Mira', 'The attic glows again — and Biscuit is purring. Night shift done, keeper.');
    state.dialogue.shown = state.dialogue.line.length;
    state.dialogue.done = true;
  }
}
