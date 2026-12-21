// The room in one frame: rain window, coat, clue poster, pigeonholes,
// desk, safe with keypad, parcel scale, and the triple-lock door.
// Everything the brief asks for is visible before the first click.
import { W, PAL, PARCELS } from './config.js';

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function box(g, x, y, w, h, fill, stroke, r = 6) {
  rr(g, x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 2;
    g.stroke();
  }
}

export function text(g, str, x, y, size, color, align = 'left', weight = 'bold') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}

export function sealGlyph(g, seal, x, y, r, color) {
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(2, r / 5);
  if (seal === 'SUN') {
    g.beginPath(); g.arc(x, y, r * 0.55, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath();
      g.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72);
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.stroke();
    }
  } else if (seal === 'MOON') {
    g.beginPath();
    g.arc(x, y, r * 0.85, Math.PI * 0.38, Math.PI * 1.62);
    g.arc(x + r * 0.48, y, r * 0.66, Math.PI * 1.55, Math.PI * 0.45, true);
    g.closePath(); g.fill();
  } else if (seal === 'STAR') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  } else {
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = x - r + (i / 24) * r * 2;
      const py = y + Math.sin(i / 3.4) * r * 0.4;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
  }
  g.restore();
}

function drawWalls(g, t) {
  const grad = g.createLinearGradient(0, 56, 0, 620);
  grad.addColorStop(0, PAL.wallHi);
  grad.addColorStop(0.62, PAL.wall);
  grad.addColorStop(1, PAL.wains);
  g.fillStyle = grad;
  g.fillRect(0, 56, W, 564);
  // wallpaper diamonds, faint
  g.strokeStyle = 'rgba(242,227,194,0.07)';
  g.lineWidth = 1;
  for (let x = 20; x < W; x += 56) {
    for (let y = 84; y < 470; y += 56) {
      g.beginPath();
      g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y);
      g.closePath(); g.stroke();
    }
  }
  g.fillStyle = PAL.wains;
  g.fillRect(0, 462, W, 158);
  g.fillStyle = 'rgba(255,184,77,0.35)';
  g.fillRect(0, 460, W, 3);
  // floor planks in perspective
  const fg = g.createLinearGradient(0, 574, 0, 660);
  fg.addColorStop(0, '#3a2716');
  fg.addColorStop(1, PAL.floorHi);
  g.fillStyle = fg;
  g.fillRect(0, 574, W, 86);
  g.strokeStyle = 'rgba(16,24,32,0.45)';
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.moveTo(i * 104 - 40, 660);
    g.lineTo(i * 92 + 30, 574);
    g.stroke();
  }
  // rug
  box(g, 400, 580, 420, 34, '#6e2f2a', '#8a463c', 10);
  box(g, 416, 586, 388, 22, '#7d3830', 'rgba(242,227,194,0.35)', 8);
  text(g, '· SORT · SEAL · SEND ·', 452, 598, 13, 'rgba(242,227,194,0.55)', 'center');
  // hanging lamp glow
  const glow = g.createRadialGradient(610, 130, 10, 610, 130, 430);
  glow.addColorStop(0, 'rgba(255,200,110,0.30)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  g.fillStyle = glow;
  g.fillRect(120, 56, 980, 560);
  g.strokeStyle = PAL.ink;
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(610, 56); g.lineTo(610, 96); g.stroke();
  g.fillStyle = '#274b4a';
  g.beginPath();
  g.moveTo(566, 122); g.lineTo(654, 122); g.lineTo(628, 94); g.lineTo(592, 94);
  g.closePath(); g.fill();
  g.fillStyle = PAL.amberHi;
  g.beginPath(); g.arc(610, 126, 13 + Math.sin(t * 7) * 0.7, 0, Math.PI * 2); g.fill();
}

function drawWindow(g, t) {
  box(g, 52, 118, 168, 196, '#0e2438', '#5b4128', 4);
  const sky = g.createLinearGradient(0, 118, 0, 314);
  sky.addColorStop(0, '#16324e');
  sky.addColorStop(1, '#274b63');
  g.fillStyle = sky;
  g.fillRect(60, 126, 152, 180);
  g.fillStyle = '#e8eef2';
  g.beginPath(); g.arc(178, 156, 17, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#16324e';
  g.beginPath(); g.arc(188, 150, 15, 0, Math.PI * 2); g.fill();
  // rooftops
  g.fillStyle = '#0b1a28';
  g.beginPath();
  g.moveTo(60, 306); g.lineTo(60, 262); g.lineTo(104, 238); g.lineTo(146, 262);
  g.lineTo(146, 306); g.lineTo(172, 252); g.lineTo(212, 276); g.lineTo(212, 306);
  g.closePath(); g.fill();
  g.fillStyle = PAL.amber;
  [[86, 276], [122, 282], [188, 284]].forEach(([x, y]) => g.fillRect(x, y, 9, 11));
  // rain streaks
  g.strokeStyle = 'rgba(190,220,240,0.55)';
  g.lineWidth = 1.4;
  for (let i = 0; i < 34; i++) {
    const x = 64 + ((i * 47 + Math.floor(t * 260)) % 146);
    const y = 128 + ((i * 71 + Math.floor(t * 340)) % 172);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 11); g.stroke();
  }
  g.strokeStyle = '#5b4128';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(136, 118); g.lineTo(136, 314);
  g.moveTo(52, 216); g.lineTo(220, 216);
  g.stroke();
  text(g, 'RAIN', 136, 332, 13, 'rgba(242,227,194,0.7)', 'center');
}

function drawCoat(g, s) {
  g.strokeStyle = '#3a2716';
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(282, 150); g.lineTo(282, 392); g.stroke();
  g.beginPath(); g.moveTo(246, 392); g.lineTo(318, 392); g.stroke();
  g.beginPath(); g.moveTo(282, 158); g.lineTo(252, 138); g.moveTo(282, 158); g.lineTo(312, 138); g.stroke();
  // coat body
  g.fillStyle = s.flags.coatSearched ? '#4c3a55' : '#5d4768';
  g.beginPath();
  g.moveTo(282, 146);
  g.lineTo(244, 176); g.lineTo(252, 330); g.lineTo(312, 330); g.lineTo(320, 176);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(16,24,32,0.6)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(282, 160); g.lineTo(282, 330); g.stroke();
  g.fillStyle = PAL.brass;
  [196, 232, 268].forEach((y) => { g.beginPath(); g.arc(292, y, 4, 0, Math.PI * 2); g.fill(); });
  // pockets; the searched one hangs open
  box(g, 254, 282, 24, 26, '#42304c', 'rgba(242,227,194,0.4)', 3);
  box(g, 288, 282, 24, 26, s.flags.coatSearched ? '#2c2036' : '#42304c', 'rgba(242,227,194,0.4)', 3);
  if (!s.flags.coatSearched) {
    g.fillStyle = PAL.brassHi;
    g.beginPath(); g.arc(300, 282, 5, 0, Math.PI * 2); g.fill();
  }
  // hat
  g.fillStyle = '#2e2a3a';
  g.fillRect(250, 126, 64, 9);
  g.fillRect(264, 102, 36, 26);
  text(g, 'COAT', 282, 410, 13, 'rgba(242,227,194,0.7)', 'center');
}

function drawPoster(g, s, t) {
  const f = s.flags;
  box(g, 408, 104, 286, 224, PAL.paper, '#8a6f3f', 4);
  box(g, 420, 116, 262, 200, '#efe0ba', 'rgba(138,111,63,0.5)', 3);
  text(g, 'NIGHT ROUTES', 551, 140, 27, '#274b4a', 'center');
  text(g, 'sort · seal · send before dawn', 551, 164, 14, '#7a5c2e', 'center', 'italic');
  // route lines joining two big numbers
  g.strokeStyle = PAL.red;
  g.lineWidth = 3;
  g.setLineDash([7, 6]);
  g.beginPath();
  g.moveTo(478, 228); g.quadraticCurveTo(551, 186, 624, 228);
  g.stroke();
  g.setLineDash([]);
  [[478, 'NORTH', '19'], [624, 'SOUTH', '42']].forEach(([x, name, num]) => {
    g.fillStyle = '#274b4a';
    g.beginPath(); g.arc(x, 228, 34, 0, Math.PI * 2); g.fill();
    text(g, num, x, 228, 30, PAL.cream, 'center');
    text(g, name, x, 272, 15, '#274b4a', 'center');
  });
  sealGlyph(g, 'SUN', 551, 204, 13, PAL.red);
  if (f.inkRevealed) {
    // violet beam + hidden ink, the clue in plain sight made visible
    const beam = g.createLinearGradient(408, 104, 694, 328);
    beam.addColorStop(0, 'rgba(154,107,255,0.20)');
    beam.addColorStop(1, 'rgba(154,107,255,0.05)');
    g.fillStyle = beam;
    g.fillRect(408, 104, 286, 224);
    const pulse = 0.75 + Math.sin(t * 4) * 0.25;
    text(g, 'SAFE 19 · 42', 551, 296, 26, `rgba(106,61,217,${pulse})`, 'center');
    text(g, 'hidden ink: heaviest first', 551, 318, 13, 'rgba(106,61,217,0.9)', 'center', 'italic');
  } else {
    text(g, 'est. 1911 · office copy', 551, 302, 13, 'rgba(122,92,46,0.75)', 'center', 'italic');
  }
  text(g, 'CLUE IN PLAIN SIGHT', 551, 344, 13, PAL.violet, 'center');
}

function drawPigeonholes(g) {
  box(g, 716, 104, 218, 170, '#5b4128', '#3a2716', 4);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      const x = 726 + c * 41;
      const y = 114 + r * 39;
      box(g, x, y, 34, 32, '#2c1e10', 'rgba(242,227,194,0.18)', 2);
      if ((r * 5 + c) % 4 === 1) {
        g.fillStyle = PAL.paper;
        g.save();
        g.translate(x + 17, y + 18);
        g.rotate(((r + c) % 3 - 1) * 0.09);
        g.fillRect(-12, -8, 24, 15);
        g.restore();
      }
    }
  }
  text(g, 'UNDELIVERED', 825, 290, 15, PAL.amber, 'center');
}

function drawDesk(g, s) {
  box(g, 84, 448, 330, 22, '#6b4a2c', '#3a2716', 3);
  box(g, 96, 470, 306, 104, '#54381f', '#3a2716', 4);
  // papers, stamp, inkwell on top
  g.fillStyle = PAL.paper;
  g.save(); g.translate(150, 436); g.rotate(-0.06); g.fillRect(-44, -13, 88, 26); g.restore();
  g.save(); g.translate(252, 438); g.rotate(0.05); g.fillRect(-38, -11, 76, 22); g.restore();
  text(g, '✉ ✉ ✉', 150, 436, 15, '#7a5c2e', 'center');
  box(g, 330, 420, 34, 28, PAL.red, '#7d2f22', 3);
  text(g, 'POST', 347, 434, 11, PAL.cream, 'center');
  g.fillStyle = '#1c2f4a';
  g.beginPath(); g.arc(392, 438, 11, 0, Math.PI * 2); g.fill();
  // drawer
  const open = s.flags.drawerOpen;
  box(g, 150, 492, 198, 58, open ? '#2c1e10' : '#654628', '#3a2716', 4);
  if (open) {
    box(g, 158, 500, 182, 20, '#efe0ba', null, 2);
    text(g, 'lamp + tag taken', 249, 510, 13, '#7a5c2e', 'center', 'italic');
  } else {
    g.fillStyle = PAL.brass;
    g.beginPath(); g.arc(249, 521, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = PAL.ink;
    g.fillRect(246, 518, 6, 11);
    text(g, 'LOCKED DRAWER', 249, 542, 12, 'rgba(242,227,194,0.65)', 'center');
  }
  text(g, 'SORTING DESK', 249, 592, 13, 'rgba(242,227,194,0.7)', 'center');
}

function drawSafe(g, s) {
  const open = s.flags.safeOpen;
  box(g, 452, 392, 196, 182, open ? '#39464e' : '#46565f', '#232e34', 10);
  box(g, 466, 406, 128, 154, open ? '#141d22' : '#54666f', '#232e34', 8);
  if (open) {
    text(g, 'EMPTY', 530, 470, 17, 'rgba(242,227,194,0.5)', 'center');
    text(g, 'key + letter taken', 530, 496, 13, 'rgba(242,227,194,0.45)', 'center', 'italic');
  } else {
    g.strokeStyle = PAL.brass;
    g.lineWidth = 6;
    g.beginPath(); g.arc(530, 452, 27, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      g.beginPath();
      g.moveTo(530, 452);
      g.lineTo(530 + Math.cos(a) * 27, 452 + Math.sin(a) * 27);
      g.stroke();
      g.fillStyle = PAL.brassHi;
      g.beginPath();
      g.arc(530 + Math.cos(a + 0.78) * 27, 452 + Math.sin(a + 0.78) * 27, 3.4, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = PAL.brass;
    g.beginPath(); g.arc(530, 452, 8, 0, Math.PI * 2); g.fill();
    text(g, 'IRON SAFE', 530, 512, 16, PAL.cream, 'center');
  }
  // keypad always drawn on the safe face: the brief wants it seen
  box(g, 604, 420, 36, 104, '#1b262c', PAL.steelHi, 4);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      g.fillStyle = (r === 3 && c === 1) ? PAL.green : '#31424c';
      g.beginPath();
      g.arc(613 + c * 9, 436 + r * 21, 3.4, 0, Math.PI * 2);
      g.fill();
    }
  }
  text(g, 'KEYPAD', 622, 540, 11, PAL.amber, 'center');
}

function drawScaleAndParcels(g, s) {
  // shelf of parcels
  box(g, 692, 388, 252, 10, '#5b4128', '#3a2716', 2);
  PARCELS.forEach((p, i) => {
    const x = 706 + i * 80;
    const weighed = s.weighed[p.id];
    const onScale = s.scaleParcel === p.id;
    const y = onScale ? 448 : 330;
    const px = onScale ? 772 : x;
    box(g, px, y, 68, 58, '#a87c4a', '#6b4a2c', 4);
    g.strokeStyle = 'rgba(58,39,22,0.7)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(px + 34, y); g.lineTo(px + 34, y + 58);
    g.moveTo(px, y + 29); g.lineTo(px + 68, y + 29);
    g.stroke();
    g.fillStyle = p.color;
    g.beginPath(); g.arc(px + 34, y + 29, 15, 0, Math.PI * 2); g.fill();
    sealGlyph(g, p.seal, px + 34, y + 29, 9, PAL.cream);
    if (!onScale) {
      text(g, p.seal, x + 34, 322, 13, PAL.cream, 'center');
      if (weighed) text(g, `${p.kg} kg`, x + 34, 404, 14, PAL.green, 'center');
    } else {
      text(g, `${p.seal} · ${p.kg} kg on the scale`, px + 34, y - 12, 13, PAL.green, 'center');
    }
  });
  // scale table + dial
  box(g, 692, 520, 252, 54, '#54381f', '#3a2716', 4);
  box(g, 752, 506, 112, 14, PAL.brass, '#8a6a24', 3);
  g.strokeStyle = PAL.brass;
  g.lineWidth = 6;
  g.beginPath(); g.moveTo(808, 506); g.lineTo(808, 552); g.stroke();
  g.fillStyle = PAL.cream;
  g.beginPath(); g.arc(884, 492, 30, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a6a24';
  g.lineWidth = 3;
  g.stroke();
  const kg = s.scaleParcel ? s.weighed[s.scaleParcel] || 0 : 0;
  const ang = -2.25 + (kg / 10) * 2.5;
  g.strokeStyle = PAL.red;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(884, 492);
  g.lineTo(884 + Math.cos(ang) * 23, 492 + Math.sin(ang) * 23);
  g.stroke();
  text(g, kg ? `${kg}kg` : '0kg', 884, 514, 13, '#274b4a', 'center');
  text(g, 'PARCEL SCALE — click a parcel', 818, 560, 13, 'rgba(242,227,194,0.75)', 'center');
}

function lockBadge(g, x, y, open, label) {
  g.fillStyle = open ? PAL.green : PAL.red;
  g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2); g.fill();
  g.strokeStyle = PAL.cream;
  g.lineWidth = 2.4;
  g.stroke();
  text(g, open ? '✓' : '✕', x, y + 1, 17, '#10231a', 'center');
  text(g, label, x + 24, y, 13, PAL.cream, 'left');
}

function drawDoor(g, s, t) {
  const f = s.flags;
  box(g, 976, 96, 240, 478, '#3d2c1c', '#241809', 6);
  if (f.escaped) {
    const dawn = g.createLinearGradient(0, 110, 0, 560);
    dawn.addColorStop(0, '#ffd98a');
    dawn.addColorStop(0.6, '#ffb84d');
    dawn.addColorStop(1, '#c97a3d');
    g.fillStyle = dawn;
    g.fillRect(992, 112, 208, 446);
    g.fillStyle = '#fff3d0';
    g.beginPath(); g.arc(1096, 470, 44, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(61,44,28,0.85)';
    g.beginPath();
    g.moveTo(992, 558); g.lineTo(992, 500); g.lineTo(1050, 462); g.lineTo(1108, 500);
    g.lineTo(1140, 478); g.lineTo(1200, 512); g.lineTo(1200, 558);
    g.closePath(); g.fill();
    text(g, 'DAWN', 1096, 210, 34, '#6b3a14', 'center');
    text(g, 'the night post goes out', 1096, 244, 16, '#6b3a14', 'center', 'italic');
    // door swung open to the left
    g.fillStyle = '#54381f';
    g.beginPath();
    g.moveTo(976, 96); g.lineTo(918, 128); g.lineTo(918, 548); g.lineTo(976, 574);
    g.closePath(); g.fill();
    return;
  }
  box(g, 992, 112, 208, 446, '#654628', '#3a2716', 4);
  for (let i = 0; i < 4; i++) {
    box(g, 1010, 132 + i * 108, 172, 88, '#5b4128', 'rgba(36,24,9,0.7)', 4);
  }
  text(g, 'OUT', 1096, 152, 24, PAL.amber, 'center');
  text(g, 'three locks deep', 1096, 178, 14, 'rgba(242,227,194,0.75)', 'center', 'italic');
  // Lock 1: seal dials drawn on the door
  s.dials.forEach((seal, i) => {
    const x = 1042 + i * 54;
    g.fillStyle = f.dialOpen ? '#2e5d3a' : '#232e34';
    g.beginPath(); g.arc(x, 252, 24, 0, Math.PI * 2); g.fill();
    g.strokeStyle = PAL.brass;
    g.lineWidth = 3;
    g.stroke();
    sealGlyph(g, seal, x, 252, 13, PAL.cream);
  });
  lockBadge(g, 1018, 300, f.dialOpen, 'LOCK 1 · SEAL DIALS');
  // Lock 2: date keypad drawn on the door
  box(g, 1032, 330, 128, 92, '#1b262c', PAL.steelHi, 6);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const n = r * 3 + c + 1;
      box(g, 1044 + c * 38, 342 + r * 26, 30, 20, '#31424c', null, 3);
      text(g, String(n), 1059 + c * 38, 353 + r * 26, 13, PAL.cream, 'center');
    }
  }
  lockBadge(g, 1018, 446, f.doorpadOpen, 'LOCK 2 · DATE KEYPAD');
  // Lock 3: brass keyhole
  g.fillStyle = PAL.brass;
  g.beginPath(); g.arc(1096, 492, 20, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.ink;
  g.beginPath(); g.arc(1096, 486, 7, 0, Math.PI * 2); g.fill();
  g.fillRect(1092, 486, 8, 18);
  lockBadge(g, 1018, 532, false, 'LOCK 3 · BRASS KEY');
  if (Math.sin(t * 2.4) > 0.55 && !f.dialOpen) {
    text(g, 'click the door', 1096, 86, 13, PAL.amberHi, 'center', 'italic');
  }
}

function drawCat(g, s, t) {
  const x = 628;
  const y = 594;
  g.fillStyle = '#2e2a3a';
  g.beginPath(); g.ellipse(x, y, 52, 20, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(x + 44, y - 12, 19, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(x + 30, y - 26); g.lineTo(x + 36, y - 42); g.lineTo(x + 44, y - 28);
  g.moveTo(x + 48, y - 28); g.lineTo(x + 58, y - 40); g.lineTo(x + 60, y - 24);
  g.closePath(); g.fill();
  const blink = Math.sin(t * 0.7) > 0.96;
  g.strokeStyle = PAL.amberHi;
  g.lineWidth = 2.4;
  if (blink) {
    g.beginPath(); g.moveTo(x + 36, y - 12); g.lineTo(x + 46, y - 12); g.stroke();
  } else {
    g.fillStyle = PAL.amberHi;
    g.beginPath(); g.arc(x + 41, y - 12, 3, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#2e2a3a';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(x - 48, y + 6);
  g.quadraticCurveTo(x - 78, y - 6 + Math.sin(t * 1.6) * 5, x - 70, y - 24);
  g.stroke();
  text(g, 'Miso', x - 66, y - 8, 12, 'rgba(242,227,194,0.65)', 'center', 'italic');
}

export function drawRoom(g, s, t) {
  drawWalls(g, t);
  // soft contact shadows so the furniture sits in the room, not on it
  g.fillStyle = 'rgba(8,14,12,0.35)';
  [[249, 580, 180], [550, 580, 110], [818, 580, 140], [1096, 580, 130]].forEach(([x, y, rx]) => {
    g.beginPath();
    g.ellipse(x, y, rx, 12, 0, 0, Math.PI * 2);
    g.fill();
  });
  drawWindow(g, t);
  drawCoat(g, s);
  drawPoster(g, s, t);
  drawPigeonholes(g);
  drawDesk(g, s);
  drawSafe(g, s);
  drawScaleAndParcels(g, s);
  drawDoor(g, s, t);
  drawCat(g, s, t);
  if (s.flash > 0) {
    g.fillStyle = `rgba(255,217,138,${s.flash * 0.22})`;
    g.fillRect(0, 56, W, 604);
  }
}
