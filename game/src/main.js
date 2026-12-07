import { VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createDemoState } from './demo.js';
import { createCampaign, beginExpedition, currentSystem, notice } from './model/state.js';
import { updateFlight, jumpToSystem, screenToWorld, selectNearestToWorldPoint } from './model/flight.js';
import { beginSurfaceSortie, updateSurface } from './model/surface.js';
import { buyUpgrade } from './model/progression.js';
import { renderSpaceWorld } from './render/space.js';
import { renderHud } from './render/hud.js';
import { renderChartOverlay } from './render/chart.js';
import { renderSurfaceWorld } from './render/surface.js';
import { renderEnd, renderOverlay, renderTitle } from './render/screens.js';
import { pointInRect } from './utils.js';

const canvas = document.querySelector('#game');
const statusLine = document.querySelector('#status');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

canvas.width = VIEW_W;
canvas.height = VIEW_H;

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  canvas.style.marginLeft = `${Math.floor((window.innerWidth - VIEW_W * scale) / 2)}px`;
  canvas.style.marginTop = `${Math.floor((window.innerHeight - VIEW_H * scale) / 2)}px`;
}
window.addEventListener('resize', resize);
resize();

let state = createDemoState();
let hotspots = [];
let lastTime = performance.now();
let statusTimer = 0;

function freshState() {
  state = createCampaign();
}

function beginRoverSortie(site) {
  beginSurfaceSortie(state, currentSystem(state), site);
}

function toggleOverlay(name) {
  state.overlay = state.overlay === name ? null : name;
  if (state.overlay) state.modalSiteId = null;
}

function performHotspot(action) {
  audio.unlock();
  if (action.id === 'start-game') {
    beginExpedition(state);
    audio.reward();
    return true;
  }
  if (action.id === 'restart-game') {
    freshState();
    beginExpedition(state);
    return true;
  }
  if (action.id === 'title-screen') {
    freshState();
    return true;
  }
  if (action.id === 'open-chart') {
    if (state.mode === 'space') toggleOverlay('chart');
    return true;
  }
  if (action.id === 'open-contracts') {
    toggleOverlay('contracts');
    return true;
  }
  if (action.id === 'open-journal') {
    toggleOverlay('journal');
    return true;
  }
  if (action.id === 'open-refit') {
    toggleOverlay('refit');
    return true;
  }
  if (action.id === 'close-overlay') {
    state.overlay = null;
    state.modalSiteId = null;
    return true;
  }
  if (action.id.startsWith('jump:')) {
    jumpToSystem(state, action.data, audio);
    return true;
  }
  if (action.id.startsWith('buy:')) {
    buyUpgrade(state, action.data);
    return true;
  }
  return false;
}

function handleMouse() {
  const clicks = input.clicks();
  for (const click of clicks) {
    audio.unlock();
    let consumed = false;
    for (let i = hotspots.length - 1; i >= 0; i--) {
      const action = hotspots[i];
      if (pointInRect(click.x, click.y, action)) {
        consumed = performHotspot(action);
        break;
      }
    }
    if (!consumed && state.mode === 'space' && !state.overlay) {
      const world = screenToWorld(state, click.x, click.y);
      const site = selectNearestToWorldPoint(state, world.x, world.y, 95);
      if (!site && click.button === 0) notice(state, 'no contact under cursor — scan or click a visible body', 'info');
    }
  }
}

function handleKeyboard() {
  if (state.mode === 'title' && input.wasPressed('Enter')) {
    audio.unlock();
    beginExpedition(state);
    return;
  }
  if (input.wasPressed('Escape')) {
    state.overlay = null;
    state.modalSiteId = null;
    return;
  }
  if (state.mode !== 'space') return;
  if (input.wasPressed('Tab')) toggleOverlay('chart');
  if (input.wasPressed('KeyC')) toggleOverlay('contracts');
  if (input.wasPressed('KeyJ')) toggleOverlay('journal');
  if (input.wasPressed('KeyR')) toggleOverlay('refit');
}

function update(dt) {
  handleMouse();
  handleKeyboard();
  if (!state.captureMode) {
    if (state.mode === 'space') updateFlight(state, input, audio, dt, beginRoverSortie);
    else if (state.mode === 'surface') updateSurface(state, input, audio, dt);
  }
  if (state.mode === 'space' || state.mode === 'surface') audio.music(dt, state.systemId === 'choir' ? 0.9 : 0.45);
  input.endFrame();
}

function render() {
  hotspots = [];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.mode === 'title') {
    renderTitle(ctx, state, hotspots);
  } else if (state.mode === 'end') {
    renderEnd(ctx, state, hotspots);
  } else if (state.mode === 'surface') {
    renderSurfaceWorld(ctx, state);
    renderHud(ctx, state, hotspots, currentSystem(state), null, true);
    if (state.overlay === 'chart') renderChartOverlay(ctx, state, hotspots);
    else renderOverlay(ctx, state, hotspots);
  } else {
    const frame = renderSpaceWorld(ctx, state);
    renderHud(ctx, state, hotspots, frame.system, frame.target);
    if (state.overlay === 'chart') renderChartOverlay(ctx, state, hotspots);
    else renderOverlay(ctx, state, hotspots);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  update(dt);
  render();
  statusTimer -= dt;
  if (statusTimer <= 0) {
    statusTimer = 1;
    statusLine.textContent = state.mode === 'space'
      ? `${state.metrics.charted} of 40 phenomena charted, fuel ${Math.round(state.fuel)}, hull ${Math.round(state.hull)}, day ${state.day.toFixed(1)}`
      : `Azurite Meridian ${state.mode}`;
  }
  requestAnimationFrame(frame);
}

window.__azurite = {
  get state() { return state; },
  get hotspots() { return hotspots; },
  reset() { freshState(); },
};

requestAnimationFrame(frame);
