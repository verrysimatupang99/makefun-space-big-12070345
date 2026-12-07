import { CAMPAIGN, COLORS } from '../config.js';
import { ROUTES, STORM_FRONTS, SYSTEMS, routeBetween } from '../data/campaign.js';
import { contractCompletionCount, commendationCount, upgradeCount } from '../model/progression.js';
import { bodyText, button, dashedLine, drawDiamond, label, panel, setFont, valueText, bar } from './canvas-tools.js';

function nodePosition(system) {
  return {
    x: 78 + system.chart.x * 690,
    y: 142 + system.chart.y * 500,
  };
}

function drawRoute(ctx, state, a, b, fuel, days) {
  const sa = SYSTEMS.find((system) => system.id === a);
  const sb = SYSTEMS.find((system) => system.id === b);
  const pa = nodePosition(sa);
  const pb = nodePosition(sb);
  const active = state.systemId === a || state.systemId === b;
  const both = (state.systemId === a && b) || (state.systemId === b && a);
  const severe = fuel >= 17;
  dashedLine(ctx, pa.x, pa.y, pb.x, pb.y, severe ? 'rgba(255,102,95,0.48)' : 'rgba(229,183,94,0.42)', active ? 2.6 : 1.5, [8, 8]);
  if (both) {
    const mx = (pa.x + pb.x) / 2;
    const my = (pa.y + pb.y) / 2;
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    let nx = -dy / len;
    let ny = dx / len;
    if (ny > 0) {
      nx *= -1;
      ny *= -1;
    }
    const x = mx + nx * 30;
    const y = my + ny * 30;
    panel(ctx, x - 32, y - 10, 64, 20, { radius: 10, fill: 'rgba(12,29,35,0.95)', stroke: severe ? COLORS.coral : COLORS.amber, topLine: false });
    label(ctx, `${Math.ceil(fuel)}F · ${days.toFixed(1)}D`, x, y + 4, severe ? COLORS.coral : COLORS.amber, 7);
    ctx.textAlign = 'left';
  }
}

function drawSystemNode(ctx, state, hotspots, system) {
  const p = nodePosition(system);
  const current = system.id === state.systemId;
  const charted = system.sites.filter((site) => state.charted[site.id]).length;
  const unresolved = system.sites.length - charted;
  const radius = current ? 29 : 24;
  ctx.save();
  ctx.shadowColor = system.color;
  ctx.shadowBlur = current ? 24 : 9;
  drawDiamond(ctx, p.x, p.y, radius, current ? COLORS.amber : 'rgba(8,28,36,0.95)', system.color);
  ctx.shadowBlur = 0;
  drawDiamond(ctx, p.x, p.y, radius * 0.42, system.color, 'rgba(241,230,201,0.75)');
  if (current) {
    ctx.strokeStyle = COLORS.bone;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius + 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  setFont(ctx, 13, 700);
  ctx.fillStyle = COLORS.bone;
  ctx.textAlign = 'center';
  ctx.fillText(system.name, p.x, p.y + radius + 22);
  setFont(ctx, 9, 700);
  ctx.fillStyle = unresolved ? COLORS.muted : COLORS.verdigris;
  ctx.fillText(`${charted}/${system.sites.length} charted · danger ${system.danger}`, p.x, p.y + radius + 38);
  ctx.restore();
  hotspots.push({ id: `jump:${system.id}`, x: p.x - 34, y: p.y - 34, w: 68, h: 68, data: system.id });
}

function drawStormFronts(ctx) {
  for (const storm of STORM_FRONTS) {
    const x = 78 + storm.chart.x * 690;
    const y = 142 + storm.chart.y * 500;
    const r = storm.chart.radius * 690;
    ctx.save();
    ctx.strokeStyle = storm.color;
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = storm.color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = storm.color;
    ctx.font = '700 9px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(storm.name.toUpperCase(), x, y - r - 7);
    ctx.restore();
  }
}

function nearestUnresolved(state) {
  const rows = [];
  for (const system of SYSTEMS) {
    for (const site of system.sites) {
      if (!state.charted[site.id]) rows.push({ site, system });
    }
  }
  rows.sort((a, b) => (a.system.id === state.systemId ? -1 : 1) - (b.system.id === state.systemId ? -1 : 1) || a.site.danger - b.site.danger);
  return rows.slice(0, 7);
}

export function renderChartOverlay(ctx, state, hotspots) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,4,8,0.68)';
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 34, 62, 812, 672, { fill: 'rgba(5,20,29,0.96)', stroke: 'rgba(229,183,94,0.65)', accent: COLORS.amber });
  panel(ctx, 858, 62, 410, 672, { fill: 'rgba(4,18,27,0.96)', stroke: 'rgba(103,228,215,0.55)' });

  setFont(ctx, 34, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText('The Open Atlas of the Meridian', 70, 112);
  label(ctx, '8 systems · 40 phenomena · 9 contracts/18 stages · 8 refits · 3 storm fronts', 72, 137, COLORS.amber, 11);
  bodyText(ctx, 'Click a linked seal to spend fuel, stores and days. Red routes are expensive; deeper systems hold richer scans and harsher surfaces.', 72, 158, COLORS.muted, 11);

  ctx.save();
  ctx.strokeStyle = 'rgba(103,228,215,0.06)';
  for (let r = 70; r < 390; r += 55) {
    ctx.beginPath();
    ctx.arc(430, 420, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    ctx.beginPath();
    ctx.moveTo(430, 420);
    ctx.lineTo(430 + Math.cos(a) * 390, 420 + Math.sin(a) * 390);
    ctx.stroke();
  }
  ctx.restore();

  drawStormFronts(ctx);
  for (const route of ROUTES) drawRoute(ctx, state, route[0], route[1], route[2], route[3]);
  for (const system of SYSTEMS) drawSystemNode(ctx, state, hotspots, system);

  label(ctx, 'expedition position', 884, 99, COLORS.verdigris, 11);
  const rows = [
    ['phenomena charted', `${state.metrics.charted}/40`, COLORS.bone],
    ['contracts sealed', `${contractCompletionCount(state)}/9`, COLORS.amber],
    ['refits installed', `${upgradeCount(state)}/8`, COLORS.verdigris],
    ['commendations', `${commendationCount(state)}/8`, COLORS.verdigris],
    ['campaign clock', `Day ${state.day.toFixed(1)} / ${CAMPAIGN.days}`, COLORS.amber],
  ];
  let y = 132;
  for (const [name, value, color] of rows) {
    label(ctx, name, 884, y, COLORS.muted, 9);
    valueText(ctx, value, 1238, y + 3, color, 17, 'right');
    y += 43;
  }
  label(ctx, 'required atlas progress', 884, y + 4, COLORS.muted, 9);
  bar(ctx, 884, y + 13, 340, 9, state.metrics.charted / CAMPAIGN.requiredPhenomena, COLORS.amber);

  y += 54;
  label(ctx, 'campaign rule', 884, y, COLORS.verdigris, 11);
  bodyText(ctx, `Chart at least ${CAMPAIGN.requiredPhenomena} phenomena, then dock at Ilex Anchorage`, 884, y + 24, COLORS.ink, 12);
  bodyText(ctx, `before Day ${CAMPAIGN.days}. Fuel buys distance. Days buy certainty.`, 884, y + 43, COLORS.ink, 12);
  bodyText(ctx, 'Every scan changes which route is worth the cost.', 884, y + 62, COLORS.ink, 12);

  y += 104;
  label(ctx, 'nearest unresolved contacts', 884, y, COLORS.verdigris, 11);
  y += 26;
  for (const row of nearestUnresolved(state)) {
    ctx.fillStyle = row.system.color;
    ctx.beginPath();
    ctx.arc(892, y - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    bodyText(ctx, row.site.name, 906, y, COLORS.bone, 11);
    bodyText(ctx, row.system.name, 1238, y, COLORS.muted, 10, 'right');
    y += 24;
  }

  button(ctx, hotspots, 'close-overlay', 'CLOSE', 1136, 674, 104, 38, { active: true });
  label(ctx, 'TAB / ESC close', 884, 697, COLORS.muted, 9);
  ctx.restore();
}
