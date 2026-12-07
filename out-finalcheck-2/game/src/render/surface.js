import { COLORS, SURFACE } from '../config.js';
import { terrainHeight } from '../model/surface.js';
import { clamp, randomFor } from '../utils.js';
import { bar, bodyText, glowCircle, label, panel, setFont, valueText } from './canvas-tools.js';

function screenX(surface, x) {
  return x - surface.cameraX + 110;
}

function drawSky(ctx, state, surface) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 800);
  gradient.addColorStop(0, surface.sky);
  gradient.addColorStop(0.62, '#130f13');
  gradient.addColorStop(1, '#030507');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);

  const random = randomFor(`${surface.siteId}-sky`);
  for (let i = 0; i < 80; i++) {
    const x = (random() * 1600 - surface.cameraX * 0.06) % 1400;
    const y = random() * 370;
    ctx.globalAlpha = 0.18 + random() * 0.5;
    ctx.fillStyle = random() > 0.82 ? COLORS.amber : '#b9d5d7';
    ctx.fillRect((x + 1400) % 1400 - 60, y, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;

  const sunX = 940 - surface.cameraX * 0.04;
  const sunY = 150;
  glowCircle(ctx, sunX, sunY, 138, '#ff8b78', 0.22);
  const sunGrad = ctx.createRadialGradient(sunX - 12, sunY - 18, 2, sunX, sunY, 54);
  sunGrad.addColorStop(0, '#ffe1d1');
  sunGrad.addColorStop(1, '#d95c68');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, 390 + layer * 58);
    for (let sx = -20; sx <= 1300; sx += 40) {
      const wx = sx + surface.cameraX * (0.12 + layer * 0.09);
      const y = 388 + layer * 60 + Math.sin(wx * 0.005 + layer) * 28 + Math.sin(wx * 0.017) * 7;
      ctx.lineTo(sx, y);
    }
    ctx.lineTo(1300, 800);
    ctx.lineTo(0, 800);
    ctx.closePath();
    ctx.fillStyle = [`${surface.sky}cc`, 'rgba(24,28,31,0.62)', 'rgba(14,17,20,0.82)'][layer];
    ctx.fill();
  }

  if (surface.flora === 'obsidian' || surface.flora === 'crystal') {
    const volcanic = surface.flora === 'obsidian';
    const glowX = 920 - surface.cameraX * 0.08;
    const glowY = 430;
    glowCircle(ctx, glowX, glowY, 190, volcanic ? '#ff714f' : '#67e4d7', volcanic ? 0.18 : 0.11);
    ctx.save();
    ctx.globalAlpha = volcanic ? 0.34 : 0.22;
    ctx.strokeStyle = volcanic ? '#ff9b62' : '#9eefff';
    ctx.lineWidth = 3;
    for (let plume = 0; plume < 3; plume++) {
      const baseX = glowX - 54 + plume * 48;
      ctx.beginPath();
      ctx.moveTo(baseX, glowY - 8);
      ctx.bezierCurveTo(baseX - 28, glowY - 82, baseX + 30, glowY - 126, baseX - 8, glowY - 190 - plume * 16);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = volcanic ? '#1a0c0d' : '#071c22';
    ctx.beginPath();
    ctx.moveTo(glowX - 150, glowY + 4);
    ctx.lineTo(glowX - 78, glowY - 34);
    ctx.lineTo(glowX - 12, glowY - 12);
    ctx.lineTo(glowX + 64, glowY - 44);
    ctx.lineTo(glowX + 148, glowY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const ash = randomFor(`${surface.siteId}-ash-weather`);
  ctx.save();
  for (let i = 0; i < 54; i++) {
    const x = (ash() * 1500 - surface.cameraX * (0.18 + ash() * 0.18) + state.time * (6 + ash() * 12)) % 1400 - 60;
    const y = 70 + ash() * 420;
    const len = 8 + ash() * 24;
    ctx.globalAlpha = 0.10 + ash() * 0.22;
    ctx.strokeStyle = ash() > 0.72 ? COLORS.amber : '#7d4b3d';
    ctx.lineWidth = ash() > 0.72 ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - len, y + len * 0.32);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTerrain(ctx, surface) {
  ctx.beginPath();
  ctx.moveTo(0, 800);
  for (let sx = -20; sx <= 1300; sx += 12) {
    const wx = sx + surface.cameraX - 110;
    ctx.lineTo(sx, terrainHeight({ id: surface.siteId }, wx));
  }
  ctx.lineTo(1300, 800);
  ctx.closePath();
  ctx.fillStyle = surface.ground;
  ctx.fill();
  ctx.strokeStyle = 'rgba(241,230,201,0.30)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#000';
  for (let line = 0; line < 6; line++) {
    ctx.beginPath();
    for (let sx = 0; sx <= 1280; sx += 28) {
      const wx = sx + surface.cameraX - 110;
      const y = terrainHeight({ id: surface.siteId }, wx) + 16 + line * 18 + Math.sin(wx * 0.02 + line) * 4;
      if (sx === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  if (surface.flora === 'obsidian' || surface.flora === 'crystal') {
    const cracks = randomFor(`${surface.siteId}-ground-cracks`);
    ctx.save();
    ctx.strokeStyle = surface.flora === 'obsidian' ? 'rgba(255,127,78,0.48)' : 'rgba(167,232,255,0.38)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 18; i++) {
      const wx = cracks() * SURFACE.width;
      const sx = screenX(surface, wx);
      if (sx < -60 || sx > 1340) continue;
      const gy = terrainHeight({ id: surface.siteId }, wx);
      ctx.beginPath();
      ctx.moveTo(sx - 20 * cracks(), gy + 8 + cracks() * 34);
      ctx.lineTo(sx + 8, gy + 15 + cracks() * 28);
      ctx.lineTo(sx + 26 * cracks(), gy + 22 + cracks() * 24);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawFlora(ctx, surface) {
  const random = randomFor(`${surface.siteId}-flora`);
  for (let i = 0; i < 42; i++) {
    const wx = 80 + random() * (SURFACE.width - 160);
    const sx = screenX(surface, wx);
    if (sx < -80 || sx > 1360) continue;
    const gy = terrainHeight({ id: surface.siteId }, wx);
    const size = 18 + random() * 34;
    ctx.save();
    ctx.translate(sx, gy);
    if (surface.flora === 'orchard' || surface.flora === 'starless') {
      ctx.strokeStyle = surface.flora === 'orchard' ? '#1c120f' : '#07090d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-5, -size * 0.6, 5, -size);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(103,228,215,0.22)';
      ctx.beginPath();
      ctx.arc(5, -size, size * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      for (let f = 0; f < 4; f++) {
        ctx.fillStyle = surface.flora === 'orchard' ? '#ff7898' : '#f5d47a';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(5 + Math.cos(f * 2.1) * size * 0.35, -size + Math.sin(f * 2.1) * size * 0.25, 4 + random() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (surface.flora === 'crystal' || surface.flora === 'obsidian') {
      ctx.fillStyle = surface.flora === 'crystal' ? 'rgba(141,218,239,0.42)' : 'rgba(20,14,15,0.8)';
      for (let shard = 0; shard < 3; shard++) {
        ctx.beginPath();
        ctx.moveTo(-10 + shard * 9, 0);
        ctx.lineTo(-2 + shard * 8, -size * (0.65 + shard * 0.18));
        ctx.lineTo(6 + shard * 8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = surface.flora === 'crystal' ? '#bdefff' : '#a54d37';
        ctx.stroke();
      }
    } else if (surface.flora === 'bones' || surface.flora === 'cathedral') {
      ctx.strokeStyle = surface.flora === 'bones' ? '#b8a9c9' : '#c8a96c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-size * 0.45, 0);
      ctx.quadraticCurveTo(0, -size * 1.1, size * 0.45, 0);
      ctx.stroke();
      if (surface.flora === 'cathedral') {
        ctx.fillStyle = 'rgba(229,183,94,0.55)';
        ctx.fillRect(-4, -size * 0.62, 8, 13);
      }
    } else {
      ctx.fillStyle = 'rgba(149,214,123,0.52)';
      for (let m = 0; m < 4; m++) {
        ctx.beginPath();
        ctx.ellipse(-12 + m * 8, -3, 8, 3 + random() * 5, random(), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawSamplesAndHazards(ctx, state, surface) {
  for (const sample of surface.samples) {
    if (sample.taken) continue;
    const sx = screenX(surface, sample.x);
    if (sx < -40 || sx > 1320) continue;
    const gy = terrainHeight({ id: surface.siteId }, sample.x);
    ctx.save();
    ctx.strokeStyle = COLORS.amber;
    ctx.fillStyle = 'rgba(229,183,94,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - 15, gy - 2);
    ctx.lineTo(sx, gy - 28);
    ctx.lineTo(sx + 15, gy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    label(ctx, 'SAMPLE SEAM', sx, gy - 42, COLORS.amber, 9);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  for (const hazard of surface.hazards) {
    const sx = screenX(surface, hazard.x);
    if (sx < -60 || sx > 1340) continue;
    const gy = terrainHeight({ id: surface.siteId }, hazard.x);
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.2 + hazard.phase);
    ctx.save();
    ctx.globalAlpha = 0.35 + pulse * 0.55;
    ctx.strokeStyle = COLORS.coral;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 14 + i * 13, gy - 3);
      ctx.lineTo(sx - 8 + i * 13 + Math.sin(state.time * 9 + i) * 4, gy - 30 - pulse * 24);
      ctx.stroke();
    }
    label(ctx, surface.hazardName.toUpperCase(), sx, gy - 70, COLORS.coral, 8);
    ctx.restore();
    ctx.textAlign = 'left';
  }
}

function drawLander(ctx, surface) {
  const x = screenX(surface, 180);
  const gy = terrainHeight({ id: surface.siteId }, 180);
  ctx.save();
  ctx.translate(x, gy);
  ctx.fillStyle = '#0b2530';
  ctx.strokeStyle = COLORS.verdigris;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.lineTo(-24, -58);
  ctx.lineTo(24, -58);
  ctx.lineTo(36, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.fillRect(-13, -47, 26, 20);
  ctx.strokeRect(-13, -47, 26, 20);
  ctx.strokeStyle = COLORS.bone;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-42, 20);
  ctx.moveTo(26, 0);
  ctx.lineTo(42, 20);
  ctx.moveTo(0, -58);
  ctx.lineTo(0, -74);
  ctx.stroke();
  ctx.restore();
}

function drawExtractionBeam(ctx, state, surface) {
  if (surface.extracting <= 0) return;
  const rover = surface.rover;
  let target = null;
  let best = Infinity;
  for (const sample of surface.samples) {
    if (sample.taken) continue;
    const d = Math.abs(sample.x - rover.x);
    if (d < best) {
      best = d;
      target = sample;
    }
  }
  if (!target || best > 100) return;
  const rx = screenX(surface, rover.x) + 48;
  const ry = rover.y - 39;
  const tx = screenX(surface, target.x);
  const ty = terrainHeight({ id: surface.siteId }, target.x) - 22;
  ctx.save();
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 5;
  ctx.globalAlpha = 0.74 + Math.sin(state.time * 16) * 0.16;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.quadraticCurveTo((rx + tx) / 2, ry - 24, tx, ty);
  ctx.stroke();
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = 1;
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const t = (state.time * 1.7 + i / 8) % 1;
    const x = rx + (tx - rx) * t;
    const y = ry + (ty - ry) * t - Math.sin(t * Math.PI) * 24;
    ctx.fillStyle = i % 2 ? COLORS.amber : COLORS.verdigris;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRover(ctx, surface) {
  const rover = surface.rover;
  const sx = screenX(surface, rover.x);
  const sy = rover.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(rover.angle);
  glowCircle(ctx, 0, 0, 66, COLORS.verdigris, 0.12);
  ctx.fillStyle = '#0a2631';
  ctx.strokeStyle = COLORS.verdigris;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-36, -28, 72, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.fillRect(-9, -42, 24, 16);
  ctx.strokeRect(-9, -42, 24, 16);
  ctx.strokeStyle = COLORS.bone;
  ctx.beginPath();
  ctx.moveTo(28, -24);
  ctx.lineTo(55, -44);
  ctx.lineTo(64, -34);
  ctx.stroke();
  ctx.fillStyle = '#081018';
  for (const wx of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.arc(wx, 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.amber;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx - 8, 2);
    ctx.lineTo(wx + 8, 2);
    ctx.moveTo(wx, -6);
    ctx.lineTo(wx, 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSurfacePanels(ctx, state, surface) {
  panel(ctx, 12, 70, 254, 128, { accent: COLORS.amber });
  label(ctx, 'rover sortie', 28, 94, COLORS.amber, 11);
  setFont(ctx, 22, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText(surface.siteName, 28, 122);
  bodyText(ctx, `${surface.hazardName} · sample cases ${surface.samples.filter((s) => s.taken).length}/${surface.samples.length}`, 28, 145, COLORS.muted, 11);
  bar(ctx, 28, 160, 200, 9, surface.rover.integrity / 100, surface.rover.integrity < 35 ? COLORS.coral : COLORS.verdigris);
  label(ctx, `${Math.ceil(surface.rover.integrity)}% rover integrity`, 28, 188, COLORS.verdigris, 9);

  const extracting = surface.extracting / 1.8;
  const panelTitle = extracting > 0 ? 'sample winch extracting' : 'survey winch ready';
  panel(ctx, 420, 646, 440, 90, { fill: 'rgba(4,18,27,0.88)', stroke: extracting > 0 ? COLORS.amber : COLORS.verdigris });
  label(ctx, panelTitle, 438, 674, extracting > 0 ? COLORS.amber : COLORS.verdigris, 11);
  setFont(ctx, 20, 700, 'Georgia, serif');
  ctx.fillStyle = COLORS.bone;
  ctx.fillText(extracting > 0 ? 'Hold the seam steady' : 'Drive to a marked seam', 438, 704);
  bar(ctx, 780, 674, 58, 10, extracting, COLORS.amber);
  bodyText(ctx, 'E drill · X return', 838, 707, COLORS.muted, 10, 'right');
}

export function renderSurfaceWorld(ctx, state) {
  const surface = state.surface;
  drawSky(ctx, state, surface);
  drawFlora(ctx, surface);
  drawTerrain(ctx, surface);
  drawSamplesAndHazards(ctx, state, surface);
  drawLander(ctx, surface);
  drawExtractionBeam(ctx, state, surface);
  drawRover(ctx, surface);
  drawSurfacePanels(ctx, state, surface);
}
