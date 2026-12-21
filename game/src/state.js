// Game state: one room, one chain. Progress is a ladder of named flags,
// so hints, objective chips and the escape grade all read the same truth.
import { HINTS } from './config.js';

export function freshState(now = 0) {
  return {
    startedAt: now,
    elapsed: 0,
    clicks: 0,
    hintsUsed: 0,
    lastProgressAt: now,
    inventory: [],
    selected: null,
    panel: null, // 'safe' | 'dial' | 'doorpad' | 'letter' | null
    keypadEntry: '',
    dials: ['STAR', 'WAVE', 'MOON'],
    weighed: {},
    scaleParcel: null,
    flags: {
      coatSearched: false,
      drawerOpen: false,
      inkRevealed: false,
      allWeighed: false,
      safeOpen: false,
      letterRead: false,
      dialOpen: false,
      doorpadOpen: false,
      escaped: false,
    },
    message: 'Midnight. The sorting office door has locked itself — three locks deep.',
    messageAt: now,
    shake: 0,
    flash: 0,
    catBlink: 0,
    rainSeed: 7,
  };
}

export function say(s, text, now) {
  s.message = text;
  s.messageAt = now;
}

export function progress(s, now) {
  s.lastProgressAt = now;
}

export function has(s, item) {
  return s.inventory.includes(item);
}

export function give(s, item) {
  if (!has(s, item)) s.inventory.push(item);
}

// How far up the chain the player is; drives hints and the objective line.
export function stage(s) {
  const f = s.flags;
  if (f.escaped) return 8;
  if (f.dialOpen && f.doorpadOpen) return 7;
  if (f.letterRead) return 6;
  if (f.safeOpen) return 5;
  if (f.allWeighed) return 4;
  if (f.inkRevealed) return 3;
  if (f.drawerOpen) return 2;
  if (f.coatSearched) return 1;
  return 0;
}

export function objective(s) {
  const lines = [
    'OBJECTIVE: search the room. Something here opens something else.',
    'OBJECTIVE: a small key, a small lock. The desk is waiting.',
    'OBJECTIVE: violet light shows hidden ink. What hangs in plain sight?',
    'OBJECTIVE: weigh all three parcels. Heaviest speaks first.',
    'OBJECTIVE: the poster gave four digits. The safe has a keypad.',
    'OBJECTIVE: read what the safe kept. Then face the door.',
    'OBJECTIVE: seal dials by weight, door keypad by the letter\'s date.',
    'OBJECTIVE: two locks open. Turn the DOOR KEY in the last one.',
    'ESCAPED — the night post goes out after all.',
  ];
  return lines[stage(s)];
}

// A hint only once the room has stalled: 30 quiet seconds unlock one.
export function hintReady(s, now) {
  return now - s.lastProgressAt >= 30;
}

export function takeHint(s, now) {
  if (!hintReady(s, now)) {
    const wait = Math.ceil(30 - (now - s.lastProgressAt));
    say(s, `The room is still talking. A hint unlocks after ${wait}s of no progress.`, now);
    return false;
  }
  s.hintsUsed += 1;
  s.lastProgressAt = now;
  say(s, 'HINT: ' + HINTS[Math.min(stage(s), HINTS.length - 1)], now);
  return true;
}

export function grade(s) {
  const score = Math.max(0, 1000 - Math.floor(s.elapsed) - s.hintsUsed * 90 - s.clicks);
  const letter = score >= 820 ? 'S' : score >= 680 ? 'A' : score >= 500 ? 'B' : 'C';
  return { score, letter };
}

export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const r = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}
