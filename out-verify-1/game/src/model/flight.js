import { FLIGHT, CAMPAIGN } from '../config.js';
import { routeBetween, systemById } from '../data/campaign.js';
import { clamp, distanceXY, wrapAngle } from '../utils.js';
import { activeSites, addLog, currentSystem, enterSystem, nearestSite, notice, spendAzurite } from './state.js';
import { damageMultiplier, fuelUseMultiplier, registerChart, scanRangeMultiplier, scanSpeedMultiplier } from './progression.js';
import { hazardsForSystem, hazardAt } from './hazards.js';
import { checkExpeditionFailure, tryHomecoming } from './outcome.js';

export function cameraFor(state) {
  const scale = 0.66;
  return {
    x: state.ship.x,
    y: state.ship.y,
    scale,
    cx: 615,
    cy: 410,
  };
}

export function worldToScreen(state, x, y) {
  const camera = cameraFor(state);
  return {
    x: camera.cx + (x - camera.x) * camera.scale,
    y: camera.cy + (y - camera.y) * camera.scale,
  };
}

export function screenToWorld(state, x, y) {
  const camera = cameraFor(state);
  return {
    x: camera.x + (x - camera.cx) / camera.scale,
    y: camera.y + (y - camera.cy) / camera.scale,
  };
}

function ageEffects(state, dt) {
  for (const item of state.notices) item.age += dt;
  state.notices = state.notices.filter((item) => item.age < 5.5);
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
}

function addBurst(state, x, y, color, count = 12, speed = 90) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = speed * (0.35 + Math.random() * 0.75);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      color,
      age: 0,
      life: 0.45 + Math.random() * 0.7,
      size: 1.5 + Math.random() * 2.8,
    });
  }
}

export function selectNearestToWorldPoint(state, x, y, radius = 80) {
  let best = null;
  let bestDistance = radius;
  for (const site of activeSites(state)) {
    const d = distanceXY(x, y, site.x, site.y);
    if (d < bestDistance) {
      best = site;
      bestDistance = d;
    }
  }
  if (best) {
    state.targetSiteId = best.id;
    notice(state, `course plotted — ${best.name}`, 'route');
    return best;
  }
  return null;
}

function selectedOrNearest(state) {
  const sites = activeSites(state);
  const selected = sites.find((site) => site.id === state.targetSiteId);
  if (selected) {
    return { site: selected, distance: distanceXY(state.ship.x, state.ship.y, selected.x, selected.y), selected: true };
  }
  return nearestSite(state);
}

function scanningTarget(state) {
  let best = null;
  let bestDistance = Infinity;
  const range = FLIGHT.scanBaseRange * scanRangeMultiplier(state);
  for (const site of activeSites(state)) {
    if (state.charted[site.id]) continue;
    const d = distanceXY(state.ship.x, state.ship.y, site.x, site.y) - site.radius;
    if (d < range && d < bestDistance) {
      best = site;
      bestDistance = d;
    }
  }
  return best ? { site: best, distance: bestDistance, range } : null;
}

function updateScanning(state, input, audio, dt) {
  const held = input.down('Space') || input.mouse.right;
  state.ship.scanHeld = held;
  const scan = scanningTarget(state);
  if (!held || !scan) {
    state.ship.scanPulse = Math.max(0, state.ship.scanPulse - dt * 2.2);
    return;
  }
  state.targetSiteId = scan.site.id;
  state.ship.scanPulse = Math.min(1, state.ship.scanPulse + dt * 2.4);
  const closeness = clamp(1.25 - scan.distance / scan.range, 0.42, 1.2);
  const before = state.scanProgress[scan.site.id] ?? 0;
  const gain = dt * 35 * scanSpeedMultiplier(state) * closeness / scan.site.scanNeed;
  const after = clamp(before + gain, 0, 1);
  state.scanProgress[scan.site.id] = after;
  if (after >= 1 && !state.scanned[scan.site.id]) {
    state.scanned[scan.site.id] = true;
    audio.scan();
    addBurst(state, scan.site.x, scan.site.y, '#67e4d7', 18, 70);
    addLog(state, `${scan.site.name} scan resolved`, `${scan.site.kind} · danger ${scan.site.danger} · ${scan.site.biome}. Close in and press E to chart it.`, 'scan');
    notice(state, `scan resolved — ${scan.site.name}`, 'scan');
  }
}

function dockAt(state, site, audio) {
  const missingFuel = state.maxFuel - state.fuel;
  const missingHull = state.maxHull - state.hull;
  const missingStores = state.maxStores - state.stores;
  let cost = Math.ceil(missingFuel * 0.28 + missingHull * 0.52 + missingStores * 2.4);
  if (site.id === 'anchorage-spindle') cost = Math.ceil(cost * 0.68);
  if (cost > 0 && !spendAzurite(state, cost)) {
    notice(state, `dock service costs ${cost} azurite`, 'warning');
    audio.error();
    return;
  }
  state.fuel = state.maxFuel;
  state.hull = state.maxHull;
  state.stores = state.maxStores;
  state.metrics.docked += 1;
  audio.reward();
  addLog(state, `Docked at ${site.name}`, cost ? `Fuel, hull and stores restored for ${cost} azurite.` : 'The crew tops off every tank and locker before pushing out again.', 'dock');
  notice(state, 'fuel · hull · stores restored', 'dock');
  if (site.id === 'anchorage-spindle') {
    if (!tryHomecoming(state) && state.metrics.charted >= 12) {
      notice(state, `${Math.max(0, 24 - state.metrics.charted)} more phenomena needed before homecoming`, 'warning');
    }
  }
}

function interact(state, audio) {
  const target = selectedOrNearest(state);
  if (!target || target.distance - target.site.radius > FLIGHT.interactRange) {
    notice(state, 'no contact close enough to inspect', 'warning');
    audio.error();
    return;
  }
  const system = currentSystem(state);
  const site = target.site;
  if (site.dock && state.charted[site.id]) {
    dockAt(state, site, audio);
    return;
  }
  if (!state.scanned[site.id]) {
    notice(state, `hold SPACE to scan ${site.name} first`, 'scan');
    audio.error();
    return;
  }
  if (state.charted[site.id]) {
    notice(state, `${site.name} is already in the atlas`, 'info');
    return;
  }
  if (registerChart(state, system, site)) {
    audio.chart();
    addBurst(state, site.x, site.y, '#e5b75e', 28, 125);
  }
}

function landAt(state, audio, beginSurface) {
  const target = selectedOrNearest(state);
  if (!target || target.distance - target.site.radius > FLIGHT.interactRange) {
    notice(state, 'no landable body close enough', 'warning');
    audio.error();
    return;
  }
  const site = target.site;
  if (!site.landable) {
    notice(state, `${site.name} has no safe rover landing corridor`, 'warning');
    audio.error();
    return;
  }
  if (!state.scanned[site.id]) {
    notice(state, `scan ${site.name} before committing the rover`, 'scan');
    audio.error();
    return;
  }
  state.landed[site.id] = true;
  audio.jump();
  beginSurface(site);
}

function updateHazards(state, audio, dt) {
  const system = currentSystem(state);
  const hit = hazardAt(hazardsForSystem(system, state.time), state.ship.x, state.ship.y);
  if (!hit) return;
  const damage = dt * (3.2 + hit.zone.severity * 4.6) * damageMultiplier(state) * (0.5 + hit.depth);
  state.hull -= damage;
  state.ship.vx += Math.sin(state.time * 6.1) * dt * 24 * hit.zone.severity;
  state.ship.vy += Math.cos(state.time * 5.3) * dt * 24 * hit.zone.severity;
  if (Math.random() < dt * 5) addBurst(state, state.ship.x, state.ship.y, '#ff665f', 3, 55);
  if (Math.random() < dt * 1.8) {
    notice(state, `${hit.zone.label} is tearing the hull`, 'warning');
    audio.hit();
  }
}

export function updateFlight(state, input, audio, dt, beginSurface) {
  ageEffects(state, dt);
  if (state.overlay) {
    state.ship.thrusting = false;
    state.ship.scanHeld = false;
    return;
  }

  const ship = state.ship;
  const turn = input.axis('KeyA', 'KeyD') + input.axis('ArrowLeft', 'ArrowRight');
  ship.angle = wrapAngle(ship.angle + turn * FLIGHT.turnRate * dt);

  const forward = (input.down('KeyW') || input.down('ArrowUp')) && state.fuel > 0;
  const reverse = (input.down('KeyS') || input.down('ArrowDown')) && state.fuel > 0;
  ship.thrusting = forward;
  ship.braking = reverse;
  if (forward || reverse) {
    const direction = forward ? 1 : -0.55;
    const thrust = forward ? FLIGHT.thrust : FLIGHT.reverseThrust;
    ship.vx += Math.cos(ship.angle) * thrust * direction * dt;
    ship.vy += Math.sin(ship.angle) * thrust * direction * dt;
    state.fuel = Math.max(0, state.fuel - FLIGHT.fuelBurn * fuelUseMultiplier(state) * dt * (forward ? 1 : 0.65));
    if (Math.random() < dt * 13) {
      state.particles.push({
        x: ship.x - Math.cos(ship.angle) * 34,
        y: ship.y - Math.sin(ship.angle) * 34,
        vx: -Math.cos(ship.angle) * (80 + Math.random() * 40) + (Math.random() - 0.5) * 30,
        vy: -Math.sin(ship.angle) * (80 + Math.random() * 40) + (Math.random() - 0.5) * 30,
        color: Math.random() < 0.6 ? '#ff9a58' : '#67e4d7',
        age: 0,
        life: 0.35 + Math.random() * 0.35,
        size: 2 + Math.random() * 3,
      });
    }
    if (Math.random() < dt * 3) audio.thrust();
  }

  const drag = Math.pow(FLIGHT.drag, dt * 60);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > FLIGHT.maxSpeed) {
    ship.vx = ship.vx / speed * FLIGHT.maxSpeed;
    ship.vy = ship.vy / speed * FLIGHT.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  ship.trail.push({ x: ship.x, y: ship.y, age: 0 });
  if (ship.trail.length > 90) ship.trail.shift();
  for (const point of ship.trail) point.age += dt;

  const radius = Math.hypot(ship.x, ship.y);
  if (radius > FLIGHT.worldRadius) {
    const nx = ship.x / radius;
    const ny = ship.y / radius;
    ship.x = nx * FLIGHT.worldRadius;
    ship.y = ny * FLIGHT.worldRadius;
    const dot = ship.vx * nx + ship.vy * ny;
    ship.vx -= dot * nx * 1.6;
    ship.vy -= dot * ny * 1.6;
    state.hull -= 4 * damageMultiplier(state);
    notice(state, 'uncharted rim current slams the keel', 'warning');
    audio.hit();
  }

  const starDistance = Math.hypot(ship.x, ship.y);
  if (starDistance < 145) {
    state.hull -= dt * 15 * damageMultiplier(state);
    if (Math.random() < dt * 3) notice(state, 'stellar heat is eating the hull', 'warning');
  }

  state.time += dt;
  state.day += dt * 0.018;
  const storeRate = state.upgrades['cold-larder'] ? 0.006 : 0.009;
  state.stores = Math.max(0, state.stores - dt * storeRate);
  if (state.stores <= 0) {
    state.hull -= dt * 1.4;
    if (Math.random() < dt * 0.7) notice(state, 'empty stores are weakening the crew', 'warning');
  }

  updateScanning(state, input, audio, dt);
  updateHazards(state, audio, dt);

  if (input.wasPressed('KeyE')) interact(state, audio);
  if (input.wasPressed('KeyL')) landAt(state, audio, beginSurface);

  checkExpeditionFailure(state);
}

export function jumpToSystem(state, destinationId, audio) {
  const route = routeBetween(state.systemId, destinationId);
  if (!route) {
    notice(state, 'no plotted corridor from this system', 'warning');
    audio.error();
    return false;
  }
  const [, , fuelCost, dayCost] = route;
  const chartDiscount = state.charted['cartographers-orrery'] ? 0.82 : 1;
  const fuel = Math.ceil(fuelCost * chartDiscount);
  const days = dayCost;
  const stores = Math.max(1, Math.round(days * 1.35));
  if (state.fuel < fuel) {
    notice(state, `jump needs ${fuel} fuel`, 'warning');
    audio.error();
    return false;
  }
  state.fuel -= fuel;
  state.stores = Math.max(0, state.stores - stores);
  state.metrics.jumps += 1;
  const destination = systemById(destinationId);
  enterSystem(state, destinationId, days);
  audio.jump();
  notice(state, `jumped to ${destination.name} — ${fuel} fuel, ${days.toFixed(1)} days`, 'route');
  state.overlay = null;
  checkExpeditionFailure(state);
  return true;
}
