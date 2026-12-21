// THE UNDELIVERED ROOM — boot, fixed-step clock, canvas fit, render loop.
// One room in a single frame; the chain does the travelling.
import { W, H } from './config.js';
import { freshState } from './state.js';
import { drawRoom } from './render-room.js';
import { drawHud, drawInventory, drawPanel, drawEscapeCard } from './render-ui.js';
import { handleClick, handleKey } from './input.js';
import { poseState } from './shots.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? poseState(shot) : freshState(0);
let simTime = shot ? 120 : 0;
let lastStatus = '';

function restart() {
  state = freshState(simTime);
}

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(H * scale * (window.devicePixelRatio || 1));
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

function toRoom(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('pointerdown', (ev) => {
  const p = toRoom(ev);
  handleClick(state, p.x, p.y, simTime, restart);
});
window.addEventListener('keydown', (ev) => {
  handleKey(state, ev.key, simTime, restart);
});

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - last) / 1000);
  last = nowMs;
  acc += dt;
  while (acc >= STEP) {
    acc -= STEP;
    if (!shot) {
      simTime += STEP;
      if (!state.flags.escaped) state.elapsed += STEP;
    } else {
      simTime += STEP * 0.35; // poses breathe, but their clocks stay posed
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - STEP * 1.6);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - STEP * 3.2);
  }
  const dpr = window.devicePixelRatio || 1;
  const scale = canvas.width / W;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.fillStyle = '#0d1512';
  g.fillRect(0, 0, W, H);
  if (state.shake > 0) {
    g.translate(Math.sin(simTime * 70) * state.shake * 5, 0);
  }
  drawRoom(g, state, simTime);
  g.setTransform(scale, 0, 0, scale, 0, 0);
  drawHud(g, state, simTime);
  drawInventory(g, state);
  drawPanel(g, state);
  drawEscapeCard(g, state);
  if (status && state.message !== lastStatus) {
    lastStatus = state.message;
    status.textContent = state.message;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for the maker's own headless playthrough checks.
window.__undelivered = {
  get state() { return state; },
  click(x, y) { handleClick(state, x, y, simTime, restart); },
  key(k) { handleKey(state, k, simTime, restart); },
};
