import { SURFACE } from '../config.js';
import { clamp, hashString } from '../utils.js';
import { addLog, notice } from './state.js';
import { registerSample, sampleSpeedMultiplier } from './progression.js';
import { checkExpeditionFailure } from './outcome.js';

export function terrainHeight(site, x) {
  const seed = hashString(site.id) % 1000;
  return 574
    + Math.sin((x + seed) * 0.006) * 34
    + Math.sin((x + seed * 0.37) * 0.017) * 14
    + Math.sin((x + seed * 0.11) * 0.031) * 7;
}

export function beginSurfaceSortie(state, system, site) {
  state.mode = 'surface';
  state.overlay = null;
  state.surface = {
    systemId: system.id,
    siteId: site.id,
    siteName: site.name,
    biome: site.surface?.sample ?? 'surface sample',
    ground: site.surface?.ground ?? '#2c2a26',
    sky: site.surface?.sky ?? '#081018',
    flora: site.surface?.flora ?? 'stone',
    hazardName: site.surface?.hazard ?? 'surface hazards',
    rover: { x: 260, y: 0, vx: 0, vy: 0, angle: 0, onGround: true, integrity: SURFACE.integrity },
    cameraX: 0,
    extracting: 0,
    samples: [520, 1030, 1510, 2050].map((x, index) => ({
      id: `${site.id}-sample-${index}`,
      x,
      name: `${site.surface?.sample ?? 'field sample'} ${index + 1}`,
      taken: Boolean(state.samples[`${site.id}:${site.surface?.sample ?? 'field sample'} ${index + 1}`]),
    })),
    hazards: [730, 1290, 1840, 2280].map((x, index) => ({ x, phase: index * 1.7 })),
  };
  state.surface.rover.y = terrainHeight(site, state.surface.rover.x) - 30;
  addLog(state, `Rover down on ${site.name}`, `${site.surface?.hazard ?? 'Local hazards'} nearby; ${site.surface?.sample ?? 'samples'} marked by the survey winch.`, 'surface');
  notice(state, `rover sortie — ${site.name}`, 'surface');
}

export function endSurfaceSortie(state, audio, reason = 'returned') {
  const surface = state.surface;
  if (!surface) return;
  state.mode = 'space';
  state.surface = null;
  state.ship.vx *= 0.35;
  state.ship.vy *= 0.35;
  audio.jump();
  if (reason === 'wrecked') {
    state.hull = Math.max(1, state.hull - 12);
    addLog(state, 'Rover recovered in pieces', 'The winch drags the wreck back aboard. The crew stops arguing about whose turn it was to drive.', 'warning');
  } else {
    addLog(state, 'Rover winched home', 'Tracks, dust and careful measurements come aboard with the sample cases.', 'surface');
  }
  checkExpeditionFailure(state);
}

export function updateSurface(state, input, audio, dt) {
  const surface = state.surface;
  if (!surface) return;
  const rover = surface.rover;
  const drive = input.axis('KeyA', 'KeyD') + input.axis('ArrowLeft', 'ArrowRight');
  rover.vx += drive * SURFACE.drive * dt;
  rover.vx *= Math.pow(0.9, dt * 60);
  rover.vx = clamp(rover.vx, -180, 180);
  rover.x = clamp(rover.x + rover.vx * dt, 40, SURFACE.width - 40);

  const groundY = terrainHeight({ id: surface.siteId }, rover.x) - 30;
  if (rover.onGround) {
    rover.y = groundY;
    if ((input.wasPressed('KeyW') || input.wasPressed('ArrowUp')) && Math.abs(rover.vx) < 210) {
      rover.vy = -SURFACE.hop;
      rover.onGround = false;
      audio.thrust();
    }
  }
  if (!rover.onGround) {
    rover.vy += SURFACE.gravity * dt;
    rover.y += rover.vy * dt;
    if (rover.y >= groundY) {
      rover.y = groundY;
      rover.vy = 0;
      rover.onGround = true;
      if (Math.abs(rover.vx) > 120) audio.hit();
    }
  }
  rover.angle = clamp(rover.vx / 240, -0.38, 0.38);

  for (const hazard of surface.hazards) {
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.2 + hazard.phase);
    if (Math.abs(rover.x - hazard.x) < 54 && pulse > 0.58) {
      rover.integrity -= dt * 19;
      state.hull -= dt * 0.7;
      if (Math.random() < dt * 2.2) notice(state, `${surface.hazardName} damaging the rover`, 'warning');
    }
  }

  let nearestSample = null;
  let nearestDistance = Infinity;
  for (const sample of surface.samples) {
    if (sample.taken) continue;
    const d = Math.abs(sample.x - rover.x);
    if (d < nearestDistance) {
      nearestDistance = d;
      nearestSample = sample;
    }
  }
  if (nearestSample && nearestDistance < 82 && input.down('KeyE')) {
    surface.extracting += dt * sampleSpeedMultiplier(state);
    if (Math.random() < dt * 3) audio.sample();
    if (surface.extracting >= 1.8) {
      nearestSample.taken = true;
      surface.extracting = 0;
      const system = { id: surface.systemId };
      const site = {
        id: surface.siteId,
        name: surface.siteName,
        danger: 25,
        consequence: 'sealed through the rover winch and catalogued against the expedition atlas.',
      };
      registerSample(state, system, site, nearestSample.name);
      audio.reward();
    }
  } else {
    surface.extracting = Math.max(0, surface.extracting - dt * 1.4);
  }

  surface.cameraX += ((rover.x - 520) - surface.cameraX) * clamp(dt * 5, 0, 1);
  surface.cameraX = clamp(surface.cameraX, 0, SURFACE.width - 1040);

  state.time += dt;
  state.day += dt * 0.014;
  state.stores = Math.max(0, state.stores - dt * 0.004);

  if (rover.integrity <= 0) endSurfaceSortie(state, audio, 'wrecked');
  if (input.wasPressed('KeyX')) endSurfaceSortie(state, audio);
  checkExpeditionFailure(state);
}
