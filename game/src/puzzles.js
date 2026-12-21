// The chain itself: coat -> drawer -> violet ink -> parcel weights ->
// safe keypad -> seal dials + letter date -> brass door key.
// Each action answers at once and names what changed.
import { PARCELS, DIAL_SYMBOLS, DIAL_ANSWER, SAFE_CODE, DOOR_CODE } from './config.js';
import { say, progress, has, give } from './state.js';
import { sfx } from './audio.js';

// Clickable regions in room coordinates; render draws exactly these places.
export const HOTSPOTS = [
  { id: 'window', x: 52, y: 118, w: 168, h: 196, label: 'rain window' },
  { id: 'coat', x: 238, y: 128, w: 86, h: 250, label: 'coat stand' },
  { id: 'poster', x: 408, y: 104, w: 286, h: 224, label: 'route poster' },
  { id: 'pigeon', x: 716, y: 104, w: 218, h: 170, label: 'pigeonholes' },
  { id: 'desk', x: 84, y: 398, w: 330, h: 176, label: 'sorting desk' },
  { id: 'safe', x: 452, y: 392, w: 196, h: 182, label: 'iron safe' },
  { id: 'scale', x: 692, y: 392, w: 252, h: 182, label: 'parcel scale' },
  { id: 'door', x: 976, y: 96, w: 240, h: 478, label: 'triple-lock door' },
  { id: 'cat', x: 520, y: 586, w: 130, h: 52, label: 'office cat' },
];

export function parcelAt(x, y) {
  // Three parcels sit on the scale table shelf, left to right.
  for (let i = 0; i < PARCELS.length; i++) {
    const px = 706 + i * 80;
    if (x >= px && x <= px + 68 && y >= 330 && y <= 392) return PARCELS[i];
  }
  return null;
}

function deny(s, now, text) {
  s.shake = 1;
  say(s, text, now);
  sfx.denied();
}

export function useHotspot(s, id, now) {
  const f = s.flags;
  if (f.escaped) return;
  if (id === 'window') {
    say(s, 'Rain, a flooded lane, no help coming. The way out is the door.', now);
    sfx.click();
  } else if (id === 'cat') {
    say(s, 'Miso the office cat opens one eye. She has seen this lock before.', now);
    sfx.click();
  } else if (id === 'pigeon') {
    say(s, 'Forty pigeonholes, all empty except dust and one bent paperclip.', now);
    sfx.click();
  } else if (id === 'coat') {
    if (!f.coatSearched) {
      f.coatSearched = true;
      give(s, 'smallKey');
      say(s, 'In the coat pocket: a SMALL KEY, still warm from somebody\'s hand.', now);
      progress(s, now);
      sfx.pickup();
    } else {
      say(s, 'The coat pockets are empty now. It smells of rain and ink.', now);
      sfx.click();
    }
  } else if (id === 'desk') {
    if (!f.drawerOpen) {
      if (has(s, 'smallKey') && s.selected === 'smallKey') {
        f.drawerOpen = true;
        give(s, 'lamp');
        give(s, 'tag');
        say(s, 'Drawer open: a VIOLET LAMP and a PARCEL TAG — "Heaviest speaks first."', now);
        progress(s, now);
        sfx.drawer();
      } else if (has(s, 'smallKey')) {
        deny(s, now, 'The drawer is locked. Select the SMALL KEY below, then click the desk.');
      } else {
        deny(s, now, 'The desk drawer is locked. A small key must live somewhere.');
      }
    } else {
      say(s, 'Stamps, string, a ruler, and a sandwich from a braver decade.', now);
      sfx.click();
    }
  } else if (id === 'poster') {
    if (!has(s, 'lamp')) {
      say(s, 'A route poster: NORTH 19, SOUTH 42. Something about it feels unfinished.', now);
      sfx.click();
    } else if (s.selected !== 'lamp') {
      deny(s, now, 'Daylight shows routes. Select the VIOLET LAMP, then click the poster.');
    } else if (!f.inkRevealed) {
      f.inkRevealed = true;
      say(s, 'Violet light: hidden ink joins the routes — "SAFE 19 · 42. Heaviest first."', now);
      progress(s, now);
      sfx.lamp();
    } else {
      say(s, 'Hidden ink, plain as day under violet: SAFE 19 · 42.', now);
      sfx.lamp();
    }
  } else if (id === 'safe') {
    if (f.safeOpen) {
      say(s, 'The safe stands open. It kept a key and a letter, nothing else.', now);
      sfx.click();
    } else {
      s.panel = 'safe';
      s.keypadEntry = '';
      say(s, 'An iron safe with a four-digit keypad. The poster knew something.', now);
      sfx.click();
    }
  } else if (id === 'scale') {
    say(s, 'A brass parcel scale. Click a parcel on the shelf to weigh it.', now);
    sfx.click();
  } else if (id === 'door') {
    if (f.dialOpen && f.doorpadOpen) {
      if (has(s, 'doorKey') && s.selected === 'doorKey') {
        f.escaped = true;
        s.flash = 1;
        say(s, 'The brass key turns like it remembers you. Dawn, wet pavement, freedom.', now);
        progress(s, now);
        sfx.escape();
      } else {
        deny(s, now, 'Two locks open. Select the DOOR KEY, then click the door.');
      }
    } else if (!f.dialOpen) {
      s.panel = 'dial';
      say(s, 'Lock one: three seal dials — SUN, MOON, STAR, WAVE. In what order?', now);
      sfx.click();
    } else {
      s.panel = 'doorpad';
      s.keypadEntry = '';
      say(s, 'Lock two: a date keypad, day then month. The letter named the day.', now);
      sfx.click();
    }
  }
}

export function weighParcel(s, parcel, now) {
  s.scaleParcel = parcel.id;
  const first = !s.weighed[parcel.id];
  s.weighed[parcel.id] = parcel.kg;
  sfx.scale();
  if (PARCELS.every((p) => s.weighed[p.id]) && !s.flags.allWeighed) {
    s.flags.allWeighed = true;
    say(s, `All weighed: SUN 9kg, MOON 7kg, STAR 3kg. Heaviest first: SUN, MOON, STAR.`, now);
    progress(s, now);
  } else if (first) {
    say(s, `The ${parcel.label} weighs ${parcel.kg} kg. The needle settles, certain.`, now);
    progress(s, now);
  } else {
    say(s, `Still ${parcel.kg} kg. Parcels do not lie twice.`, now);
  }
}

export function pressKeypad(s, digit, now) {
  if (!s.panel || (s.panel !== 'safe' && s.panel !== 'doorpad')) return;
  if (digit === 'C') {
    s.keypadEntry = '';
    sfx.click();
    return;
  }
  if (s.keypadEntry.length >= 4) return;
  s.keypadEntry += digit;
  sfx.key();
  if (s.keypadEntry.length < 4) return;
  const want = s.panel === 'safe' ? SAFE_CODE : DOOR_CODE;
  if (s.keypadEntry === want) {
    if (s.panel === 'safe') {
      s.flags.safeOpen = true;
      give(s, 'doorKey');
      give(s, 'letter');
      say(s, 'SAFE OPEN: a heavy DOOR KEY and the LAST LETTER. Click the letter to read it.', now);
    } else {
      s.flags.doorpadOpen = true;
      say(s, 'Lock two clicks open: 29 · 02, the day nothing was delivered.', now);
    }
    s.panel = null;
    s.keypadEntry = '';
    s.flash = 1;
    progress(s, now);
    sfx.unlock();
  } else {
    deny(s, now, s.panel === 'safe'
      ? 'The safe buzzes: wrong four digits. The poster routes, joined in order.'
      : 'The door buzzes: wrong date. Day first, then month — read the letter.');
    s.keypadEntry = '';
  }
}

export function turnDial(s, index, now) {
  const cur = DIAL_SYMBOLS.indexOf(s.dials[index]);
  s.dials[index] = DIAL_SYMBOLS[(cur + 1) % DIAL_SYMBOLS.length];
  sfx.dial();
  if (s.dials.join() === DIAL_ANSWER.join()) {
    s.flags.dialOpen = true;
    s.panel = null;
    s.flash = 1;
    say(s, 'SUN · MOON · STAR — heaviest to lightest. Lock one rolls open.', now);
    progress(s, now);
    sfx.unlock();
  } else {
    say(s, `Dials read ${s.dials.join(' · ')}. The scale already told the order.`, now);
  }
}

export function readLetter(s, now) {
  s.panel = 'letter';
  if (!s.flags.letterRead) {
    s.flags.letterRead = true;
    progress(s, now);
  }
  say(s, 'The LAST LETTER, never delivered. Read it slowly.', now);
  sfx.click();
}
