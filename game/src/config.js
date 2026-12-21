// THE UNDELIVERED ROOM — one night sorting office, three chained locks.
// Every number the puzzles need lives here so the chain can be audited.
export const W = 1280;
export const H = 760;

export const PAL = {
  ink: '#101820',
  wall: '#1d3a3a',
  wallHi: '#2a5250',
  wains: '#14302e',
  floor: '#4a3220',
  floorHi: '#6b4a2c',
  cream: '#f2e3c2',
  paper: '#e8d9b0',
  amber: '#ffb84d',
  amberHi: '#ffd98a',
  red: '#c94f3d',
  teal: '#3fa7a0',
  violet: '#9a6bff',
  brass: '#d9a441',
  brassHi: '#f4cd72',
  green: '#58c472',
  steel: '#5a6b74',
  steelHi: '#93a7b1',
};

// The three parcels on the shelf. Their seals are the dial symbols;
// weighing them (heaviest first) spells the dial order.
export const PARCELS = [
  { id: 'sun', seal: 'SUN', kg: 9, color: '#c94f3d', label: 'SUN parcel' },
  { id: 'moon', seal: 'MOON', kg: 7, color: '#3f6ea7', label: 'MOON parcel' },
  { id: 'star', seal: 'STAR', kg: 3, color: '#3fa76a', label: 'STAR parcel' },
];
export const DIAL_SYMBOLS = ['SUN', 'MOON', 'STAR', 'WAVE'];
export const DIAL_ANSWER = ['SUN', 'MOON', 'STAR']; // 9 kg, then 7, then 3

// Poster in plain sight: two route numbers. Violet light joins them.
export const SAFE_CODE = '1942';
// The letter inside the safe: nothing was delivered on 29 February.
export const DOOR_CODE = '2902';

export const ITEMS = {
  smallKey: { name: 'SMALL KEY', glyph: 'key', blurb: 'Fits something small and wooden.' },
  lamp: { name: 'VIOLET LAMP', glyph: 'lamp', blurb: 'Shows ink that daylight hides.' },
  tag: { name: 'PARCEL TAG', glyph: 'tag', blurb: '"Heaviest speaks first."' },
  doorKey: { name: 'DOOR KEY', glyph: 'bigkey', blurb: 'Heavy brass. The last lock.' },
  letter: { name: 'LAST LETTER', glyph: 'letter', blurb: 'Read it. The door remembers.' },
};

// Six numbered systems; the chips under the room light as each one works.
export const SYSTEMS = [
  '1 SEARCH',
  '2 VIOLET INK',
  '3 PARCEL SCALE',
  '4 SAFE KEYPAD',
  '5 SEAL DIALS',
  '6 TRIPLE DOOR',
];

export const HINTS = [
  'The coat by the window still has pockets.',
  'A small key wants a small wooden lock. Try the desk drawer.',
  'Select the VIOLET LAMP, then look at the big route poster.',
  'Click each parcel to weigh it. Heaviest speaks first.',
  'The poster routes join: NORTH then SOUTH. Four digits, safe keypad.',
  'Set the door dials to the parcel seals, heaviest to lightest.',
  'Read the LAST LETTER. The door keypad wants that date, day then month.',
  'Select the DOOR KEY and turn it in the last lock.',
];
