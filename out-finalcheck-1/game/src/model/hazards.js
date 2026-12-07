const LAYOUTS = {
  ilex: [
    { x: 650, y: -360, rx: 180, ry: 64, angle: -0.4, kind: 'debris', severity: 0.35, label: 'copper rain' },
  ],
  opaline: [
    { x: -130, y: 40, rx: 300, ry: 78, angle: 0.22, kind: 'shear', severity: 0.55, label: 'opal shear' },
  ],
  cinnabar: [
    { x: -30, y: -40, rx: 390, ry: 92, angle: -0.35, kind: 'red static', severity: 1.0, label: 'red static front' },
    { x: 430, y: 210, rx: 250, ry: 70, angle: 0.55, kind: 'ash squall', severity: 0.72, label: 'ash squall' },
  ],
  thistle: [
    { x: 100, y: 100, rx: 330, ry: 82, angle: 0.35, kind: 'static pollen', severity: 0.62, label: 'charged pollen' },
  ],
  reliquary: [
    { x: -90, y: -120, rx: 360, ry: 80, angle: -0.55, kind: 'red static', severity: 0.9, label: 'processional mines' },
    { x: 460, y: 80, rx: 240, ry: 62, angle: 0.2, kind: 'debris', severity: 0.7, label: 'mask debris' },
  ],
  glasswound: [
    { x: 40, y: -30, rx: 420, ry: 96, angle: 0.12, kind: 'white harrow', severity: 1.1, label: 'white harrow' },
    { x: -420, y: 130, rx: 260, ry: 70, angle: -0.4, kind: 'glass debris', severity: 0.8, label: 'knife debris' },
  ],
  midden: [
    { x: -20, y: 30, rx: 440, ry: 104, angle: -0.18, kind: 'scavenger wake', severity: 1.05, label: 'scavenger wake' },
    { x: 450, y: -80, rx: 270, ry: 76, angle: 0.48, kind: 'white harrow', severity: 0.86, label: 'bone static' },
  ],
  choir: [
    { x: 30, y: -60, rx: 480, ry: 115, angle: 0.2, kind: 'choir pressure', severity: 1.35, label: 'choir pressure' },
    { x: -460, y: 130, rx: 310, ry: 78, angle: -0.5, kind: 'terminal shear', severity: 1.0, label: 'terminal shear' },
  ],
};

export function hazardsForSystem(system, time = 0) {
  const layout = LAYOUTS[system.id] ?? [];
  return layout.map((zone, index) => ({
    ...zone,
    id: `${system.id}-hazard-${index}`,
    pulse: 0.5 + 0.5 * Math.sin(time * (0.9 + index * 0.17) + index * 1.9),
  }));
}

export function hazardAt(hazards, x, y) {
  for (const zone of hazards) {
    const c = Math.cos(-zone.angle);
    const s = Math.sin(-zone.angle);
    const lx = (x - zone.x) * c - (y - zone.y) * s;
    const ly = (x - zone.x) * s + (y - zone.y) * c;
    const v = (lx * lx) / (zone.rx * zone.rx) + (ly * ly) / (zone.ry * zone.ry);
    if (v <= 1) return { zone, depth: 1 - v };
  }
  return null;
}
