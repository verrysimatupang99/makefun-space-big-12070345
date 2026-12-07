import { CAMPAIGN, COLORS } from '../config.js';
import { COMMENDATIONS, CONTRACTS, UPGRADES, siteById } from '../data/campaign.js';
import { contractProgress, upgradeCount, commendationCount, contractCompletionCount } from '../model/progression.js';
import { bodyText, button, drawDiamond, label, panel, pill, setFont, valueText, bar } from './canvas-tools.js';
import { drawTextLines } from '../utils.js';

function dim(ctx, alpha = 0.68) {
  ctx.fillStyle = `rgba(0,4,8,${alpha})`;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawDiscoveryGlyph(ctx, site, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = COLORS.verdigris;
  ctx.fillStyle = 'rgba(103,228,215,0.12)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.rotate(Math.PI / 5);
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawDiamond(ctx, 0, 0, size * 0.28, site.kind === 'cache' ? COLORS.azurite : COLORS.amber, COLORS.bone);
  ctx.restore();
}

export function renderDiscovery(ctx, state, hotspots) {
  const found = siteById(state.modalSiteId);
  if (!found) return;
  const { site, system } = found;
  dim(ctx, 0.52);
  panel(ctx, 224, 88, 832, 610, { fill: 'rgba(4,18,27,0.97)', stroke: COLORS.verdigris, accent: COLORS.amber });
  setFont(ctx, 38, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText(site.name, 270, 153);
  label(ctx, `${site.kind} · ${system.name} · danger ${site.danger}`, 272, 181, COLORS.verdigris, 11);
  button(ctx, hotspots, 'close-overlay', 'CLOSE', 924, 116, 96, 36);

  panel(ctx, 270, 214, 286, 286, { fill: 'rgba(8,23,31,0.82)', stroke: 'rgba(103,228,215,0.28)', topLine: false });
  drawDiscoveryGlyph(ctx, site, 413, 357, 86);
  bodyText(ctx, 'A shape returns before its explanation.', 413, 478, COLORS.muted, 11, 'center');

  label(ctx, 'chart complete', 596, 232, COLORS.verdigris, 11);
  bar(ctx, 596, 244, 382, 10, 1, COLORS.verdigris);
  setFont(ctx, 15, 400, 'Verdana, sans-serif');
  ctx.fillStyle = COLORS.ink;
  drawTextLines(ctx, site.text, 596, 292, 384, 23, 4);

  label(ctx, 'recovered survey value', 596, 402, COLORS.verdigris, 10);
  pill(ctx, `+${Math.round(site.reward.data ?? 0)} DATA`, 596, 419, COLORS.azurite);
  pill(ctx, `+${Math.round(site.reward.azurite ?? 0)} AZURITE`, 708, 419, COLORS.amber);

  label(ctx, 'what this changes next', 596, 479, COLORS.amber, 10);
  setFont(ctx, 13, 400, 'Verdana, sans-serif');
  ctx.fillStyle = COLORS.ink;
  drawTextLines(ctx, site.consequence, 596, 503, 384, 20, 4);

  button(ctx, hotspots, 'close-overlay', 'INK DESTINATION', 596, 610, 202, 44, { active: true });
  bodyText(ctx, 'The entry is now part of the expedition log.', 818, 637, COLORS.muted, 11);
}

export function renderContracts(ctx, state, hotspots) {
  dim(ctx);
  panel(ctx, 96, 70, 1088, 664, { fill: 'rgba(4,18,27,0.97)', stroke: COLORS.amber });
  setFont(ctx, 32, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText('The Nine Sortie Contracts', 136, 123);
  label(ctx, `${contractCompletionCount(state)} sealed · 18 stages total`, 138, 148, COLORS.amber, 11);
  button(ctx, hotspots, 'close-overlay', 'CLOSE', 1050, 96, 96, 36);

  let x = 136;
  let y = 178;
  CONTRACTS.forEach((contract, index) => {
    if (index === 5) { x = 660; y = 178; }
    if (index < 5) y = 178 + index * 102;
    else y = 178 + (index - 5) * 102;
    const progress = contractProgress(state, contract);
    panel(ctx, x, y, 468, 88, { fill: 'rgba(8,23,31,0.78)', stroke: progress.complete ? COLORS.amber : 'rgba(103,228,215,0.32)', topLine: false });
    label(ctx, progress.complete ? 'sealed contract' : `stage ${progress.stageIndex + 1}/${contract.stages.length}`, x + 16, y + 20, progress.complete ? COLORS.amber : COLORS.verdigris, 8);
    setFont(ctx, 15, 700, 'Georgia, serif');
    ctx.fillStyle = COLORS.bone;
    ctx.fillText(contract.name, x + 16, y + 42);
    bodyText(ctx, progress.stage.label, x + 16, y + 62, COLORS.muted, 10);
    bar(ctx, x + 16, y + 70, 280, 6, progress.value / progress.stage.count, progress.complete ? COLORS.amber : COLORS.verdigris);
    valueText(ctx, `${Math.floor(progress.value)}/${progress.stage.count}`, x + 438, y + 76, COLORS.verdigris, 12, 'right');
  });
}

export function renderJournal(ctx, state, hotspots) {
  dim(ctx);
  panel(ctx, 132, 62, 1016, 674, { fill: 'rgba(4,18,27,0.97)', stroke: COLORS.verdigris });
  setFont(ctx, 32, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText('Expedition Journal', 174, 116);
  label(ctx, 'what was found, in the order it mattered', 176, 141, COLORS.verdigris, 10);
  button(ctx, hotspots, 'close-overlay', 'CLOSE', 1016, 88, 96, 36);
  let y = 178;
  for (const entry of state.log.slice(0, 10)) {
    const color = entry.tone === 'warning' ? COLORS.coral : entry.tone === 'cache' || entry.tone === 'contract' ? COLORS.amber : COLORS.verdigris;
    label(ctx, `day ${entry.day.toFixed(1)}`, 174, y, COLORS.muted, 9);
    setFont(ctx, 14, 700);
    ctx.fillStyle = color;
    ctx.fillText(entry.title, 250, y);
    setFont(ctx, 11, 400, 'Verdana, sans-serif');
    ctx.fillStyle = COLORS.ink;
    drawTextLines(ctx, entry.text, 250, y + 18, 760, 15, 2);
    y += 52;
  }
}

export function renderRefit(ctx, state, hotspots) {
  dim(ctx);
  panel(ctx, 116, 70, 1048, 660, { fill: 'rgba(4,18,27,0.97)', stroke: COLORS.amber });
  setFont(ctx, 32, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText('Shipwright Refit Bench', 158, 123);
  label(ctx, `${state.azurite} azurite available · ${upgradeCount(state)}/8 installed`, 160, 148, COLORS.amber, 11);
  button(ctx, hotspots, 'close-overlay', 'CLOSE', 1030, 96, 96, 36);
  let y = 180;
  UPGRADES.forEach((upgrade, index) => {
    const x = index % 2 === 0 ? 158 : 650;
    if (index % 2 === 0 && index > 0) y += 118;
    const owned = state.upgrades[upgrade.id];
    panel(ctx, x, y, 452, 100, { fill: 'rgba(8,23,31,0.78)', stroke: owned ? COLORS.amber : 'rgba(103,228,215,0.32)', topLine: false });
    label(ctx, owned ? 'installed' : `${upgrade.cost} azurite`, x + 16, y + 21, owned ? COLORS.amber : COLORS.verdigris, 9);
    setFont(ctx, 17, 700, 'Georgia, serif');
    ctx.fillStyle = COLORS.bone;
    ctx.fillText(upgrade.name, x + 16, y + 47);
    bodyText(ctx, upgrade.tagline, x + 16, y + 67, COLORS.ink, 11);
    bodyText(ctx, upgrade.detail, x + 16, y + 86, COLORS.muted, 10);
    if (!owned) button(ctx, hotspots, `buy:${upgrade.id}`, 'INSTALL', x + 342, y + 16, 86, 28, { data: upgrade.id, size: 9 });
  });
}

export function renderTitle(ctx, state, hotspots) {
  ctx.fillStyle = COLORS.abyss;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.strokeStyle = 'rgba(103,228,215,0.11)';
  ctx.lineWidth = 1;
  for (let r = 70; r < 520; r += 52) {
    ctx.beginPath();
    ctx.arc(640, 420, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
    ctx.beginPath();
    ctx.moveTo(640, 420);
    ctx.lineTo(640 + Math.cos(a) * 530, 420 + Math.sin(a) * 530);
    ctx.stroke();
  }
  ctx.restore();

  drawDiscoveryGlyph(ctx, { kind: 'anomaly' }, 640, 328, 110);
  setFont(ctx, 58, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.textAlign = 'center';
  ctx.fillText('AZURITE MERIDIAN', 640, 505);
  setFont(ctx, 16, 700);
  ctx.fillStyle = COLORS.amber;
  ctx.fillText('A NINE-WEEK SURVEY OF THE THRENODY EXPANSE', 640, 538);
  bodyText(ctx, '8 systems · 40 phenomena · 9 contracts / 18 stages · 8 refits · 3 storm fronts', 640, 580, COLORS.verdigris, 14, 'center');
  bodyText(ctx, `Chart ${CAMPAIGN.requiredPhenomena} phenomena, keep the crew alive, and bring the atlas home before Day ${CAMPAIGN.days}.`, 640, 610, COLORS.ink, 13, 'center');
  button(ctx, hotspots, 'start-game', 'BEGIN THE SURVEY', 510, 646, 260, 48, { active: true, size: 12 });
  bodyText(ctx, 'keyboard + mouse · original procedural sound begins after input', 640, 727, COLORS.muted, 11, 'center');
  ctx.textAlign = 'left';
}

export function renderEnd(ctx, state, hotspots) {
  ctx.fillStyle = COLORS.abyss;
  ctx.fillRect(0, 0, 1280, 800);
  const end = state.end ?? { outcome: 'success', reason: '', charted: 0, contracts: 0, upgrades: 0, commendations: 0, azurite: 0, data: 0, distance: 0, day: state.day };
  panel(ctx, 138, 104, 1004, 600, { fill: 'rgba(4,18,27,0.95)', stroke: end.outcome === 'success' ? COLORS.verdigris : COLORS.coral });
  label(ctx, end.outcome === 'success' ? 'expedition complete' : 'expedition closed', 640, 151, end.outcome === 'success' ? COLORS.verdigris : COLORS.coral, 13);
  setFont(ctx, 42, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.textAlign = 'center';
  ctx.fillText(end.outcome === 'success' ? 'The Atlas Comes Home' : 'The Meridian Keeps Its Secret', 640, 203);
  setFont(ctx, 16, 700);
  ctx.fillStyle = COLORS.amber;
  ctx.fillText(`${end.charted} phenomena charted in ${end.day.toFixed(1)} days`, 640, 236);
  setFont(ctx, 13, 400, 'Verdana, sans-serif');
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'left';
  drawTextLines(ctx, end.reason, 314, 272, 652, 20, 3);
  ctx.textAlign = 'center';

  const stats = [
    ['phenomena', `${end.charted}/40`, COLORS.verdigris],
    ['contracts', `${end.contracts}/9`, COLORS.amber],
    ['refits', `${end.upgrades}/8`, COLORS.verdigris],
    ['honors', `${end.commendations}/8`, COLORS.verdigris],
    ['azurite', Math.round(end.azurite).toLocaleString('en-US'), COLORS.amber],
    ['data', Math.round(end.data).toLocaleString('en-US'), COLORS.azurite],
  ];
  stats.forEach(([name, value, color], index) => {
    const x = 198 + index * 148;
    panel(ctx, x, 340, 132, 72, { fill: 'rgba(8,23,31,0.78)', stroke: color, topLine: false });
    label(ctx, name, x + 66, 362, color, 9);
    valueText(ctx, value, x + 66, 393, COLORS.bone, 20, 'center');
  });

  label(ctx, 'route proof', 212, 470, COLORS.verdigris, 10);
  panel(ctx, 198, 486, 884, 104, { fill: 'rgba(8,23,31,0.65)', stroke: 'rgba(103,228,215,0.28)', topLine: false });
  const route = state.routeProof.slice(-9);
  route.forEach((systemId, index) => {
    const x = 258 + index * 86;
    const y = 536 + Math.sin(index * 1.7) * 15;
    if (index > 0) {
      const px = 258 + (index - 1) * 86;
      const py = 536 + Math.sin((index - 1) * 1.7) * 15;
      ctx.strokeStyle = 'rgba(229,183,94,0.52)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.fillStyle = index === route.length - 1 ? COLORS.amber : COLORS.verdigris;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, systemId, x, y + 28, COLORS.muted, 7);
    ctx.textAlign = 'left';
  });

  label(ctx, 'latest commendations', 212, 628, COLORS.amber, 10);
  const honors = COMMENDATIONS.filter((item) => state.commendations[item.id]).map((item) => item.name).join(' · ') || 'none yet';
  bodyText(ctx, honors, 212, 654, COLORS.ink, 13);
  button(ctx, hotspots, 'restart-game', 'NEW EXPEDITION', 444, 668, 190, 42, { active: true });
  button(ctx, hotspots, 'title-screen', 'TITLE SCREEN', 654, 668, 174, 42, {});
  ctx.textAlign = 'left';
}

export function renderOverlay(ctx, state, hotspots) {
  if (state.overlay === 'discovery') renderDiscovery(ctx, state, hotspots);
  else if (state.overlay === 'contracts') renderContracts(ctx, state, hotspots);
  else if (state.overlay === 'journal') renderJournal(ctx, state, hotspots);
  else if (state.overlay === 'refit') renderRefit(ctx, state, hotspots);
}
