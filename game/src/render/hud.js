import { CAMPAIGN, COLORS } from '../config.js';
import { CONTRACTS } from '../data/campaign.js';
import { activeSites } from '../model/state.js';
import { worldToScreen } from '../model/flight.js';
import { contractProgress, contractCompletionCount, upgradeCount, commendationCount } from '../model/progression.js';
import { clamp, drawTextLines } from '../utils.js';
import { bar, bodyText, button, label, panel, pill, setFont, valueText } from './canvas-tools.js';

function resourceChip(ctx, x, labelText, value, max, color) {
  panel(ctx, x, 7, 88, 45, { radius: 5, fill: 'rgba(4,18,27,0.9)', stroke: color, topLine: false, lineWidth: 1.2 });
  label(ctx, labelText, x + 8, 20, color, 9);
  valueText(ctx, max ? `${Math.ceil(value)}/${max}` : Math.floor(value).toLocaleString('en-US'), x + 8, 43, color === COLORS.coral && value < 25 ? COLORS.coral : COLORS.bone, 17);
  if (max) bar(ctx, x + 7, 47, 74, 3, value / max, color);
}

function renderTopBar(ctx, state, hotspots) {
  ctx.save();
  ctx.fillStyle = 'rgba(1,7,12,0.90)';
  ctx.fillRect(0, 0, 1280, 60);
  ctx.strokeStyle = 'rgba(103,228,215,0.28)';
  ctx.beginPath();
  ctx.moveTo(0, 59);
  ctx.lineTo(1280, 59);
  ctx.stroke();

  setFont(ctx, 18, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText('AZURITE MERIDIAN', 14, 24);
  label(ctx, 'SABLE KITE SURVEY', 16, 44, COLORS.verdigris, 9);

  resourceChip(ctx, 214, 'fuel', state.fuel, state.maxFuel, COLORS.amber);
  resourceChip(ctx, 308, 'hull', state.hull, state.maxHull, COLORS.coral);
  resourceChip(ctx, 402, 'stores', state.stores, state.maxStores, COLORS.verdigris);
  resourceChip(ctx, 496, 'azurite', state.azurite, 0, COLORS.amber);
  resourceChip(ctx, 590, 'data', state.data, 0, COLORS.azurite);

  valueText(ctx, `${state.metrics.charted}/40 PHENOMENA`, 807, 24, COLORS.amber, 19, 'center');
  label(ctx, `${contractCompletionCount(state)}/9 contracts · ${upgradeCount(state)}/8 refits · ${commendationCount(state)}/8 honors`, 807, 45, COLORS.muted, 9);

  button(ctx, hotspots, 'open-chart', 'CHART', 956, 12, 68, 34, { active: state.overlay === 'chart', size: 10 });
  button(ctx, hotspots, 'open-contracts', 'CONTRACTS', 1030, 12, 94, 34, { active: state.overlay === 'contracts', size: 9 });
  button(ctx, hotspots, 'open-journal', 'JOURNAL', 1130, 12, 72, 34, { active: state.overlay === 'journal', size: 9 });
  button(ctx, hotspots, 'open-refit', 'REFIT', 1208, 12, 58, 34, { active: state.overlay === 'refit', size: 9 });
  ctx.restore();
}

function renderExpeditionPanel(ctx, state) {
  panel(ctx, 12, 70, 240, 145, { accent: COLORS.amber });
  label(ctx, 'expedition position', 26, 94, COLORS.amber, 11);
  valueText(ctx, `${state.metrics.charted}/40 charted`, 26, 121, COLORS.bone, 21);
  const needed = Math.max(0, CAMPAIGN.requiredPhenomena - state.metrics.charted);
  bodyText(ctx, needed ? `${needed} more to close the atlas` : 'atlas complete — return home', 26, 143, needed ? COLORS.muted : COLORS.verdigris, 12);
  bodyText(ctx, `home by day ${CAMPAIGN.days} · ${(CAMPAIGN.days - state.day).toFixed(1)}d left`, 26, 163, COLORS.ink, 11);
  bar(ctx, 26, 174, 204, 8, state.metrics.charted / CAMPAIGN.requiredPhenomena, COLORS.amber);
  label(ctx, `day ${state.day.toFixed(1)} / ${CAMPAIGN.days}`, 26, 202, COLORS.verdigris, 10);
}

function renderContractsPanel(ctx, state) {
  panel(ctx, 12, 225, 240, 184, { accent: COLORS.amberDim });
  label(ctx, 'active contracts', 26, 249, COLORS.amber, 11);
  let y = 272;
  let shown = 0;
  for (const contract of CONTRACTS) {
    const progress = contractProgress(state, contract);
    if (progress.complete || shown >= 3) continue;
    shown += 1;
    bodyText(ctx, contract.name, 26, y, COLORS.bone, 12);
    label(ctx, progress.stage.label, 26, y + 15, COLORS.muted, 8);
    bar(ctx, 26, y + 22, 128, 5, progress.value / progress.stage.count, COLORS.verdigris);
    valueText(ctx, `${Math.floor(progress.value)}/${progress.stage.count}`, 205, y + 27, COLORS.verdigris, 12, 'right');
    y += 45;
  }
  if (!shown) bodyText(ctx, `${contractCompletionCount(state)} contracts sealed`, 26, y, COLORS.verdigris, 12);
}

function renderLogPanel(ctx, state) {
  panel(ctx, 994, 70, 274, 250, { accent: COLORS.verdigris });
  label(ctx, 'expedition log · what was found', 1008, 94, COLORS.verdigris, 10);
  let y = 119;
  for (const entry of state.log.slice(0, 4)) {
    const color = entry.tone === 'warning' ? COLORS.coral : entry.tone === 'cache' || entry.tone === 'contract' ? COLORS.amber : COLORS.verdigris;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(1014, y - 4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, `day ${entry.day.toFixed(1)}`, 1025, y, COLORS.muted, 8);
    setFont(ctx, 12, 700);
    ctx.fillStyle = color;
    ctx.fillText(entry.title, 1025, y + 15);
    setFont(ctx, 10, 400, 'Verdana, sans-serif');
    ctx.fillStyle = COLORS.ink;
    const used = drawTextLines(ctx, entry.text, 1025, y + 30, 220, 12, 2);
    y += 44 + used * 8;
    if (y > 295) break;
  }
}

function renderCoreLoop(ctx) {
  panel(ctx, 366, 548, 548, 34, { radius: 17, fill: 'rgba(8,22,29,0.72)', stroke: 'rgba(229,183,94,0.45)', topLine: false });
  label(ctx, 'core loop', 386, 570, COLORS.amber, 10);
  const steps = ['FLY', 'SCAN', 'CHART', 'LAND', 'SAMPLE', 'LOG', 'REFIT'];
  let x = 470;
  setFont(ctx, 11, 700);
  for (let i = 0; i < steps.length; i++) {
    ctx.fillStyle = i === 1 ? COLORS.verdigris : COLORS.bone;
    ctx.fillText(steps[i], x, 570);
    x += ctx.measureText(steps[i]).width + 13;
    if (i < steps.length - 1) {
      ctx.fillStyle = COLORS.amber;
      ctx.fillText('→', x - 8, 570);
      x += 12;
    }
  }
}

function renderTargetPanel(ctx, state, target) {
  const x = 420;
  const y = 647;
  const w = 440;
  const h = 86;
  if (!target) {
    panel(ctx, x, y, w, h, { fill: 'rgba(4,18,27,0.76)' });
    label(ctx, 'no plotted contact', x + 18, y + 27, COLORS.muted, 11);
    bodyText(ctx, 'Click a contact or scan the nearest signature.', x + 18, y + 51, COLORS.ink, 13);
    return;
  }
  const progress = state.scanProgress[target.id] ?? 0;
  const charted = state.charted[target.id];
  const scanned = state.scanned[target.id];
  panel(ctx, x, y, w, h, { fill: 'rgba(4,18,27,0.84)', stroke: charted ? COLORS.amber : COLORS.verdigris });
  label(ctx, charted ? 'charted destination' : scanned ? 'resonance contact' : 'unresolved contact', x + 18, y + 23, charted ? COLORS.amber : COLORS.verdigris, 10);
  setFont(ctx, 19, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText(target.name, x + 18, y + 48);
  bodyText(ctx, `${target.biome} · danger ${target.danger} · ${charted ? 'press E/dock when close' : scanned ? 'close in · press E to chart' : 'hold SPACE to scan'}`, x + 18, y + 70, COLORS.muted, 11);
  bar(ctx, x + 285, y + 23, 125, 10, charted ? 1 : progress, charted ? COLORS.amber : COLORS.verdigris);
  valueText(ctx, charted ? 'INKED' : `${Math.round(progress * 100)}%`, x + 410, y + 55, charted ? COLORS.amber : COLORS.verdigris, 14, 'right');
}

function renderMiniMap(ctx, state, system) {
  const x = 1104;
  const y = 676;
  const w = 164;
  const h = 100;
  panel(ctx, x, y, w, h, { fill: 'rgba(4,18,27,0.72)', stroke: 'rgba(103,228,215,0.35)', topLine: false });
  label(ctx, 'drift position', x + 12, y + 18, COLORS.amber, 9);
  const cx = x + w / 2;
  const cy = y + 57;
  ctx.strokeStyle = 'rgba(103,228,215,0.18)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 54, 27, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = system.accent;
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const site of activeSites(state)) {
    const sx = cx + site.x / 1120 * 62;
    const sy = cy + site.y / 1120 * 35;
    ctx.fillStyle = state.charted[site.id] ? COLORS.amber : state.scanned[site.id] ? COLORS.verdigris : COLORS.faint;
    ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
  }
  const sp = worldToScreen(state, state.ship.x, state.ship.y);
  void sp;
  const sx = cx + state.ship.x / 1120 * 62;
  const sy = cy + state.ship.y / 1120 * 35;
  ctx.strokeStyle = COLORS.bone;
  ctx.strokeRect(sx - 3, sy - 3, 6, 6);
  label(ctx, system.name, cx, y + 94, COLORS.muted, 8);
  ctx.textAlign = 'left';
}

function renderNotices(ctx, state) {
  let y = 503;
  for (const item of state.notices.slice(-3)) {
    const alpha = clamp(1 - Math.max(0, item.age - 3.8) / 1.5, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    const color = item.tone === 'warning' ? COLORS.coral : item.tone === 'reward' || item.tone === 'contract' ? COLORS.amber : COLORS.verdigris;
    const w = Math.min(520, 170 + item.text.length * 5.6);
    panel(ctx, 640 - w / 2, y, w, 28, { radius: 14, fill: 'rgba(4,18,27,0.82)', stroke: color, topLine: false });
    label(ctx, item.text, 640 - w / 2 + 16, y + 19, color, 10);
    ctx.restore();
    y -= 34;
  }
}

function renderControls(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(1,7,12,0.72)';
  ctx.fillRect(0, 772, 1280, 28);
  setFont(ctx, 10, 700);
  ctx.fillStyle = 'rgba(217,231,231,0.58)';
  ctx.textAlign = 'center';
  ctx.fillText('W thrust · A/D turn · S brake · click plot course · SPACE scan · E inspect/dock · L rover · TAB chart · C contracts · J journal · R refit', 640, 790);
  ctx.restore();
}

export function renderHud(ctx, state, hotspots, system, target, surfaceMode = false) {
  renderTopBar(ctx, state, hotspots);
  renderLogPanel(ctx, state);
  renderNotices(ctx, state);
  if (surfaceMode) {
    ctx.save();
    ctx.fillStyle = 'rgba(1,7,12,0.72)';
    ctx.fillRect(0, 772, 1280, 28);
    ctx.font = '700 10px "Courier New", monospace';
    ctx.fillStyle = 'rgba(217,231,231,0.62)';
    ctx.textAlign = 'center';
    ctx.fillText('A/D drive rover · W hop · hold E drill sample seam · X winch back to the skiff', 640, 790);
    ctx.restore();
    return;
  }
  renderExpeditionPanel(ctx, state);
  renderContractsPanel(ctx, state);
  renderCoreLoop(ctx);
  renderTargetPanel(ctx, state, target);
  renderMiniMap(ctx, state, system);
  renderControls(ctx);
  if (state.ship.scanHeld) pill(ctx, 'RESONATOR LIVE', 548, 93, COLORS.verdigris);
}
