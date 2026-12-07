import { SYSTEMS, siteById } from './data/campaign.js';
import { beginSurfaceSortie, terrainHeight } from './model/surface.js';
import { createCampaign } from './model/state.js';
import { finishExpedition } from './model/outcome.js';

function seedChart(state, id) {
  const found = siteById(id);
  if (!found) return;
  state.scanned[id] = true;
  state.scanProgress[id] = 1;
  state.charted[id] = true;
  state.metrics.charted += 1;
  state.metrics.caches += found.site.kind === 'cache' ? 1 : 0;
  state.metrics.chartSystem[found.system.id] = (state.metrics.chartSystem[found.system.id] ?? 0) + 1;
  state.metrics.chartSite[id] = 1;
  if (found.site.danger >= 45) state.metrics.chartDanger45 += 1;
  for (const tag of found.site.tags ?? []) state.metrics.chartTag[tag] = (state.metrics.chartTag[tag] ?? 0) + 1;
}

function seedExpedition(state, ids) {
  for (const id of ids) seedChart(state, id);
  state.metrics.samples = 3;
  state.metrics.azuriteEarned = 540;
  state.metrics.jumps = 5;
  state.systemsEntered = { ilex: true, opaline: true, cinnabar: true, thistle: true, reliquary: true };
  state.routeProof = ['ilex', 'opaline', 'ilex', 'cinnabar', 'thistle', 'reliquary', 'cinnabar'];
  state.contracts['bluewake-census'] = true;
  state.contractStage['bluewake-census'] = 2;
  state.contractStage['practical-hunger'] = 1;
  state.contractStage['cartographers-wager'] = 1;
  state.upgrades['wideband-resonator'] = true;
  state.upgrades['storm-vanes'] = true;
  state.commendations['first-light'] = true;
  state.commendations['surface-dancer'] = true;
  state.commendations['stormreader'] = true;
  state.day = 31.6;
  state.time = 216;
  state.fuel = 86;
  state.maxFuel = 128;
  state.hull = 78;
  state.stores = 15;
  state.azurite = 522;
  state.data = 164;
  state.overlay = null;
  state.modalSiteId = null;
  state.log = [
    { day: 31.6, title: 'Emberkrill Bloom charted', text: 'Heat-fed plankton moved away from lightning seconds before the strike; the living storm alarm is now inked.', tone: 'discovery' },
    { day: 31.4, title: 'Brassglass vein secured', text: 'Rover glass sample sealed through the winch. +24 data, +31 azurite.', tone: 'sample' },
    { day: 31.2, title: 'Kettle scan resolved', text: 'Red static makes a sound like cutlery being sharpened inside the hull.', tone: 'scan' },
    { day: 30.8, title: 'Red Static Weatherline advanced', text: 'The insurance office accepts the first storm chart and asks for danger-rated proof.', tone: 'contract' },
  ];
}

const COVER_CHARTS = [
  'anchorage-spindle', 'gullwing-shoal', 'mossbright-moonlet', 'copper-rain-buoy',
  'mirror-reef', 'brine-comet', 'nacre-larder', 'red-static-kettle', 'emberkrill-bloom',
  'orchard-of-spines', 'pollen-serpent', 'cartographers-orrery', 'tithe-vault', 'greenhouse-arcology',
];

function coverScenario(state) {
  seedExpedition(state, COVER_CHARTS);
  state.mode = 'space';
  state.systemId = 'cinnabar';
  state.ship.x = -100;
  state.ship.y = 160;
  state.ship.vx = 42;
  state.ship.vy = -30;
  state.ship.angle = -1.18;
  state.ship.scanHeld = true;
  state.ship.scanPulse = 0.78;
  state.targetSiteId = 'brassglass-caldera';
  state.scanProgress['brassglass-caldera'] = 0.72;
  for (let i = 0; i < 24; i++) {
    state.ship.trail.push({ x: -100 - i * 8, y: 160 + i * 5, age: i / 24 });
  }
  state.captureMode = 'cover';
}

function surfaceScenario(state) {
  seedExpedition(state, COVER_CHARTS);
  const system = SYSTEMS.find((item) => item.id === 'cinnabar');
  const site = system.sites.find((item) => item.id === 'brassglass-caldera');
  beginSurfaceSortie(state, system, site);
  state.mode = 'surface';
  state.surface.rover.x = 1000;
  state.surface.rover.y = terrainHeight(site, 1000) - 30;
  state.surface.cameraX = 520;
  state.surface.extracting = 1.28;
  state.surface.samples[0].taken = true;
  state.log.unshift({ day: 31.7, title: 'Rover down on Brassglass Caldera', text: 'Thermal vents nearby; brassglass veins marked by the survey winch.', tone: 'surface' });
  state.captureMode = 'surface';
}

function chartScenario(state) {
  seedExpedition(state, COVER_CHARTS);
  state.mode = 'space';
  state.systemId = 'cinnabar';
  state.overlay = 'chart';
  state.captureMode = 'chart';
}

function endScenario(state) {
  const ids = [
    ...COVER_CHARTS,
    'winter-aerarium', 'opal-undertow', 'ashpay-vault', 'salamander-forge', 'loamwhale-nest',
    'bell-of-vacuum', 'processional-masks', 'choir-reliquary', 'splintered-lens', 'quartz-menagerie',
    'azurite-motherlode', 'ribcage-continent', 'lanternfish-cathedral', 'listening-gate', 'starless-orchard', 'azurite-meridian',
  ];
  seedExpedition(state, ids);
  state.day = 49.6;
  state.metrics.charted = ids.length;
  state.metrics.samples = 7;
  state.metrics.azuriteEarned = 1180;
  state.metrics.jumps = 8;
  state.systemsEntered.choir = true;
  state.systemsEntered.glasswound = true;
  state.systemsEntered.midden = true;
  state.routeProof = ['ilex', 'opaline', 'cinnabar', 'thistle', 'reliquary', 'glasswound', 'midden', 'choir', 'reliquary', 'ilex'];
  state.azurite = 1040;
  state.data = 934;
  state.mode = 'space';
  finishExpedition(state, 'success', `${ids.length} phenomena reach Ilex Anchorage before the long dark; every lamp on the pier is lit as the log is read aloud.`);
  state.captureMode = 'end';
}

export function applyDemoScenario(state, name) {
  if (!name) return state;
  if (name === 'cover') coverScenario(state);
  if (name === 'surface') surfaceScenario(state);
  if (name === 'chart') chartScenario(state);
  if (name === 'end') endScenario(state);
  return state;
}

export function createDemoState() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const state = createCampaign();
  return applyDemoScenario(state, shot);
}
