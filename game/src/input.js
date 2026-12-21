// Mouse and keyboard: click hotspots, select inventory, type keypads,
// turn dials with arrows, H for a stalled-room hint, R to restart.
import { HOTSPOTS, parcelAt, useHotspot, weighParcel, pressKeypad, turnDial, readLetter } from './puzzles.js';
import { slotRect, keyRect, dialRect, CLOSE_RECT } from './render-ui.js';
import { say, takeHint } from './state.js';
import { ITEMS } from './config.js';
import { sfx } from './audio.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function handleClick(s, x, y, now, restart) {
  sfx.wake();
  s.clicks += 1;
  if (s.flags.escaped) return;
  if (s.panel) {
    if (inside(x, y, CLOSE_RECT)) {
      s.panel = null;
      sfx.click();
      return;
    }
    if (s.panel === 'safe' || s.panel === 'doorpad') {
      for (let i = 0; i < KEYS.length; i++) {
        if (inside(x, y, keyRect(i))) {
          const k = KEYS[i];
          if (k === '⌫') {
            s.keypadEntry = s.keypadEntry.slice(0, -1);
            sfx.click();
          } else {
            pressKeypad(s, k, now);
          }
          return;
        }
      }
      return;
    }
    if (s.panel === 'dial') {
      for (let i = 0; i < 3; i++) {
        if (inside(x, y, dialRect(i))) {
          turnDial(s, i, now);
          return;
        }
      }
      return;
    }
    if (s.panel === 'letter') {
      s.panel = null;
      sfx.click();
      return;
    }
  }
  // inventory selection
  for (let i = 0; i < s.inventory.length; i++) {
    if (inside(x, y, slotRect(i))) {
      const item = s.inventory[i];
      if (item === 'letter') {
        readLetter(s, now);
        return;
      }
      s.selected = s.selected === item ? null : item;
      say(s, s.selected
        ? `${ITEMS[item].name} selected. ${ITEMS[item].blurb}`
        : `${ITEMS[item].name} put away.`, now);
      sfx.click();
      return;
    }
  }
  const parcel = parcelAt(x, y);
  if (parcel) {
    weighParcel(s, parcel, now);
    return;
  }
  // door first: it overlaps nothing, but its locks are the point
  for (const h of [...HOTSPOTS].reverse()) {
    if (inside(x, y, h)) {
      useHotspot(s, h.id, now);
      return;
    }
  }
  say(s, 'Dust, string, and forty years of other people\'s letters.', now);
  sfx.click();
}

export function handleKey(s, key, now, restart) {
  sfx.wake();
  if (key === 'r' || key === 'R') {
    restart();
    return;
  }
  if (s.flags.escaped) return;
  if (key === 'Escape') {
    s.panel = null;
    return;
  }
  if (key === 'h' || key === 'H') {
    takeHint(s, now);
    return;
  }
  if ((s.panel === 'safe' || s.panel === 'doorpad') && /^[0-9]$/.test(key)) {
    pressKeypad(s, key, now);
    return;
  }
  if (s.panel === 'dial' && ['1', '2', '3'].includes(key)) {
    turnDial(s, Number(key) - 1, now);
    return;
  }
  if (/^[1-9]$/.test(key)) {
    const item = s.inventory[Number(key) - 1];
    if (item === 'letter') {
      readLetter(s, now);
    } else if (item) {
      s.selected = s.selected === item ? null : item;
      say(s, s.selected ? `${ITEMS[item].name} selected. ${ITEMS[item].blurb}` : 'Put away.', now);
      sfx.click();
    }
  }
}
