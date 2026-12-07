import { VIEW_W, VIEW_H } from './config.js';

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const clicks = [];
  const mouse = { x: VIEW_W / 2, y: VIEW_H / 2, down: false, right: false };

  const logicalPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * VIEW_W / Math.max(1, rect.width),
      y: (event.clientY - rect.top) * VIEW_H / Math.max(1, rect.height),
    };
  };

  window.addEventListener('keydown', (event) => {
    if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (!keys.has(event.code)) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (event) => Object.assign(mouse, logicalPoint(event)));
  canvas.addEventListener('mousedown', (event) => {
    const p = logicalPoint(event);
    mouse.x = p.x;
    mouse.y = p.y;
    if (event.button === 2) mouse.right = true;
    else mouse.down = true;
    clicks.push({ x: p.x, y: p.y, button: event.button });
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 2) mouse.right = false;
    else mouse.down = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    keys,
    mouse,
    down(code) {
      return keys.has(code);
    },
    wasPressed(code) {
      return pressed.has(code);
    },
    axis(negative, positive) {
      return (this.down(positive) ? 1 : 0) - (this.down(negative) ? 1 : 0);
    },
    clicks() {
      return clicks.splice(0, clicks.length);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
