import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(_skin, _variables) {},
  onCodeUpdate(_code) {},
});

// ─────────────────────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────────────────────

const SVG_W = 800;
const SVG_H = 800;
const NS = 'http://www.w3.org/2000/svg';

// ─────────────────────────────────────────────────────────────
//  Seeded PRNG  (Mulberry32)
// ─────────────────────────────────────────────────────────────

function makePRNG(seed) {
  let s = (seed | 0) + 1;
  return function rand() {
    s |= 0;
    s = s + 0x6d2b79f5 | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─────────────────────────────────────────────────────────────
//  Value-noise for flow field (2D, smooth)
// ─────────────────────────────────────────────────────────────

function makeNoise(seed) {
  const rng = makePRNG(seed * 1999 + 7);
  const SIZE = 64;
  const grid = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < grid.length; i++) grid[i] = rng() * 2 - 1;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }

  return function noise(x, y) {
    const xi = Math.floor(x) & (SIZE - 1);
    const yi = Math.floor(y) & (SIZE - 1);
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const u = fade(xf);
    const v = fade(yf);
    const xi1 = (xi + 1) & (SIZE - 1);
    const yi1 = (yi + 1) & (SIZE - 1);
    const a = grid[yi * SIZE + xi];
    const b = grid[yi * SIZE + xi1];
    const c = grid[yi1 * SIZE + xi];
    const d = grid[yi1 * SIZE + xi1];
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
}

// ─────────────────────────────────────────────────────────────
//  Color palettes
// ─────────────────────────────────────────────────────────────

const PALETTES = {
  sunset: {
    label: 'Sunset',
    stops: ['#1a0533', '#6b1a4e', '#c0394e', '#f07a3a', '#ffd166', '#fff4b8'],
    bg: '#1a0533',
  },
  ocean: {
    label: 'Ocean',
    stops: ['#03001c', '#0a1045', '#0d4f8b', '#1a9bbd', '#62e0d5', '#d4f7f4'],
    bg: '#03001c',
  },
  neon: {
    label: 'Neon',
    stops: ['#0d0221', '#3d0066', '#9900cc', '#ff00ff', '#00ffcc', '#fffb00'],
    bg: '#0d0221',
  },
  earth: {
    label: 'Earth',
    stops: ['#1a1209', '#3d2b1f', '#7a5230', '#b88b4a', '#d4b483', '#f2e0c0'],
    bg: '#1a1209',
  },
  mono: {
    label: 'Mono',
    stops: ['#080810', '#1a1a2e', '#2e2e50', '#5c5c9a', '#9898cc', '#e8e8ff'],
    bg: '#080810',
  },
  rainbow: {
    label: 'Rainbow',
    stops: ['#ff0080', '#ff6000', '#ffe000', '#20e000', '#0080ff', '#9000ff'],
    bg: '#0a0012',
  },
};

// Interpolate between palette stops
function paletteColor(palette, t) {
  const stops = palette.stops;
  const i = Math.min(Math.floor(t * (stops.length - 1)), stops.length - 2);
  const localT = t * (stops.length - 1) - i;
  return lerpHex(stops[i], stops[i + 1], localT);
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

// ─────────────────────────────────────────────────────────────
//  SVG helpers
// ─────────────────────────────────────────────────────────────

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

function clearGroup(g) {
  while (g.firstChild) g.removeChild(g.firstChild);
}

// ─────────────────────────────────────────────────────────────
//  Mode definitions — each has a param schema + draw function
// ─────────────────────────────────────────────────────────────

const MODES = {
  'spiral-rose': {
    label: 'Spiral Rose',
    params: {
      petals:    { label: 'Petals',      min: 2,   max: 20,  step: 1,   default: 7    },
      layers:    { label: 'Layers',      min: 1,   max: 12,  step: 1,   default: 5    },
      spread:    { label: 'Spread',      min: 10,  max: 100, step: 1,   default: 55   },
      rotation:  { label: 'Rotation',    min: 0,   max: 360, step: 1,   default: 0    },
      strokeW:   { label: 'Stroke',      min: 1,   max: 30,  step: 1,   default: 8    },
      opacity:   { label: 'Opacity',     min: 10,  max: 100, step: 1,   default: 55   },
      chaos:     { label: 'Chaos',       min: 0,   max: 100, step: 1,   default: 20   },
      seed:      { label: 'Seed',        min: 0,   max: 999, step: 1,   default: 42   },
    },
    draw: drawSpiralRose,
  },
  'tessellation': {
    label: 'Tessellation',
    params: {
      divisions: { label: 'Divisions',   min: 2,   max: 14,  step: 1,   default: 6    },
      depth:     { label: 'Depth',       min: 1,   max: 6,   step: 1,   default: 4    },
      angle:     { label: 'Angle',       min: 0,   max: 180, step: 1,   default: 45   },
      scale:     { label: 'Scale',       min: 40,  max: 95,  step: 1,   default: 68   },
      strokeW:   { label: 'Stroke',      min: 0,   max: 20,  step: 1,   default: 3    },
      opacity:   { label: 'Opacity',     min: 20,  max: 100, step: 1,   default: 80   },
      filled:    { label: 'Fill %',      min: 0,   max: 100, step: 1,   default: 40   },
      seed:      { label: 'Seed',        min: 0,   max: 999, step: 1,   default: 7    },
    },
    draw: drawTessellation,
  },
  'flow-field': {
    label: 'Flow Field',
    params: {
      particles:  { label: 'Particles',  min: 100, max: 2000,step: 50,  default: 800  },
      steps:      { label: 'Steps',      min: 10,  max: 200, step: 5,   default: 80   },
      scale:      { label: 'Field Scale',min: 1,   max: 20,  step: 1,   default: 6    },
      stepLen:    { label: 'Step Length',min: 1,   max: 20,  step: 1,   default: 6    },
      strokeW:    { label: 'Stroke',     min: 1,   max: 20,  step: 1,   default: 4    },
      opacity:    { label: 'Opacity',    min: 5,   max: 80,  step: 1,   default: 28   },
      curl:       { label: 'Curl',       min: 0,   max: 100, step: 1,   default: 40   },
      seed:       { label: 'Seed',       min: 0,   max: 999, step: 1,   default: 13   },
    },
    draw: drawFlowField,
  },
  'circle-packing': {
    label: 'Circle Packing',
    params: {
      count:    { label: 'Max Circles',  min: 20,  max: 600, step: 10,  default: 300  },
      minR:     { label: 'Min Radius',   min: 2,   max: 40,  step: 1,   default: 5    },
      maxR:     { label: 'Max Radius',   min: 10,  max: 120, step: 1,   default: 60   },
      margin:   { label: 'Gap',          min: 0,   max: 20,  step: 1,   default: 3    },
      strokeW:  { label: 'Stroke',       min: 0,   max: 10,  step: 1,   default: 2    },
      opacity:  { label: 'Opacity',      min: 30,  max: 100, step: 1,   default: 85   },
      rings:    { label: 'Inner Rings',  min: 0,   max: 8,   step: 1,   default: 3    },
      seed:     { label: 'Seed',         min: 0,   max: 999, step: 1,   default: 99   },
    },
    draw: drawCirclePacking,
  },
  'phyllotaxis': {
    label: 'Phyllotaxis',
    params: {
      count:   { label: 'Count',         min: 50,  max: 1500,step: 50,  default: 600  },
      radius:  { label: 'Dot Radius',    min: 1,   max: 20,  step: 1,   default: 5    },
      spread:  { label: 'Spread',        min: 1,   max: 20,  step: 1,   default: 7    },
      angle:   { label: 'Angle Offset',  min: 0,   max: 100, step: 1,   default: 50   },
      fadeOut: { label: 'Fade Edge',     min: 0,   max: 100, step: 1,   default: 60   },
      rotate:  { label: 'Rotation',      min: 0,   max: 360, step: 1,   default: 0    },
      rings:   { label: 'Ring Detail',   min: 0,   max: 100, step: 1,   default: 50   },
      seed:    { label: 'Seed',          min: 0,   max: 999, step: 1,   default: 1    },
    },
    draw: drawPhyllotaxis,
  },
};

// ─────────────────────────────────────────────────────────────
//  State
// ─────────────────────────────────────────────────────────────

const state = {
  mode: 'spiral-rose',
  palette: 'sunset',
  params: {},        // current slider values
};

// Initialise params from defaults
for (const [modeKey, modeDef] of Object.entries(MODES)) {
  state.params[modeKey] = {};
  for (const [paramKey, paramDef] of Object.entries(modeDef.params)) {
    state.params[modeKey][paramKey] = paramDef.default;
  }
}

// ─────────────────────────────────────────────────────────────
//  DOM refs
// ─────────────────────────────────────────────────────────────

const artSvg     = document.getElementById('art-svg');
const artDefs    = document.getElementById('art-defs');
const artBg      = document.getElementById('art-bg');
const artRoot    = document.getElementById('art-root');
const slidersGrid = document.getElementById('sliders-grid');
const statusMode  = document.getElementById('status-mode');
const statusElements = document.getElementById('status-elements');
const statusSeed  = document.getElementById('status-seed');
const genBadge    = document.getElementById('generating-badge');

// ─────────────────────────────────────────────────────────────
//  Palette swatches
// ─────────────────────────────────────────────────────────────

function buildPaletteSwatches() {
  const container = document.getElementById('palette-swatches');
  for (const [key, pal] of Object.entries(PALETTES)) {
    const btn = document.createElement('button');
    btn.className = 'palette-btn' + (key === state.palette ? ' active' : '');
    btn.title = pal.label;
    btn.dataset.palette = key;

    // Mini canvas swatch
    const c = document.createElement('canvas');
    c.width = 28;
    c.height = 28;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 28, 28);
    pal.stops.forEach((stop, i) => {
      grad.addColorStop(i / (pal.stops.length - 1), stop);
    });
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(14, 14, 14, 0, Math.PI * 2);
    ctx.fill();
    btn.appendChild(c);

    btn.addEventListener('click', () => {
      document.querySelectorAll('.palette-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.palette = key;
      render();
    });

    container.appendChild(btn);
  }
}

// ─────────────────────────────────────────────────────────────
//  Sliders UI
// ─────────────────────────────────────────────────────────────

function buildSliders(modeKey) {
  slidersGrid.innerHTML = '';
  const modeDef = MODES[modeKey];
  for (const [paramKey, paramDef] of Object.entries(modeDef.params)) {
    const row = document.createElement('div');
    row.className = 'slider-row';

    const labelRow = document.createElement('div');
    labelRow.className = 'slider-label-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'slider-name';
    nameSpan.textContent = paramDef.label;

    const valSpan = document.createElement('span');
    valSpan.className = 'slider-value';
    valSpan.id = `val-${modeKey}-${paramKey}`;
    valSpan.textContent = state.params[modeKey][paramKey];

    labelRow.appendChild(nameSpan);
    labelRow.appendChild(valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = paramDef.min;
    input.max = paramDef.max;
    input.step = paramDef.step;
    input.value = state.params[modeKey][paramKey];
    input.id = `slider-${modeKey}-${paramKey}`;

    input.addEventListener('input', () => {
      const v = Number(input.value);
      state.params[modeKey][paramKey] = v;
      valSpan.textContent = v;
      scheduleRender();
    });

    row.appendChild(labelRow);
    row.appendChild(input);
    slidersGrid.appendChild(row);
  }
}

function updateSliderUI(modeKey) {
  const modeDef = MODES[modeKey];
  for (const [paramKey] of Object.entries(modeDef.params)) {
    const input = document.getElementById(`slider-${modeKey}-${paramKey}`);
    const valSpan = document.getElementById(`val-${modeKey}-${paramKey}`);
    if (input) {
      const v = state.params[modeKey][paramKey];
      input.value = v;
      if (valSpan) valSpan.textContent = v;
    }
  }
}

// ─────────────────────────────────────────────────────────────
//  Mode tabs
// ─────────────────────────────────────────────────────────────

document.getElementById('mode-tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('.mode-tab');
  if (!tab) return;
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  state.mode = tab.dataset.mode;
  buildSliders(state.mode);
  render();
});

// ─────────────────────────────────────────────────────────────
//  Randomize
// ─────────────────────────────────────────────────────────────

document.getElementById('btn-randomize').addEventListener('click', () => {
  const modeKey = state.mode;
  const modeDef = MODES[modeKey];
  for (const [paramKey, paramDef] of Object.entries(modeDef.params)) {
    const range = paramDef.max - paramDef.min;
    const steps = Math.floor(range / paramDef.step);
    const randomStep = Math.floor(Math.random() * (steps + 1));
    state.params[modeKey][paramKey] = paramDef.min + randomStep * paramDef.step;
  }
  // Random palette too
  const palKeys = Object.keys(PALETTES);
  state.palette = palKeys[Math.floor(Math.random() * palKeys.length)];
  document.querySelectorAll('.palette-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.palette === state.palette);
  });
  updateSliderUI(modeKey);
  render();
});

// ─────────────────────────────────────────────────────────────
//  Export SVG
// ─────────────────────────────────────────────────────────────

document.getElementById('btn-export').addEventListener('click', () => {
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(artSvg);
  const blob = new Blob([svgStr], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `generative-${state.mode}-${Date.now()}.svg`;
  a.click();
  URL.revokeObjectURL(url);
});

// ─────────────────────────────────────────────────────────────
//  Render scheduling
// ─────────────────────────────────────────────────────────────

let renderTimer = null;

function scheduleRender() {
  if (renderTimer) clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 40);
}

function render() {
  genBadge.classList.add('visible');
  // Defer a frame so the badge can paint
  requestAnimationFrame(() => {
    try {
      _doRender();
    } finally {
      genBadge.classList.remove('visible');
    }
  });
}

function _doRender() {
  const modeKey  = state.mode;
  const modeDef  = MODES[modeKey];
  const p        = state.params[modeKey];
  const palette  = PALETTES[state.palette];

  // Clear
  clearGroup(artRoot);
  clearGroup(artDefs);

  // Background
  artBg.setAttribute('fill', palette.bg);

  // Draw
  const count = modeDef.draw(artRoot, artDefs, p, palette);

  // Status
  statusMode.textContent = modeDef.label;
  statusElements.textContent = count ?? artRoot.childNodes.length;
  statusSeed.textContent = p.seed ?? '—';
}

// ─────────────────────────────────────────────────────────────
//  ALGORITHM 1 — Spiral Rose
//  Parametric rose curve r = cos(k*theta), rendered as layered
//  overlapping stroked paths with color from palette
// ─────────────────────────────────────────────────────────────

function drawSpiralRose(root, defs, p, palette) {
  const rng = makePRNG(p.seed);
  const cx = SVG_W / 2;
  const cy = SVG_H / 2;
  const maxRadius = (SVG_W * 0.46) * (p.spread / 100);
  const opacity = p.opacity / 100;
  const strokeW = p.strokeW / 10;
  const k = p.petals;
  const chaos = p.chaos / 100;
  let count = 0;

  // Gradient def for glow
  const radGrad = svgEl('radialGradient', { id: 'roseGlow', cx: '50%', cy: '50%', r: '50%' });
  const s0 = svgEl('stop', { offset: '0%', 'stop-color': palette.stops[Math.floor(palette.stops.length / 2)], 'stop-opacity': '0.3' });
  const s1 = svgEl('stop', { offset: '100%', 'stop-color': palette.bg, 'stop-opacity': '0' });
  radGrad.appendChild(s0);
  radGrad.appendChild(s1);
  defs.appendChild(radGrad);

  // Central glow
  const glow = svgEl('circle', {
    cx, cy,
    r: maxRadius * 0.6,
    fill: 'url(#roseGlow)',
  });
  root.appendChild(glow);

  for (let layer = 0; layer < p.layers; layer++) {
    const layerT = layer / Math.max(p.layers - 1, 1);
    const layerAngleOffset = (p.rotation * Math.PI / 180) + (layer * Math.PI / (p.layers * 2));
    const layerScale = maxRadius * (0.3 + 0.7 * (1 - layerT * 0.35));
    const colorT = layerT;
    const color = paletteColor(palette, colorT);

    // Each layer is a rose curve with slight chaos deformation
    const POINTS = 800;
    const points = [];
    for (let i = 0; i <= POINTS; i++) {
      const theta = (i / POINTS) * Math.PI * 2 * (k % 2 === 0 ? 2 : 1) + layerAngleOffset;
      const noise = chaos > 0 ? (rng() - 0.5) * chaos * 0.25 : 0;
      const r = layerScale * (Math.cos(k * theta) + noise);
      points.push([
        cx + r * Math.cos(theta),
        cy + r * Math.sin(theta),
      ]);
    }

    const d = points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(2)},${pt[1].toFixed(2)}`).join(' ');
    const path = svgEl('path', {
      d: d + ' Z',
      fill: 'none',
      stroke: color,
      'stroke-width': (strokeW * (1 - layerT * 0.4)).toFixed(2),
      opacity: (opacity * (0.5 + 0.5 * (1 - layerT * 0.5))).toFixed(3),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
    root.appendChild(path);
    count++;

    // Inner echo
    const echoScale = layerScale * 0.55;
    const echoPoints = [];
    for (let i = 0; i <= POINTS; i++) {
      const theta = (i / POINTS) * Math.PI * 2 * (k % 2 === 0 ? 2 : 1) + layerAngleOffset + 0.15;
      const r = echoScale * Math.cos(k * theta);
      echoPoints.push([cx + r * Math.cos(theta), cy + r * Math.sin(theta)]);
    }
    const d2 = echoPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(2)},${pt[1].toFixed(2)}`).join(' ');
    const echo = svgEl('path', {
      d: d2 + ' Z',
      fill: 'none',
      stroke: paletteColor(palette, 1 - colorT),
      'stroke-width': (strokeW * 0.3).toFixed(2),
      opacity: (opacity * 0.35).toFixed(3),
    });
    root.appendChild(echo);
    count++;
  }

  // Dot grid at intersections for detail
  const dotCount = 60;
  for (let i = 0; i < dotCount; i++) {
    const theta = (i / dotCount) * Math.PI * 2 + (p.rotation * Math.PI / 180);
    const r = maxRadius * (0.15 + rng() * 0.75);
    const rCurve = r * Math.abs(Math.cos(k * theta));
    const dot = svgEl('circle', {
      cx: (cx + rCurve * Math.cos(theta)).toFixed(2),
      cy: (cy + rCurve * Math.sin(theta)).toFixed(2),
      r: (1 + rng() * 2.5).toFixed(2),
      fill: paletteColor(palette, rng()),
      opacity: (0.3 + rng() * 0.5).toFixed(2),
    });
    root.appendChild(dot);
    count++;
  }

  return count;
}

// ─────────────────────────────────────────────────────────────
//  ALGORITHM 2 — Geometric Tessellation
//  Recursive symmetric tiling with rotated polygons
// ─────────────────────────────────────────────────────────────

function drawTessellation(root, defs, p, palette) {
  const rng = makePRNG(p.seed);
  let count = 0;

  const cx = SVG_W / 2;
  const cy = SVG_H / 2;
  const baseSize = SVG_W * 0.44;
  const scaleFactor = p.scale / 100;
  const baseAngle = p.angle * Math.PI / 180;
  const opacity = p.opacity / 100;
  const strokeW = p.strokeW / 10;
  const fillRatio = p.filled / 100;

  // Linear gradient def
  const linGrad = svgEl('linearGradient', { id: 'tessGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
  palette.stops.forEach((stop, i) => {
    const s = svgEl('stop', {
      offset: `${(i / (palette.stops.length - 1) * 100).toFixed(1)}%`,
      'stop-color': stop,
    });
    linGrad.appendChild(s);
  });
  defs.appendChild(linGrad);

  function polygon(cx, cy, r, sides, rotation) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = rotation + (i / sides) * Math.PI * 2;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  }

  function polygonPath(pts) {
    return pts.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(2)},${pt[1].toFixed(2)}`).join(' ') + ' Z';
  }

  function drawTile(tx, ty, size, depth, angleOffset) {
    if (depth <= 0 || size < 1.5) return;
    const colorT = 1 - (depth / p.depth);
    const color = paletteColor(palette, colorT);
    const pts = polygon(tx, ty, size, p.divisions, angleOffset);
    const fillColor = rng() < fillRatio ? color : 'none';
    const el = svgEl('path', {
      d: polygonPath(pts),
      fill: fillColor,
      'fill-opacity': fillColor !== 'none' ? (opacity * 0.4).toFixed(3) : '0',
      stroke: color,
      'stroke-width': (strokeW * (0.5 + 0.5 * (depth / p.depth))).toFixed(2),
      opacity: (opacity * (0.4 + 0.6 * (depth / p.depth))).toFixed(3),
    });
    root.appendChild(el);
    count++;

    // Recurse to vertices
    const nextSize = size * scaleFactor;
    for (let i = 0; i < p.divisions; i++) {
      const [vx, vy] = pts[i];
      drawTile(vx, vy, nextSize, depth - 1, angleOffset + baseAngle * (i % 2 === 0 ? 1 : -1));
    }
  }

  // Draw center tile and rotational copies
  const symCount = Math.min(p.divisions, 8);
  for (let s = 0; s < symCount; s++) {
    const symAngle = (s / symCount) * Math.PI * 2 + baseAngle;
    const startX = cx + baseSize * 0.1 * Math.cos(symAngle);
    const startY = cy + baseSize * 0.1 * Math.sin(symAngle);
    drawTile(startX, startY, baseSize, p.depth, symAngle);
  }

  // Central accent
  const innerPts = polygon(cx, cy, baseSize * 0.08, p.divisions, baseAngle);
  const accent = svgEl('path', {
    d: polygonPath(innerPts),
    fill: palette.stops[palette.stops.length - 1],
    opacity: (opacity * 0.9).toFixed(3),
  });
  root.appendChild(accent);
  count++;

  return count;
}

// ─────────────────────────────────────────────────────────────
//  ALGORITHM 3 — Flow Field
//  Particles follow a smooth noise-based vector field
// ─────────────────────────────────────────────────────────────

function drawFlowField(root, defs, p, palette) {
  const rng = makePRNG(p.seed);
  const noise = makeNoise(p.seed);
  let count = 0;

  const fieldScale = p.scale / 100;
  const stepLen = p.stepLen;
  const opacity = p.opacity / 100;
  const strokeW = p.strokeW / 10;
  const curlStrength = p.curl / 100;

  // Vignette gradient
  const vigGrad = svgEl('radialGradient', { id: 'ffVig', cx: '50%', cy: '50%', r: '50%' });
  const vS0 = svgEl('stop', { offset: '0%', 'stop-color': palette.bg, 'stop-opacity': '0' });
  const vS1 = svgEl('stop', { offset: '80%', 'stop-color': palette.bg, 'stop-opacity': '0' });
  const vS2 = svgEl('stop', { offset: '100%', 'stop-color': palette.bg, 'stop-opacity': '0.85' });
  vigGrad.appendChild(vS0);
  vigGrad.appendChild(vS1);
  vigGrad.appendChild(vS2);
  defs.appendChild(vigGrad);

  function fieldAngle(x, y) {
    const nx = x / SVG_W * fieldScale * 4;
    const ny = y / SVG_H * fieldScale * 4;
    const n = noise(nx, ny);
    // Add curl component
    const dn = noise(nx + 0.01, ny) - noise(nx - 0.01, ny);
    return n * Math.PI * 4 + curlStrength * dn * 20;
  }

  for (let i = 0; i < p.particles; i++) {
    // Seed particle position — some bias toward center
    let x, y;
    if (rng() < 0.6) {
      const r = rng() * SVG_W * 0.4;
      const a = rng() * Math.PI * 2;
      x = SVG_W / 2 + r * Math.cos(a);
      y = SVG_H / 2 + r * Math.sin(a);
    } else {
      x = rng() * SVG_W;
      y = rng() * SVG_H;
    }

    const colorT = (x / SVG_W * 0.5 + y / SVG_H * 0.5);
    const color = paletteColor(palette, (colorT + rng() * 0.3) % 1);

    const pts = [[x, y]];
    for (let step = 0; step < p.steps; step++) {
      const angle = fieldAngle(x, y);
      x += Math.cos(angle) * stepLen;
      y += Math.sin(angle) * stepLen;
      if (x < -50 || x > SVG_W + 50 || y < -50 || y > SVG_H + 50) break;
      pts.push([x, y]);
    }

    if (pts.length < 2) continue;

    const d = pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
    const path = svgEl('path', {
      d,
      fill: 'none',
      stroke: color,
      'stroke-width': strokeW.toFixed(2),
      opacity: opacity.toFixed(3),
      'stroke-linecap': 'round',
    });
    root.appendChild(path);
    count++;
  }

  // Vignette overlay
  const vig = svgEl('rect', {
    width: SVG_W, height: SVG_H,
    fill: 'url(#ffVig)',
  });
  root.appendChild(vig);

  return count;
}

// ─────────────────────────────────────────────────────────────
//  ALGORITHM 4 — Circle Packing
//  Iterative placement with collision detection via a grid
// ─────────────────────────────────────────────────────────────

function drawCirclePacking(root, defs, p, palette) {
  const rng = makePRNG(p.seed);
  const opacity = p.opacity / 100;
  const strokeW = p.strokeW / 10;
  const margin = p.margin;
  let count = 0;

  // Spatial hash grid for fast collision queries
  const cellSize = p.maxR * 2 + margin;
  const gridCols = Math.ceil(SVG_W / cellSize) + 1;
  const gridRows = Math.ceil(SVG_H / cellSize) + 1;
  const grid = new Array(gridCols * gridRows).fill(null).map(() => []);
  const placed = [];

  function gridCell(x, y) {
    return Math.floor(y / cellSize) * gridCols + Math.floor(x / cellSize);
  }

  function overlaps(cx, cy, r) {
    const gx0 = Math.max(0, Math.floor((cx - r - margin) / cellSize));
    const gx1 = Math.min(gridCols - 1, Math.floor((cx + r + margin) / cellSize));
    const gy0 = Math.max(0, Math.floor((cy - r - margin) / cellSize));
    const gy1 = Math.min(gridRows - 1, Math.floor((cy + r + margin) / cellSize));
    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        for (const [ox, oy, or_] of grid[gy * gridCols + gx]) {
          const dx = cx - ox;
          const dy = cy - oy;
          if (dx * dx + dy * dy < (r + or_ + margin) * (r + or_ + margin)) return true;
        }
      }
    }
    return false;
  }

  function addCircle(cx, cy, r) {
    const gx = Math.floor(cx / cellSize);
    const gy = Math.floor(cy / cellSize);
    if (gx >= 0 && gx < gridCols && gy >= 0 && gy < gridRows) {
      grid[gy * gridCols + gx].push([cx, cy, r]);
    }
    placed.push([cx, cy, r]);
  }

  const maxAttempts = p.count * 10;
  let attempts = 0;
  while (placed.length < p.count && attempts < maxAttempts) {
    attempts++;
    const r = p.minR + rng() * (p.maxR - p.minR);
    const pad = r + margin;
    const cx = pad + rng() * (SVG_W - pad * 2);
    const cy = pad + rng() * (SVG_H - pad * 2);
    if (!overlaps(cx, cy, r)) {
      addCircle(cx, cy, r);
    }
  }

  // Sort large to small so small ones appear in front
  placed.sort((a, b) => b[2] - a[2]);

  for (let i = 0; i < placed.length; i++) {
    const [cx, cy, r] = placed[i];
    const t = i / placed.length;
    const sizeT = 1 - (r - p.minR) / Math.max(p.maxR - p.minR, 1);
    const color = paletteColor(palette, (t * 0.7 + sizeT * 0.3));
    const strokeColor = paletteColor(palette, ((t + 0.3) % 1));

    const circle = svgEl('circle', {
      cx: cx.toFixed(2),
      cy: cy.toFixed(2),
      r: r.toFixed(2),
      fill: color,
      'fill-opacity': (opacity * (0.4 + 0.4 * sizeT)).toFixed(3),
      stroke: strokeColor,
      'stroke-width': (strokeW * (0.5 + sizeT)).toFixed(2),
      'stroke-opacity': (opacity * 0.8).toFixed(3),
    });
    root.appendChild(circle);
    count++;

    // Inner rings on large circles
    if (p.rings > 0 && r > p.minR * 2) {
      const ringCount = Math.min(p.rings, Math.floor(r / (p.minR + 2)));
      for (let ri = 1; ri <= ringCount; ri++) {
        const ringR = r * (ri / (ringCount + 1));
        const ring = svgEl('circle', {
          cx: cx.toFixed(2),
          cy: cy.toFixed(2),
          r: ringR.toFixed(2),
          fill: 'none',
          stroke: strokeColor,
          'stroke-width': (strokeW * 0.4).toFixed(2),
          'stroke-opacity': (opacity * 0.5).toFixed(3),
        });
        root.appendChild(ring);
        count++;
      }
    }
  }

  return count;
}

// ─────────────────────────────────────────────────────────────
//  ALGORITHM 5 — Phyllotaxis
//  Golden-angle spiral like a sunflower, with size/color variation
// ─────────────────────────────────────────────────────────────

function drawPhyllotaxis(root, defs, p, palette) {
  const rng = makePRNG(p.seed);
  let count = 0;

  const cx = SVG_W / 2;
  const cy = SVG_H / 2;
  const maxR = SVG_W * 0.46;

  // Golden angle in radians, with user offset bending it slightly
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const angleOffset = (p.angle / 100) * 0.05; // subtle offset from true golden angle
  const angle = goldenAngle + angleOffset;

  const spreadFactor = p.spread / 100;
  const baseRadius = p.radius;
  const fadeOut = p.fadeOut / 100;
  const rotation = p.rotate * Math.PI / 180;
  const ringDetail = p.rings / 100;

  // Radial gradient def
  const radGrad = svgEl('radialGradient', { id: 'phyGrad', cx: '50%', cy: '50%', r: '50%' });
  palette.stops.forEach((stop, i) => {
    const s = svgEl('stop', {
      offset: `${(i / (palette.stops.length - 1) * 100).toFixed(1)}%`,
      'stop-color': stop,
      'stop-opacity': '0.15',
    });
    radGrad.appendChild(s);
  });
  defs.appendChild(radGrad);

  // Background radial glow
  const bgCircle = svgEl('circle', {
    cx, cy,
    r: maxR,
    fill: 'url(#phyGrad)',
  });
  root.appendChild(bgCircle);

  for (let i = 0; i < p.count; i++) {
    const t = i / p.count;
    const dist = Math.sqrt(i / p.count) * maxR * spreadFactor * 1.05;
    const theta = i * angle + rotation;

    const x = cx + dist * Math.cos(theta);
    const y = cy + dist * Math.sin(theta);

    // Clip to canvas
    const dx = x - cx, dy = y - cy;
    if (Math.sqrt(dx * dx + dy * dy) > maxR * 1.05) continue;

    // Size varies with distance and a small random noise
    const distT = dist / (maxR * spreadFactor);
    const sizeNoise = 1 + (rng() - 0.5) * 0.3;
    const r = baseRadius * (1 - distT * 0.5) * sizeNoise;

    // Color from palette, cycling with angle position
    const colorT = (i / p.count + (theta / (Math.PI * 2)) * 0.3) % 1;
    const color = paletteColor(palette, colorT);

    // Opacity fades toward edge
    let op = 0.7 + 0.3 * (1 - distT);
    if (fadeOut > 0) {
      const fadeStart = 1 - fadeOut;
      if (distT > fadeStart) {
        op *= 1 - ((distT - fadeStart) / fadeOut);
      }
    }

    const circle = svgEl('circle', {
      cx: x.toFixed(2),
      cy: y.toFixed(2),
      r: Math.max(r, 0.5).toFixed(2),
      fill: color,
      opacity: Math.max(0, op).toFixed(3),
    });
    root.appendChild(circle);
    count++;

    // Concentric ring accent on some dots
    if (ringDetail > 0 && r > 3 && rng() < ringDetail * 0.25) {
      const ring = svgEl('circle', {
        cx: x.toFixed(2),
        cy: y.toFixed(2),
        r: (r * 1.8).toFixed(2),
        fill: 'none',
        stroke: color,
        'stroke-width': '0.5',
        opacity: (op * 0.4).toFixed(3),
      });
      root.appendChild(ring);
      count++;
    }
  }

  // Central dot accent
  const centerDot = svgEl('circle', {
    cx, cy,
    r: baseRadius * 1.5,
    fill: palette.stops[palette.stops.length - 1],
    opacity: '0.95',
  });
  root.appendChild(centerDot);
  count++;

  return count;
}

// ─────────────────────────────────────────────────────────────
//  Init
// ─────────────────────────────────────────────────────────────

buildPaletteSwatches();
buildSliders(state.mode);
render();
