import { COMMENDATIONS, CONTRACTS, UPGRADES } from '../data/campaign.js';
import { addLog, earn, notice, spendAzurite } from './state.js';

export function upgradeRank(state, id) {
  return state.upgrades[id] ? 1 : 0;
}

export function scanRangeMultiplier(state) {
  return (state.upgrades['wideband-resonator'] ? 1.28 : 1) * (state.charted['mirror-reef'] ? 1.12 : 1);
}

export function scanSpeedMultiplier(state) {
  return (state.upgrades['wideband-resonator'] ? 1.24 : 1) * (state.charted['beached-horizon'] ? 1.15 : 1);
}

export function fuelUseMultiplier(state) {
  return state.upgrades['efficient-thrusters'] ? 0.78 : 1;
}

export function damageMultiplier(state) {
  return (state.upgrades['storm-vanes'] ? 0.6 : 1)
    * (state.upgrades['lattice-hull'] ? 0.82 : 1)
    * (state.charted['emberkrill-bloom'] ? 0.9 : 1);
}

export function dataMultiplier(state) {
  return state.upgrades.deepcharts ? 1.2 : 1;
}

export function sampleSpeedMultiplier(state) {
  return state.upgrades['survey-winch'] ? 1.35 : 1;
}

export function recalculateShipLimits(state) {
  state.maxFuel = 128 + (state.upgrades['efficient-thrusters'] ? 18 : 0) + (state.upgrades['reserve-tanks'] ? 30 : 0);
  state.maxHull = 100 + (state.upgrades['lattice-hull'] ? 30 : 0);
  state.maxStores = 24 + (state.upgrades['cold-larder'] ? 8 : 0);
  state.fuel = Math.min(state.fuel, state.maxFuel);
  state.hull = Math.min(state.hull, state.maxHull);
  state.stores = Math.min(state.stores, state.maxStores);
}

function metricValue(state, stage) {
  switch (stage.type) {
    case 'chartTag': return state.metrics.chartTag[stage.tag] ?? 0;
    case 'chartDanger': return state.metrics.chartDanger45 ?? 0;
    case 'enterSystem': return state.systemsEntered[stage.system] ? 1 : 0;
    case 'cache': return state.metrics.caches;
    case 'sample': return state.metrics.samples;
    case 'systems': return Object.keys(state.systemsEntered).length;
    case 'azuriteEarned': return state.metrics.azuriteEarned;
    case 'chartSystem': return state.metrics.chartSystem[stage.system] ?? 0;
    case 'chartSite': return state.metrics.chartSite[stage.site] ?? 0;
    case 'charted': return state.metrics.charted;
    case 'homecoming': return state.metrics.homecoming;
    default: return 0;
  }
}

export function contractProgress(state, contract) {
  const stageIndex = state.contractStage[contract.id] ?? 0;
  const complete = Boolean(state.contracts[contract.id]);
  const stage = contract.stages[Math.min(stageIndex, contract.stages.length - 1)];
  return {
    stageIndex,
    complete,
    stage,
    value: complete ? stage.count : Math.min(stage.count, metricValue(state, stage)),
  };
}

export function evaluateContracts(state) {
  for (const contract of CONTRACTS) {
    if (state.contracts[contract.id]) continue;
    let stageIndex = state.contractStage[contract.id] ?? 0;
    let advanced = false;
    while (stageIndex < contract.stages.length && metricValue(state, contract.stages[stageIndex]) >= contract.stages[stageIndex].count) {
      stageIndex += 1;
      advanced = true;
      if (stageIndex < contract.stages.length) {
        addLog(state, `${contract.name} stage ${stageIndex} sealed`, contract.stages[stageIndex - 1].label, 'contract');
      }
    }
    state.contractStage[contract.id] = stageIndex;
    if (stageIndex >= contract.stages.length) {
      state.contracts[contract.id] = true;
      earn(state, contract.reward, `${contract.name} sealed`);
      addLog(state, `${contract.name} sealed`, `${contract.patron} pays the expedition: ${contract.text}`, 'contract');
    } else if (advanced) {
      notice(state, `${contract.name}: stage ${stageIndex}/${contract.stages.length}`, 'contract');
    }
  }
}

function awardCommendation(state, id) {
  if (state.commendations[id]) return;
  const item = COMMENDATIONS.find((entry) => entry.id === id);
  if (!item) return;
  state.commendations[id] = true;
  notice(state, `commendation — ${item.name}`, 'commendation');
  addLog(state, `Commendation: ${item.name}`, item.text, 'commendation');
}

export function evaluateCommendations(state) {
  if (state.metrics.charted >= 1) awardCommendation(state, 'first-light');
  if (state.metrics.samples >= 1) awardCommendation(state, 'surface-dancer');
  if (state.systemsEntered.choir) awardCommendation(state, 'deep-jumper');
  if ((state.metrics.chartTag.storm ?? 0) >= 2) awardCommendation(state, 'stormreader');
  if (Object.keys(state.contracts).filter((key) => state.contracts[key]).length >= 3) awardCommendation(state, 'contract-hand');
  if (Object.keys(state.upgrades).filter((key) => state.upgrades[key]).length >= 4) awardCommendation(state, 'shipwright');
  if (state.charted['azurite-meridian']) awardCommendation(state, 'meridian-witness');
  if (state.metrics.homecoming) awardCommendation(state, 'homecoming');
}

export function registerChart(state, system, site) {
  if (state.charted[site.id]) return false;
  state.charted[site.id] = true;
  state.metrics.charted += 1;
  state.metrics.chartSystem[system.id] = (state.metrics.chartSystem[system.id] ?? 0) + 1;
  state.metrics.chartSite[site.id] = 1;
  if (site.kind === 'cache') state.metrics.caches += 1;
  if (site.danger >= 45) state.metrics.chartDanger45 += 1;
  for (const tag of site.tags ?? []) {
    state.metrics.chartTag[tag] = (state.metrics.chartTag[tag] ?? 0) + 1;
  }
  const reward = {
    data: Math.round((site.reward.data ?? 0) * dataMultiplier(state)),
    azurite: site.reward.azurite ?? 0,
  };
  earn(state, reward, `${site.name} charted`);
  addLog(state, `${site.name} charted`, site.text, site.kind === 'cache' ? 'cache' : 'discovery');
  state.modalSiteId = site.id;
  state.overlay = 'discovery';
  evaluateContracts(state);
  evaluateCommendations(state);
  return true;
}

export function registerSample(state, system, site, sampleName) {
  const key = `${site.id}:${sampleName}`;
  if (state.samples[key]) return false;
  state.samples[key] = true;
  state.metrics.samples += 1;
  const reward = {
    data: 24 + Math.round(site.danger * 0.45),
    azurite: 18 + Math.round(site.danger * 0.38),
  };
  earn(state, reward, `${sampleName} secured`);
  addLog(state, `${sampleName} secured`, `Rover sample from ${site.name}: ${site.consequence}`, 'sample');
  evaluateContracts(state);
  evaluateCommendations(state);
  return true;
}

export function buyUpgrade(state, upgradeId) {
  const upgrade = UPGRADES.find((item) => item.id === upgradeId);
  if (!upgrade || state.upgrades[upgrade.id]) return false;
  if (!spendAzurite(state, upgrade.cost)) {
    notice(state, `need ${upgrade.cost} azurite for ${upgrade.name}`, 'warning');
    return false;
  }
  state.upgrades[upgrade.id] = true;
  recalculateShipLimits(state);
  addLog(state, `${upgrade.name} installed`, upgrade.tagline, 'refit');
  notice(state, `${upgrade.name} installed`, 'refit');
  evaluateCommendations(state);
  return true;
}

export function contractCompletionCount(state) {
  return Object.values(state.contracts).filter(Boolean).length;
}

export function upgradeCount(state) {
  return Object.values(state.upgrades).filter(Boolean).length;
}

export function commendationCount(state) {
  return Object.values(state.commendations).filter(Boolean).length;
}

export function totalContractStages() {
  return CONTRACTS.reduce((sum, contract) => sum + contract.stages.length, 0);
}
