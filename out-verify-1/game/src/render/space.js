import { COLORS, FLIGHT } from '../config.js';
import { activeSites, currentSystem } from '../model/state.js';
import { hazardsForSystem } from '../model/hazards.js';
import { cameraFor, worldToScreen } from '../model/flight.js';
import { clamp, randomFor } from '../utils.js';
import { dashedLine, drawDiamond, glowCircle, setFont } from './canvas-tools.js';

function mod(value, size) {
  return ((value % size) + size) % size;
}

function drawStarfield(ctx, state, system) {
  ctx.fillStyle = COLORS.abyss;
  ctx.fillRect(0, 0, 1280, 800);
  const camera = cameraFor(state);
  for (let layer = 0; layer < 3; layer++) {
    const random = randomFor(`${system.id}-stars-${layer}`);
    const parallax = [0.08, 0.18, 0.34][layer];
    const count = [90, 70, 45][layer];
    const size = [1, 1.4, 2.1][layer];
    for (let i = 0; i < count; i++) {
      const baseX = random() * 1500;
      const baseY = random() * 980;
      const x = mod(baseX - camera.x * parallax, 1400) - 60;
      const y = mod(baseY - camera.y * parallax, 900) - 50;
      const twinkle = 0.45 + 0.55 * Math.sin(state.time * (0.4 + random()) + i);
      ctx.globalAlpha = (0.28 + layer * 0.16) * twinkle;
      ctx.fillStyle = layer === 2 ? COLORS.bone : '#9cc8cf';
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.globalAlpha = 1;
}

function drawNebula(ctx, state, system) {
  const camera = cameraFor(state);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let band = 0; band < 4; band++) {
    const yBase = 145 + band * 138 + Math.sin(state.time * 0.05 + band) * 12 - camera.y * 0.018 * (band + 1);
    ctx.beginPath();
    ctx.moveTo(-80, yBase);
    ctx.bezierCurveTo(260, yBase - 105 + band * 22, 570, yBase + 105 - band * 12, 1360, yBase - 30);
    ctx.lineWidth = 64 + band * 20;
    ctx.strokeStyle = system.nebula;
    ctx.globalAlpha = 0.08 + band * 0.018;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = system.color;
    ctx.globalAlpha = 0.045;
    ctx.stroke();
  }
  ctx.restore();
}

function drawOrbitRings(ctx, state, system) {
  const center = worldToScreen(state, 0, 0);
  const camera = cameraFor(state);
  ctx.save();
  ctx.strokeStyle = 'rgba(103,228,215,0.10)';
  ctx.lineWidth = 1;
  for (const radius of [260, 460, 670, 890]) {
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, radius * camera.scale, radius * camera.scale * 0.82, -0.12, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCentralStar(ctx, state, system) {
  const p = worldToScreen(state, 0, 0);
  const radius = 82 * cameraFor(state).scale;
  if (p.x < -180 || p.x > 1460 || p.y < -180 || p.y > 980) return;
  glowCircle(ctx, p.x, p.y, radius * 4.4, system.accent, 0.20);
  const gradient = ctx.createRadialGradient(p.x - radius * 0.25, p.y - radius * 0.28, 2, p.x, p.y, radius);
  gradient.addColorStop(0, '#fff5c7');
  gradient.addColorStop(0.42, system.accent);
  gradient.addColorStop(1, '#7e2f26');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,222,150,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + state.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(a) * radius * 1.12, p.y + Math.sin(a) * radius * 1.12);
    ctx.lineTo(p.x + Math.cos(a) * radius * (1.32 + (i % 3) * 0.1), p.y + Math.sin(a) * radius * (1.32 + (i % 3) * 0.1));
    ctx.stroke();
  }
}

function drawHazards(ctx, state, system) {
  for (const zone of hazardsForSystem(system, state.time)) {
    const p = worldToScreen(state, zone.x, zone.y);
    const scale = cameraFor(state).scale;
    const rx = zone.rx * scale;
    const ry = zone.ry * scale;
    if (p.x < -rx - 100 || p.x > 1280 + rx + 100 || p.y < -ry - 100 || p.y > 800 + ry + 100) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(zone.angle);
    const dangerColor = zone.kind.includes('white') ? 'rgba(218,247,255,' : 'rgba(255,102,95,';
    ctx.fillStyle = `${dangerColor}${0.07 + zone.pulse * 0.035})`;
    ctx.strokeStyle = `${dangerColor}${0.44 + zone.pulse * 0.2})`;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = `${dangerColor}0.28)`;
    for (const inset of [0.68, 0.38]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * inset, ry * inset, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = `${dangerColor}0.62)`;
    ctx.lineWidth = 1.7;
    for (let i = -2; i <= 2; i++) {
      const x = i * rx * 0.28 + Math.sin(state.time * 4 + i) * 9;
      ctx.beginPath();
      ctx.moveTo(x - 16, -ry * 0.55);
      ctx.lineTo(x + 8, -ry * 0.14);
      ctx.lineTo(x - 6, ry * 0.12);
      ctx.lineTo(x + 18, ry * 0.58);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    setFont(ctx, 11, 700);
    ctx.fillStyle = zone.kind.includes('white') ? '#d8f3ff' : COLORS.coral;
    ctx.textAlign = 'center';
    ctx.fillText(zone.label.toUpperCase(), p.x, p.y - ry - 10);
    ctx.restore();
  }
}

function planetColors(site, system) {
  if (site.kind === 'planet') {
    if (site.tags?.includes('volcanic')) return ['#55251f', '#e07a55', '#ffd08a'];
    if (site.tags?.includes('crystal')) return ['#162d43', '#79c8e8', '#e6fbff'];
    if (site.tags?.includes('leviathan')) return ['#292335', '#8d79b8', '#d8cfff'];
    if (site.tags?.includes('meridian')) return ['#142b36', '#4fcac2', '#f1e6c9'];
    return ['#1d3228', system.color, '#e5e0b8'];
  }
  return ['#102530', system.color, system.accent];
}

function drawSiteBody(ctx, state, system, site, p, scale) {
  const scanned = state.scanned[site.id];
  const charted = state.charted[site.id];
  const radius = Math.max(15, site.radius * scale);
  const [dark, mid, light] = planetColors(site, system);
  const alpha = scanned || charted ? 1 : 0.78;
  ctx.save();
  ctx.globalAlpha = alpha;
  glowCircle(ctx, p.x, p.y, radius * 2.4, mid, charted ? 0.18 : 0.09);

  if (site.kind === 'planet' || site.kind === 'star') {
    const gradient = ctx.createRadialGradient(p.x - radius * 0.3, p.y - radius * 0.35, 1, p.x, p.y, radius);
    gradient.addColorStop(0, light);
    gradient.addColorStop(0.45, mid);
    gradient.addColorStop(1, dark);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 0.97, 0, Math.PI * 2);
    ctx.clip();
    const detailRandom = randomFor(`${site.id}-surface-detail`);
    if (site.tags?.includes('volcanic')) {
      ctx.strokeStyle = 'rgba(255,190,103,0.72)';
      ctx.lineWidth = Math.max(1, radius * 0.055);
      for (let i = 0; i < 6; i++) {
        const sx = p.x + (detailRandom() - 0.5) * radius * 1.35;
        const sy = p.y + (detailRandom() - 0.5) * radius * 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (detailRandom() - 0.5) * radius * 0.75, sy + radius * (0.16 + detailRandom() * 0.34));
        ctx.lineTo(sx + (detailRandom() - 0.5) * radius * 0.9, sy + radius * (0.42 + detailRandom() * 0.3));
        ctx.stroke();
      }
    } else if (site.tags?.includes('crystal')) {
      for (let i = 0; i < 7; i++) {
        const sx = p.x + (detailRandom() - 0.5) * radius * 1.5;
        const sy = p.y + (detailRandom() - 0.5) * radius * 1.35;
        const size = radius * (0.16 + detailRandom() * 0.18);
        ctx.fillStyle = i % 2 ? 'rgba(230,251,255,0.22)' : 'rgba(63,153,190,0.24)';
        ctx.beginPath();
        ctx.moveTo(sx, sy - size);
        ctx.lineTo(sx + size * 0.8, sy + size * 0.5);
        ctx.lineTo(sx - size * 0.65, sy + size * 0.55);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(9,24,25,0.28)';
      for (let i = 0; i < 5; i++) {
        const sx = p.x + (detailRandom() - 0.5) * radius * 1.3;
        const sy = p.y + (detailRandom() - 0.5) * radius * 1.2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, radius * (0.16 + detailRandom() * 0.18), radius * (0.07 + detailRandom() * 0.12), detailRandom() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(241,230,201,0.20)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(p.x + (detailRandom() - 0.5) * radius * 1.45, p.y + (detailRandom() - 0.5) * radius * 1.35, Math.max(1, radius * 0.025), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha *= 0.45;
    ctx.strokeStyle = dark;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + (i - 1.5) * radius * 0.28, radius * 0.78, radius * 0.13, 0.1, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = charted ? COLORS.amber : 'rgba(103,228,215,0.65)';
    ctx.lineWidth = charted ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.kind === 'station') {
    ctx.strokeStyle = charted ? COLORS.amber : mid;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x - radius * 0.95, p.y);
    ctx.lineTo(p.x + radius * 0.95, p.y);
    ctx.moveTo(p.x, p.y - radius * 0.95);
    ctx.lineTo(p.x, p.y + radius * 0.95);
    ctx.stroke();
    drawDiamond(ctx, p.x, p.y, radius * 0.36, dark, light);
  } else if (site.kind === 'cache') {
    drawDiamond(ctx, p.x, p.y, radius * 0.68, 'rgba(60,91,105,0.9)', charted ? COLORS.amber : COLORS.azurite);
    drawDiamond(ctx, p.x, p.y, radius * 0.34, COLORS.azurite, '#d7ecff');
  } else {
    ctx.strokeStyle = charted ? COLORS.amber : mid;
    ctx.lineWidth = 2.2;
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, radius * (0.55 + ring * 0.22), radius * (0.2 + ring * 0.12), state.time * 0.08 + ring * 0.7, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawDiamond(ctx, p.x, p.y, radius * 0.25, light, charted ? COLORS.bone : mid);
  }

  if (!scanned && !charted) {
    ctx.globalAlpha = 0.58;
    setFont(ctx, Math.max(13, radius * 0.42), 700);
    ctx.fillStyle = 'rgba(217,231,231,0.64)';
    ctx.textAlign = 'center';
    ctx.fillText('?', p.x + radius * 0.18, p.y + radius * 0.12);
  }
  ctx.restore();
}

function drawSites(ctx, state, system) {
  const scale = cameraFor(state).scale;
  const target = activeSites(state).find((site) => site.id === state.targetSiteId);
  for (const site of activeSites(state)) {
    const p = worldToScreen(state, site.x, site.y);
    const radius = site.radius * scale;
    if (p.x < -120 || p.x > 1400 || p.y < -120 || p.y > 920) continue;
    drawSiteBody(ctx, state, system, site, p, scale);

    const progress = state.scanProgress[site.id] ?? 0;
    if (!state.charted[site.id] && progress > 0) {
      ctx.save();
      ctx.strokeStyle = COLORS.verdigris;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.stroke();
      ctx.restore();
    }
    if (site.id === state.targetSiteId) {
      ctx.save();
      ctx.strokeStyle = COLORS.bone;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 18 + Math.sin(state.time * 4) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (state.charted[site.id]) {
      ctx.save();
      ctx.strokeStyle = 'rgba(229,183,94,0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const important = site.id === state.targetSiteId || state.scanned[site.id] || state.charted[site.id] || radius > 28;
    if (important && p.x > 235 && p.x < 990 && p.y > 70 && p.y < 720) {
      ctx.save();
      ctx.textAlign = 'center';
      setFont(ctx, 12, 700);
      ctx.fillStyle = state.charted[site.id] ? COLORS.amber : state.scanned[site.id] ? COLORS.verdigris : 'rgba(217,231,231,0.62)';
      ctx.fillText(site.name, p.x, p.y + radius + 22);
      setFont(ctx, 9, 700);
      ctx.fillStyle = state.charted[site.id] ? 'rgba(229,183,94,0.72)' : 'rgba(127,154,160,0.82)';
      ctx.fillText(state.charted[site.id] ? 'CHARTED' : state.scanned[site.id] ? `${site.kind.toUpperCase()} · D${site.danger}` : 'UNRESOLVED CONTACT', p.x, p.y + radius + 37);
      ctx.restore();
    }
  }
  return target;
}

function drawCourseVector(ctx, state, target) {
  if (!target) return;
  const shipP = worldToScreen(state, state.ship.x, state.ship.y);
  const targetP = worldToScreen(state, target.x, target.y);
  dashedLine(ctx, shipP.x, shipP.y, targetP.x, targetP.y, 'rgba(241,230,201,0.72)', 2, [10, 8]);
  const angle = Math.atan2(targetP.y - shipP.y, targetP.x - shipP.x);
  const distance = Math.hypot(targetP.x - shipP.x, targetP.y - shipP.y);
  ctx.save();
  ctx.strokeStyle = 'rgba(229,183,94,0.86)';
  ctx.fillStyle = 'rgba(229,183,94,0.95)';
  ctx.lineWidth = 2;
  for (let d = 70; d < distance - 35; d += 72) {
    const x = shipP.x + Math.cos(angle) * d;
    const y = shipP.y + Math.sin(angle) * d;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8);
    ctx.lineTo(x + Math.cos(angle + 2.55) * 7, y + Math.sin(angle + 2.55) * 7);
    ctx.lineTo(x + Math.cos(angle - 2.55) * 7, y + Math.sin(angle - 2.55) * 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawShip(ctx, state) {
  const p = worldToScreen(state, state.ship.x, state.ship.y);
  ctx.save();
  if (state.ship.trail.length > 2) {
    ctx.strokeStyle = 'rgba(103,228,215,0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    let first = true;
    for (const point of state.ship.trail) {
      const sp = worldToScreen(state, point.x, point.y);
      if (first) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
      first = false;
    }
    ctx.stroke();
  }
  ctx.translate(p.x, p.y);
  ctx.rotate(state.ship.angle + Math.PI / 2);
  const thrust = state.ship.thrusting ? 1 + Math.sin(state.time * 35) * 0.12 : 0;
  glowCircle(ctx, 0, 0, 64, '#67e4d7', 0.11);

  if (state.ship.thrusting) {
    ctx.save();
    const flame = 34 * thrust;
    const grad = ctx.createLinearGradient(0, 22, 0, 24 + flame);
    grad.addColorStop(0, '#e8fbff');
    grad.addColorStop(0.35, '#ffad62');
    grad.addColorStop(1, 'rgba(255,102,95,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.lineTo(0, 24 + flame);
    ctx.lineTo(8, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#0b2530';
  ctx.strokeStyle = COLORS.verdigris;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(13, -7);
  ctx.lineTo(25, 18);
  ctx.lineTo(8, 13);
  ctx.lineTo(0, 27);
  ctx.lineTo(-8, 13);
  ctx.lineTo(-25, 18);
  ctx.lineTo(-13, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = COLORS.amber;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(8, -7);
  ctx.lineTo(0, 3);
  ctx.lineTo(-8, -7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffe1a0';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#8df4ec';
  ctx.beginPath();
  ctx.ellipse(0, -8, 5, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(241,230,201,0.8)';
  ctx.beginPath();
  ctx.moveTo(-18, 12);
  ctx.lineTo(18, 12);
  ctx.stroke();
  ctx.restore();

  if (state.ship.scanPulse > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(103,228,215,${0.45 * state.ship.scanPulse})`;
    ctx.lineWidth = 2;
    const radius = 58 + (1 - state.ship.scanPulse) * 180;
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawParticles(ctx, state) {
  ctx.save();
  for (const particle of state.particles) {
    const p = worldToScreen(state, particle.x, particle.y);
    const alpha = clamp(1 - particle.age / particle.life, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, particle.size * (0.5 + alpha), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderSpaceWorld(ctx, state) {
  const system = currentSystem(state);
  drawStarfield(ctx, state, system);
  drawNebula(ctx, state, system);
  drawOrbitRings(ctx, state, system);
  drawCentralStar(ctx, state, system);
  drawHazards(ctx, state, system);
  const target = drawSites(ctx, state, system);
  drawCourseVector(ctx, state, target);
  drawParticles(ctx, state);
  drawShip(ctx, state);
  return { system, target };
}
