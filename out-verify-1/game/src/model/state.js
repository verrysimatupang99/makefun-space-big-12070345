import { CAMPAIGN } from '../config.js';
import { SYSTEMS, systemById } from '../data/campaign.js';
import { formatDay } from '../utils.js';

export function createCampaign() {
  const system = SYSTEMS[0];
  return {
    mode: 'title',
    overlay: null,
    modalSiteId: null,
    systemId: system.id,
    time: 0,
    day: 1.0,
    fuel: CAMPAIGN.startFuel,
    maxFuel: CAMPAIGN.startFuel,
    hull: CAMPAIGN.startHull,
    maxHull: CAMPAIGN.startHull,
    stores: CAMPAIGN.startStores,
    maxStores: CAMPAIGN.startStores,
    azurite: CAMPAIGN.startAzurite,
    data: CAMPAIGN.startData,
    ship: {
      x: -250,
      y: 330,
      vx: 0,
      vy: -18,
      angle: -Math.PI / 2,
      thrusting: false,
      braking: false,
      scanHeld: false,
      scanPulse: 0,
      trail: [],
    },
    targetSiteId: 'cinderfly-drift',
    scanProgress: {},
    charted: {},
    scanned: {},
    landed: {},
    samples: {},
    systemsEntered: { [system.id]: true },
    routeProof: [system.id],
    upgrades: {},
    contracts: {},
    contractStage: {},
    commendations: {},
    metrics: {
      charted: 0,
      chartTag: {},
      chartSystem: {},
      chartSite: {},
      chartDanger45: 0,
      caches: 0,
      samples: 0,
      azuriteEarned: 0,
      homecoming: 0,
      docked: 0,
      jumps: 0,
    },
    log: [],
    notices: [],
    particles: [],
    surface: null,
    end: null,
    captureMode: null,
  };
}

export function currentSystem(state) {
  return systemById(state.systemId);
}

export function addLog(state, title, text, tone = 'info') {
  state.log.unshift({ day: state.day, title, text, tone });
  if (state.log.length > 28) state.log.length = 28;
}

export function notice(state, text, tone = 'info') {
  state.notices.push({ text, tone, age: 0 });
  if (state.notices.length > 5) state.notices.shift();
}

export function spendAzurite(state, amount) {
  if (state.azurite < amount) return false;
  state.azurite -= amount;
  return true;
}

export function earn(state, reward, reason = 'survey value') {
  const data = Math.round(reward.data ?? 0);
  const azurite = Math.round(reward.azurite ?? 0);
  if (data) state.data += data;
  if (azurite) {
    state.azurite += azurite;
    state.metrics.azuriteEarned += azurite;
  }
  if (data || azurite) {
    notice(state, `+${data} data  +${azurite} azurite — ${reason}`, 'reward');
  }
}

export function siteRuntime(system, site, time = 0) {
  const slow = (site.radius % 7) * 0.00018;
  const wobble = Math.sin(time * slow + site.x * 0.013) * 5;
  return {
    ...site,
    systemId: system.id,
    x: site.x + Math.cos(time * slow) * wobble,
    y: site.y + Math.sin(time * slow * 0.8) * wobble,
  };
}

export function activeSites(state) {
  const system = currentSystem(state);
  return system.sites.map((site) => siteRuntime(system, site, state.time));
}

export function findActiveSite(state, id) {
  return activeSites(state).find((site) => site.id === id) ?? null;
}

export function nearestSite(state, maxDistance = Infinity) {
  let best = null;
  let bestDistance = maxDistance;
  for (const site of activeSites(state)) {
    const d = Math.hypot(site.x - state.ship.x, site.y - state.ship.y);
    if (d < bestDistance) {
      best = site;
      bestDistance = d;
    }
  }
  return best ? { site: best, distance: bestDistance } : null;
}

export function enterSystem(state, systemId, routeCostDays = 0) {
  state.systemId = systemId;
  state.systemsEntered[systemId] = true;
  state.routeProof.push(systemId);
  state.day += routeCostDays;
  state.ship.x = -700;
  state.ship.y = 280;
  state.ship.vx = 95;
  state.ship.vy = -25;
  state.ship.angle = -0.25;
  state.ship.trail.length = 0;
  state.targetSiteId = null;
  const system = systemById(systemId);
  addLog(state, `Entered ${system.name}`, system.briefing, 'route');
}

export function beginExpedition(state) {
  state.mode = 'space';
  state.overlay = null;
  if (state.log.length === 0) {
    addLog(
      state,
      'Expedition brief opened',
      `Ink ${CAMPAIGN.requiredPhenomena} phenomena and return to Ilex Anchorage before ${formatDay(CAMPAIGN.days)}.`,
      'brief',
    );
    addLog(
      state,
      'Sable Kite launched',
      'The green pier lamps shrink behind the skiff. Every contact ahead is unpaid, unproven and waiting.',
      'launch',
    );
  }
}
