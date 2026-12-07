import { CAMPAIGN } from '../config.js';
import { addLog } from './state.js';
import { contractCompletionCount, upgradeCount, commendationCount, evaluateCommendations } from './progression.js';

export function finishExpedition(state, outcome, reason) {
  if (state.mode === 'end') return;
  state.metrics.homecoming = outcome === 'success' ? 1 : state.metrics.homecoming;
  evaluateCommendations(state);
  state.mode = 'end';
  state.overlay = null;
  state.end = {
    outcome,
    reason,
    day: state.day,
    charted: state.metrics.charted,
    contracts: contractCompletionCount(state),
    upgrades: upgradeCount(state),
    commendations: commendationCount(state),
    azurite: state.azurite,
    data: state.data,
    distance: state.metrics.jumps * 2380 + Math.round(state.time * 18),
  };
  addLog(state, outcome === 'success' ? 'The atlas comes home' : 'The expedition closes', reason, outcome === 'success' ? 'home' : 'warning');
}

export function checkExpeditionFailure(state) {
  if (state.hull <= 0) {
    finishExpedition(state, 'lost', 'The Sable Kite breaks open in the dark. The recovered buoy carries only a fragment of the atlas.');
    return true;
  }
  if (state.day >= CAMPAIGN.days) {
    finishExpedition(state, 'late', 'The long dark reaches Ilex before the atlas does. The harbor closes its ledgers with the route still incomplete.');
    return true;
  }
  return false;
}

export function tryHomecoming(state) {
  if (state.metrics.charted >= CAMPAIGN.requiredPhenomena) {
    finishExpedition(state, 'success', `${state.metrics.charted} phenomena reach Ilex Anchorage before the long dark; every lamp on the pier is lit as the log is read aloud.`);
    return true;
  }
  return false;
}
