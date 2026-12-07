import { COLORS, TYPE } from '../config.js';
import { roundedPath } from '../utils.js';

export function setFont(ctx, size, weight = 400, family = TYPE.hud) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function panel(ctx, x, y, w, h, options = {}) {
  ctx.save();
  roundedPath(ctx, x, y, w, h, options.radius ?? 8);
  ctx.fillStyle = options.fill ?? COLORS.panel;
  ctx.fill();
  ctx.strokeStyle = options.stroke ?? 'rgba(103, 228, 215, 0.55)';
  ctx.lineWidth = options.lineWidth ?? 1.5;
  ctx.stroke();
  if (options.topLine !== false) {
    ctx.strokeStyle = options.accent ?? 'rgba(229, 183, 94, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 5);
    ctx.lineTo(x + w - 10, y + 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function label(ctx, text, x, y, color = COLORS.verdigris, size = 11) {
  ctx.save();
  setFont(ctx, size, 700);
  ctx.fillStyle = color;
  ctx.letterSpacing = '1px';
  ctx.fillText(String(text).toUpperCase(), x, y);
  ctx.restore();
}

export function valueText(ctx, text, x, y, color = COLORS.bone, size = 20, align = 'left') {
  ctx.save();
  setFont(ctx, size, 700);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

export function bodyText(ctx, text, x, y, color = COLORS.ink, size = 13, align = 'left') {
  ctx.save();
  setFont(ctx, size, 400, TYPE.body);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(String(text), x, y);
  ctx.restore();
}

export function bar(ctx, x, y, w, h, fraction, color, back = 'rgba(255,255,255,0.11)') {
  ctx.save();
  roundedPath(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const fw = Math.max(h, w * Math.max(0, Math.min(1, fraction)));
  if (fraction > 0) {
    roundedPath(ctx, x, y, fw, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

export function button(ctx, hotspots, id, text, x, y, w, h, options = {}) {
  const active = options.active ?? false;
  panel(ctx, x, y, w, h, {
    radius: 6,
    fill: active ? 'rgba(30, 68, 69, 0.94)' : 'rgba(7, 24, 33, 0.82)',
    stroke: options.color ?? (active ? COLORS.verdigris : COLORS.faint),
    topLine: false,
    lineWidth: active ? 2 : 1,
  });
  label(ctx, text, x + 13, y + h / 2 + 4, options.textColor ?? (active ? COLORS.bone : COLORS.verdigris), options.size ?? 11);
  if (!options.disabled) hotspots.push({ id, x, y, w, h, data: options.data });
}

export function pill(ctx, text, x, y, color = COLORS.verdigris, fill = 'rgba(4,18,27,0.78)') {
  ctx.save();
  setFont(ctx, 10, 700);
  const w = ctx.measureText(String(text).toUpperCase()).width + 22;
  roundedPath(ctx, x, y, w, 22, 11);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(String(text).toUpperCase(), x + 11, y + 15);
  ctx.restore();
  return w;
}

export function drawDiamond(ctx, x, y, radius, fill, stroke) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function glowCircle(ctx, x, y, radius, color, alpha = 0.35) {
  ctx.save();
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function dashedLine(ctx, x1, y1, x2, y2, color, width = 1, dash = [7, 7]) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function chevron(ctx, x, y, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.45, y - size * 0.55);
  ctx.lineTo(x + size * 0.4, y);
  ctx.lineTo(x - size * 0.45, y + size * 0.55);
  ctx.stroke();
  ctx.restore();
}
