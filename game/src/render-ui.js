// HUD, numbered system chips, inventory bar and the three panels
// (safe keypad, seal dials, door date keypad) plus the last letter.
import { W, H, PAL, ITEMS, SYSTEMS } from './config.js';
import { objective, fmtTime, grade, hintReady } from './state.js';
import { rr, box, text, sealGlyph } from './render-room.js';

export const INV_Y = 668;
export const SLOT = 92;

export function slotRect(i) {
  return { x: 300 + i * (SLOT + 10), y: INV_Y, w: SLOT, h: 78 };
}

function itemGlyph(g, glyph, x, y, color) {
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 3.4;
  if (glyph === 'key' || glyph === 'bigkey') {
    const r = glyph === 'bigkey' ? 11 : 8;
    g.beginPath(); g.arc(x - 12, y, r, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(x - 12 + r, y); g.lineTo(x + 22, y);
    g.moveTo(x + 14, y); g.lineTo(x + 14, y + 9);
    g.moveTo(x + 22, y); g.lineTo(x + 22, y + 11);
    g.stroke();
  } else if (glyph === 'lamp') {
    g.beginPath();
    g.moveTo(x - 13, y + 12); g.lineTo(x + 13, y + 12); g.lineTo(x + 6, y - 10); g.lineTo(x - 6, y - 10);
    g.closePath(); g.stroke();
    g.beginPath(); g.arc(x, y + 2, 5, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x, y - 17); g.stroke();
  } else if (glyph === 'tag') {
    g.beginPath();
    g.moveTo(x - 16, y - 10); g.lineTo(x + 8, y - 10); g.lineTo(x + 18, y);
    g.lineTo(x + 8, y + 12); g.lineTo(x - 16, y + 12);
    g.closePath(); g.stroke();
    g.beginPath(); g.arc(x - 9, y, 3.4, 0, Math.PI * 2); g.fill();
  } else if (glyph === 'letter') {
    rr(g, x - 20, y - 12, 40, 25, 3);
    g.stroke();
    g.beginPath();
    g.moveTo(x - 20, y - 12); g.lineTo(x, y + 3); g.lineTo(x + 20, y - 12);
    g.stroke();
    g.fillStyle = PAL.red;
    g.beginPath(); g.arc(x + 13, y + 6, 5, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function systemLit(s, i) {
  const f = s.flags;
  return [
    f.coatSearched,
    f.inkRevealed,
    f.allWeighed,
    f.safeOpen,
    f.dialOpen,
    f.escaped,
  ][i];
}

export function drawHud(g, s, now) {
  g.fillStyle = '#0d1512';
  g.fillRect(0, 0, W, 56);
  g.fillStyle = PAL.amber;
  g.fillRect(0, 56, W, 3);
  text(g, 'THE UNDELIVERED ROOM', 22, 29, 25, PAL.cream, 'left');
  text(g, 'one room · three locks · one last letter', 448, 30, 15, 'rgba(242,227,194,0.65)', 'left', 'italic');
  text(g, `⏱ ${fmtTime(s.elapsed)}`, 900, 29, 20, PAL.amberHi, 'center');
  text(g, `clicks ${s.clicks}`, 1006, 29, 16, 'rgba(242,227,194,0.8)', 'center');
  const ready = hintReady(s, now);
  box(g, 1086, 10, 172, 36, ready ? '#2e5d3a' : '#22312c', ready ? PAL.green : 'rgba(242,227,194,0.3)', 8);
  text(g, ready ? 'HINT READY [H]' : `HINT after stall [H]`, 1172, 29, 15, ready ? '#dff5e2' : 'rgba(242,227,194,0.55)', 'center');
  // objective + message strip above the inventory
  g.fillStyle = 'rgba(13,21,18,0.94)';
  g.fillRect(0, 612, W, 48);
  text(g, objective(s), 22, 626, 15, PAL.amberHi, 'left');
  text(g, s.message, 22, 647, 16, PAL.cream, 'left', 'normal');
}

export function drawInventory(g, s) {
  g.fillStyle = '#0d1512';
  g.fillRect(0, 660, W, H - 660);
  g.fillStyle = PAL.amber;
  g.fillRect(0, 660, W, 3);
  text(g, 'INVENTORY', 22, 682, 16, PAL.amber, 'left');
  text(g, 'click an item to select it,', 22, 706, 13, 'rgba(242,227,194,0.65)', 'left', 'italic');
  text(g, 'then click where it belongs', 22, 726, 13, 'rgba(242,227,194,0.65)', 'left', 'italic');
  // numbered system chips on the right of the bar
  SYSTEMS.forEach((name, i) => {
    const x = 830 + (i % 3) * 148;
    const y = 670 + Math.floor(i / 3) * 40;
    const lit = systemLit(s, i);
    box(g, x, y, 140, 32, lit ? '#2e5d3a' : '#1d2b26', lit ? PAL.green : 'rgba(242,227,194,0.25)', 7);
    text(g, (lit ? '✓ ' : '') + name, x + 70, y + 17, 13, lit ? '#dff5e2' : 'rgba(242,227,194,0.6)', 'center');
  });
  const slots = Math.max(5, s.inventory.length);
  for (let i = 0; i < slots; i++) {
    const r = slotRect(i);
    const item = s.inventory[i];
    const sel = item && s.selected === item;
    box(g, r.x, r.y, r.w, r.h, sel ? '#3d3220' : '#182420', sel ? PAL.amber : 'rgba(242,227,194,0.28)', 9);
    if (item) {
      itemGlyph(g, ITEMS[item].glyph, r.x + r.w / 2, r.y + 30, sel ? PAL.amberHi : PAL.cream);
      text(g, ITEMS[item].name, r.x + r.w / 2, r.y + 62, 12, sel ? PAL.amberHi : PAL.cream, 'center');
      text(g, String(i + 1), r.x + 11, r.y + 12, 12, 'rgba(242,227,194,0.5)', 'center');
    } else {
      text(g, '·', r.x + r.w / 2, r.y + 40, 22, 'rgba(242,227,194,0.25)', 'center');
    }
  }
}

export const PANEL = { x: 390, y: 150, w: 500, h: 420 };
export function keyRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: PANEL.x + 118 + col * 92, y: PANEL.y + 168 + row * 58, w: 80, h: 48 };
}
export function dialRect(i) {
  return { x: PANEL.x + 70 + i * 128, y: PANEL.y + 150, w: 104, h: 140 };
}
export const CLOSE_RECT = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };

function panelShell(g, title, sub) {
  g.fillStyle = 'rgba(8,12,16,0.62)';
  g.fillRect(0, 56, W, 604);
  box(g, PANEL.x, PANEL.y, PANEL.w, PANEL.h, '#16211d', PAL.amber, 14);
  text(g, title, PANEL.x + PANEL.w / 2 - 14, PANEL.y + 42, 25, PAL.cream, 'center');
  text(g, sub, PANEL.x + PANEL.w / 2, PANEL.y + 74, 16, 'rgba(242,227,194,0.75)', 'center', 'italic');
  box(g, CLOSE_RECT.x, CLOSE_RECT.y, CLOSE_RECT.w, CLOSE_RECT.h, '#22312c', 'rgba(242,227,194,0.4)', 8);
  text(g, '✕', CLOSE_RECT.x + 19, CLOSE_RECT.y + 20, 17, PAL.cream, 'center');
}

function drawKeypadPanel(g, s) {
  const safe = s.panel === 'safe';
  panelShell(g,
    safe ? 'IRON SAFE — KEYPAD' : 'DOOR LOCK 2 — DATE KEYPAD',
    safe ? 'four digits: the poster routes, joined in order'
      : 'day then month: the day nothing was delivered');
  const entry = (s.keypadEntry + '····').slice(0, 4).split('').join('  ');
  box(g, PANEL.x + 140, PANEL.y + 96, 220, 52, '#0b1411', PAL.teal, 8);
  text(g, entry, PANEL.x + 250, PANEL.y + 123, 30, PAL.amberHi, 'center');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
  keys.forEach((k, i) => {
    const r = keyRect(i);
    box(g, r.x, r.y, r.w, r.h, k === 'C' ? '#4a2c26' : '#22312c', 'rgba(242,227,194,0.35)', 9);
    text(g, k, r.x + r.w / 2, r.y + r.h / 2 + 1, 22, PAL.cream, 'center');
  });
  text(g, 'type digits on the keyboard too · Esc closes', PANEL.x + 250, PANEL.y + 402, 13, 'rgba(242,227,194,0.55)', 'center', 'italic');
}

function drawDialPanel(g, s) {
  panelShell(g, 'DOOR LOCK 1 — SEAL DIALS',
    'click a dial to turn it · heaviest parcel speaks first');
  s.dials.forEach((seal, i) => {
    const r = dialRect(i);
    box(g, r.x, r.y, r.w, r.h, '#1d2b26', PAL.brass, 12);
    g.fillStyle = '#0b1411';
    g.beginPath(); g.arc(r.x + 52, r.y + 56, 36, 0, Math.PI * 2); g.fill();
    g.strokeStyle = PAL.brass;
    g.lineWidth = 3;
    g.stroke();
    sealGlyph(g, seal, r.x + 52, r.y + 56, 21, PAL.cream);
    text(g, seal, r.x + 52, r.y + 114, 17, PAL.amberHi, 'center');
    text(g, 'click to turn', r.x + 52, r.y - 14, 12, 'rgba(242,227,194,0.6)', 'center', 'italic');
  });
  const weighed = ['sun', 'moon', 'star'].map((id) =>
    s.weighed[id] ? `${id.toUpperCase()} ${s.weighed[id]}kg` : `${id.toUpperCase()} ?kg`);
  text(g, 'scale said:  ' + weighed.join('   ·   '), PANEL.x + 250, PANEL.y + 330, 17, PAL.cream, 'center');
  text(g, 'order them heaviest to lightest', PANEL.x + 250, PANEL.y + 362, 15, 'rgba(242,227,194,0.65)', 'center', 'italic');
}

function drawLetterPanel(g) {
  panelShell(g, 'THE LAST LETTER', 'never delivered · kept in the safe');
  box(g, PANEL.x + 52, PANEL.y + 104, PANEL.w - 104, 252, PAL.paper, '#8a6f3f', 6);
  const lines = [
    'My dearest —',
    '',
    'If this letter is still in the office,',
    'then the door has done its trick again.',
    '',
    'Nothing was delivered on 29 February.',
    'The door remembers that day, even if',
    'the town pretends it never happened.',
    '',
    'Weigh what you carry. Heaviest first.',
    'Then turn the brass key and come home.',
    '',
    '— E.',
  ];
  lines.forEach((line, i) => {
    text(g, line, PANEL.x + 84, PANEL.y + 132 + i * 18, 16, '#3a2c18', 'left', 'normal');
  });
  g.fillStyle = PAL.red;
  g.beginPath(); g.arc(PANEL.x + PANEL.w - 96, PANEL.y + 322, 17, 0, Math.PI * 2); g.fill();
  sealGlyph(g, 'STAR', PANEL.x + PANEL.w - 96, PANEL.y + 322, 9, PAL.cream);
}

export function drawPanel(g, s) {
  if (!s.panel) return;
  if (s.panel === 'safe' || s.panel === 'doorpad') drawKeypadPanel(g, s);
  else if (s.panel === 'dial') drawDialPanel(g, s);
  else if (s.panel === 'letter') drawLetterPanel(g);
}

export function drawEscapeCard(g, s) {
  if (!s.flags.escaped) return;
  const gr = grade(s);
  box(g, 252, 196, 560, 252, 'rgba(13,21,18,0.94)', PAL.amber, 16);
  text(g, 'YOU ESCAPED!', 532, 234, 32, PAL.cream, 'center');
  text(g, 'coat key → violet ink → parcel scale → safe → dials → letter date → brass key',
    532, 266, 14, 'rgba(242,227,194,0.8)', 'center', 'italic');
  text(g, `TIME ${fmtTime(s.elapsed)}    CLICKS ${s.clicks}    HINTS ${s.hintsUsed}`,
    532, 304, 20, PAL.amberHi, 'center');
  text(g, `GRADE ${gr.letter} · ${gr.score} pts`, 532, 344, 34, PAL.green, 'center');
  text(g, 'Miso follows you out. The night post goes out after all.', 532, 384, 16, PAL.cream, 'center', 'italic');
  text(g, 'press R to play again', 532, 418, 15, 'rgba(242,227,194,0.6)', 'center');
}
