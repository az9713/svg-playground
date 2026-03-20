/**
 * Nested Worlds — demo.js
 *
 * Demonstrates SVGs-inside-SVG: each inner SVG has its own viewBox and
 * coordinate system. Sliders resize the inner SVGs; their content scales
 * independently because the viewBox stays fixed.
 */

import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── State ──────────────────────────────────────────────────────────────────────

const state = {
  clock: { w: 180, h: 180 },
  chart: { w: 240, h: 140 },
  icon:  { w: 160, h: 160 },
  map:   { w: 220, h: 140 },
  showBounds: true,
  showCoords: true,
};

// ── DOM refs ───────────────────────────────────────────────────────────────────

const mainSvg  = document.getElementById('main-svg');
const nestCode = document.getElementById('nest-code');

// ── SVG namespace helper ───────────────────────────────────────────────────────

const NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

// ── Clock drawing (viewBox 0 0 100 100) ───────────────────────────────────────

function buildClock(parentSvg) {
  // Face
  const face = el('circle', { cx: 50, cy: 50, r: 46, fill: '#1a1228', stroke: '#f6a800', 'stroke-width': 2.5 });
  parentSvg.appendChild(face);

  // Hour marks
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? 36 : 40;
    const x1 = 50 + Math.cos(angle) * inner;
    const y1 = 50 + Math.sin(angle) * inner;
    const x2 = 50 + Math.cos(angle) * 44;
    const y2 = 50 + Math.sin(angle) * 44;
    const tick = el('line', {
      x1, y1, x2, y2,
      stroke: '#f6a800',
      'stroke-width': i % 3 === 0 ? 2 : 1,
      opacity: i % 3 === 0 ? 1 : 0.5,
    });
    parentSvg.appendChild(tick);
  }

  // Static "time": 10:10:30 for visual appeal
  const hourAngle   = ((10 % 12) / 12 + 10 / (12 * 60)) * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (10 / 60) * Math.PI * 2 - Math.PI / 2;
  const secondAngle = (30 / 60) * Math.PI * 2 - Math.PI / 2;

  const hourHand = el('line', {
    x1: 50, y1: 50,
    x2: 50 + Math.cos(hourAngle) * 26,
    y2: 50 + Math.sin(hourAngle) * 26,
    stroke: '#f6a800', 'stroke-width': 3, 'stroke-linecap': 'round',
  });
  parentSvg.appendChild(hourHand);

  const minuteHand = el('line', {
    x1: 50, y1: 50,
    x2: 50 + Math.cos(minuteAngle) * 36,
    y2: 50 + Math.sin(minuteAngle) * 36,
    stroke: '#f6a800', 'stroke-width': 2, 'stroke-linecap': 'round',
  });
  parentSvg.appendChild(minuteHand);

  const secondHand = el('line', {
    x1: 50, y1: 50,
    x2: 50 + Math.cos(secondAngle) * 38,
    y2: 50 + Math.sin(secondAngle) * 38,
    stroke: '#ff4444', 'stroke-width': 1, 'stroke-linecap': 'round',
  });
  parentSvg.appendChild(secondHand);

  const pivot = el('circle', { cx: 50, cy: 50, r: 3, fill: '#f6a800' });
  parentSvg.appendChild(pivot);

  // Label: coordinate origin
  const label = el('text', {
    x: 50, y: 96, 'text-anchor': 'middle',
    'font-family': 'monospace', 'font-size': 6.5,
    fill: '#f6a800', opacity: 0.7,
  });
  label.textContent = '(0,0) top-left';
  parentSvg.appendChild(label);
}

// ── Bar chart drawing (viewBox 0 0 200 120) ───────────────────────────────────

function buildChart(parentSvg) {
  const bars = [
    { x: 16, h: 60, label: 'Jan' },
    { x: 46, h: 80, label: 'Feb' },
    { x: 76, h: 45, label: 'Mar' },
    { x: 106, h: 95, label: 'Apr' },
    { x: 136, h: 70, label: 'May' },
    { x: 166, h: 55, label: 'Jun' },
  ];

  // Axis
  const axisX = el('line', { x1: 8, y1: 108, x2: 196, y2: 108, stroke: '#00d4ff', 'stroke-width': 1, opacity: 0.5 });
  parentSvg.appendChild(axisX);
  const axisY = el('line', { x1: 8, y1: 8, x2: 8, y2: 108, stroke: '#00d4ff', 'stroke-width': 1, opacity: 0.5 });
  parentSvg.appendChild(axisY);

  bars.forEach(({ x, h, label }, i) => {
    const hue = 180 + i * 15;
    const barRect = el('rect', {
      x, y: 108 - h, width: 22, height: h,
      fill: `hsl(${hue},80%,55%)`,
      rx: 3,
      opacity: 0.85,
    });
    parentSvg.appendChild(barRect);

    const lbl = el('text', {
      x: x + 11, y: 116,
      'text-anchor': 'middle',
      'font-family': 'monospace',
      'font-size': 7,
      fill: '#00d4ff',
      opacity: 0.75,
    });
    lbl.textContent = label;
    parentSvg.appendChild(lbl);
  });

  // viewBox coordinate note
  const note = el('text', {
    x: 100, y: 9,
    'text-anchor': 'middle',
    'font-family': 'monospace',
    'font-size': 6,
    fill: '#00d4ff',
    opacity: 0.55,
  });
  note.textContent = 'viewBox="0 0 200 120"';
  parentSvg.appendChild(note);
}

// ── Icon set drawing (viewBox 0 0 60 60) ──────────────────────────────────────

function buildIcons(parentSvg) {
  // Home icon at (5, 5) in its own space
  const homeG = el('g', { transform: 'translate(5,5)' });
  homeG.appendChild(el('polygon', { points: '25,3 2,22 7,22 7,47 19,47 19,31 31,31 31,47 43,47 43,22 48,22', fill: '#8be78b', opacity: 0.9 }));
  parentSvg.appendChild(homeG);

  // Star icon at (32, 5) in its own space
  const starG = el('g', { transform: 'translate(32,5)' });
  starG.appendChild(el('polygon', {
    points: '14,1 17,10 27,10 19,16 22,25 14,19 6,25 9,16 1,10 11,10',
    fill: '#ffe44e', opacity: 0.9,
  }));
  parentSvg.appendChild(starG);

  // Origin marker
  const dot = el('circle', { cx: 3, cy: 3, r: 2, fill: '#8be78b' });
  parentSvg.appendChild(dot);

  const originLabel = el('text', {
    x: 30, y: 57,
    'text-anchor': 'middle',
    'font-family': 'monospace',
    'font-size': 5,
    fill: '#8be78b',
    opacity: 0.65,
  });
  originLabel.textContent = 'viewBox="0 0 60 60"';
  parentSvg.appendChild(originLabel);
}

// ── Mini map drawing (viewBox -180 -90 360 180) ───────────────────────────────

function buildMap(parentSvg) {
  // Background ocean
  const ocean = el('rect', { x: -180, y: -90, width: 360, height: 180, fill: '#0a1530' });
  parentSvg.appendChild(ocean);

  // Simplified continents as polygons
  const continents = [
    // North America
    { pts: '-160,-70 -50,-65 -45,-30 -70,-20 -100,10 -140,-5 -160,-40', fill: '#2d5a27' },
    // South America
    { pts: '-80,-15 -45,-15 -30,30 -50,60 -70,55 -85,20', fill: '#3a7a30' },
    // Europe/Africa
    { pts: '-10,-65 30,-60 35,-40 20,-20 10,10 -5,60 -20,70 -30,40 -15,0 -20,-30', fill: '#4a7a35' },
    // Asia
    { pts: '30,-70 140,-65 160,-45 150,-10 100,10 50,20 30,0 20,-30', fill: '#3d7030' },
    // Australia
    { pts: '110,10 155,5 160,30 145,45 110,40 100,20', fill: '#5a8040' },
  ];

  continents.forEach(({ pts, fill }) => {
    parentSvg.appendChild(el('polygon', { points: pts, fill, opacity: 0.8 }));
  });

  // Axes — these map to the negative viewBox origin
  parentSvg.appendChild(el('line', { x1: -180, y1: 0, x2: 180, y2: 0, stroke: '#e07ef0', 'stroke-width': 0.7, opacity: 0.4 }));
  parentSvg.appendChild(el('line', { x1: 0, y1: -90, x2: 0, y2: 90, stroke: '#e07ef0', 'stroke-width': 0.7, opacity: 0.4 }));

  // Origin dot at (0,0) — note the viewBox starts at -180,-90 so origin is centered
  parentSvg.appendChild(el('circle', { cx: 0, cy: 0, r: 3, fill: '#e07ef0' }));

  const originLabel = el('text', {
    x: 4, y: -4,
    'font-family': 'monospace',
    'font-size': 8,
    fill: '#e07ef0',
    opacity: 0.8,
  });
  originLabel.textContent = '(0,0)';
  parentSvg.appendChild(originLabel);

  const coordNote = el('text', {
    x: 0, y: 86,
    'text-anchor': 'middle',
    'font-family': 'monospace',
    'font-size': 7,
    fill: '#e07ef0',
    opacity: 0.55,
  });
  coordNote.textContent = 'viewBox="-180 -90 360 180"';
  parentSvg.appendChild(coordNote);
}

// ── Layout calculation ─────────────────────────────────────────────────────────

// Arrange four nested SVGs in the outer 800x500 coordinate space with padding
const OUTER_W = 800;
const OUTER_H = 500;
const PAD = 20;
const GAP = 16;

function computeLayout() {
  const { clock, chart, icon, map } = state;

  // Top row: clock (left) + chart (right)
  const topRowH = Math.max(clock.h, chart.h);
  const clockX  = PAD;
  const clockY  = PAD;
  const chartX  = PAD + clock.w + GAP;
  const chartY  = PAD;

  // Bottom row: icon (left) + map (right)
  const botRowY = PAD + topRowH + GAP;
  const iconX   = PAD;
  const iconY   = botRowY;
  const mapX    = PAD + icon.w + GAP;
  const mapY    = botRowY;

  return { clockX, clockY, chartX, chartY, iconX, iconY, mapX, mapY, botRowY };
}

// ── Render ─────────────────────────────────────────────────────────────────────

function render() {
  // Clear outer SVG
  while (mainSvg.firstChild) mainSvg.removeChild(mainSvg.firstChild);

  const { clock, chart, icon, map, showBounds, showCoords } = state;
  const layout = computeLayout();

  // Outer background
  mainSvg.appendChild(el('rect', { x: 0, y: 0, width: OUTER_W, height: OUTER_H, fill: '#0d0d1a' }));

  // Outer grid lines (subtle)
  const gridG = el('g', { stroke: '#141428', 'stroke-width': 1 });
  for (let gx = 0; gx <= OUTER_W; gx += 50) {
    gridG.appendChild(el('line', { x1: gx, y1: 0, x2: gx, y2: OUTER_H }));
  }
  for (let gy = 0; gy <= OUTER_H; gy += 50) {
    gridG.appendChild(el('line', { x1: 0, y1: gy, x2: OUTER_W, y2: gy }));
  }
  mainSvg.appendChild(gridG);

  // Outer origin label
  if (showCoords) {
    const outerOrigin = el('text', {
      x: 4, y: 14,
      'font-family': 'monospace',
      'font-size': 9,
      fill: '#3a3a6a',
    });
    outerOrigin.textContent = 'outer SVG (0,0)';
    mainSvg.appendChild(outerOrigin);
  }

  // ── Helper: boundary highlight box ──
  function addBoundary(x, y, w, h, color) {
    if (!showBounds) return;
    mainSvg.appendChild(el('rect', {
      x, y, width: w, height: h,
      fill: 'none',
      stroke: color,
      'stroke-width': 1.5,
      'stroke-dasharray': '6 3',
      opacity: 0.6,
    }));
  }

  // ── Helper: coordinate corner labels ──
  function addCornerLabel(x, y, w, h, vb, color) {
    if (!showCoords) return;
    const lbl = el('text', {
      x: x + 4, y: y - 4,
      'font-family': 'monospace',
      'font-size': 8.5,
      fill: color,
      opacity: 0.75,
    });
    lbl.textContent = `viewBox="${vb}"`;
    mainSvg.appendChild(lbl);
  }

  // ── Clock inner SVG ──
  const clockSvg = el('svg', {
    xmlns: NS,
    x: layout.clockX,
    y: layout.clockY,
    width: clock.w,
    height: clock.h,
    viewBox: '0 0 100 100',
  });
  buildClock(clockSvg);
  mainSvg.appendChild(clockSvg);
  addBoundary(layout.clockX, layout.clockY, clock.w, clock.h, '#f6a800');
  addCornerLabel(layout.clockX, layout.clockY, clock.w, clock.h, '0 0 100 100', '#f6a800');

  // ── Chart inner SVG ──
  const chartSvg = el('svg', {
    xmlns: NS,
    x: layout.chartX,
    y: layout.chartY,
    width: chart.w,
    height: chart.h,
    viewBox: '0 0 200 120',
  });
  buildChart(chartSvg);
  mainSvg.appendChild(chartSvg);
  addBoundary(layout.chartX, layout.chartY, chart.w, chart.h, '#00d4ff');
  addCornerLabel(layout.chartX, layout.chartY, chart.w, chart.h, '0 0 200 120', '#00d4ff');

  // ── Icon inner SVG ──
  const iconSvg = el('svg', {
    xmlns: NS,
    x: layout.iconX,
    y: layout.iconY,
    width: icon.w,
    height: icon.h,
    viewBox: '0 0 60 60',
  });
  buildIcons(iconSvg);
  mainSvg.appendChild(iconSvg);
  addBoundary(layout.iconX, layout.iconY, icon.w, icon.h, '#8be78b');
  addCornerLabel(layout.iconX, layout.iconY, icon.w, icon.h, '0 0 60 60', '#8be78b');

  // ── Map inner SVG ──
  const mapSvg = el('svg', {
    xmlns: NS,
    x: layout.mapX,
    y: layout.mapY,
    width: map.w,
    height: map.h,
    viewBox: '-180 -90 360 180',
  });
  buildMap(mapSvg);
  mainSvg.appendChild(mapSvg);
  addBoundary(layout.mapX, layout.mapY, map.w, map.h, '#e07ef0');
  addCornerLabel(layout.mapX, layout.mapY, map.w, map.h, '-180 -90 360 180', '#e07ef0');

  updateCode(layout);
}

// ── Code output ────────────────────────────────────────────────────────────────

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function colorTag(name)  { return `<span class="tok-tag">&lt;${esc(name)}</span>`; }
function colorAttr(name) { return `<span class="tok-attr">${esc(name)}</span>`; }
function colorVal(v)     { return `<span class="tok-val">"${esc(v)}"</span>`; }
function colorPunct(p)   { return `<span class="tok-punct">${esc(p)}</span>`; }

function attr(name, val) {
  return `${colorAttr(name)}${colorPunct('=')}${colorVal(val)}`;
}

function updateCode(layout) {
  const { clock, chart, icon, map } = state;
  const L = layout;

  const lines = [
    `${colorTag('svg')} ${attr('viewBox', '0 0 800 500')} ${colorPunct('...')} ${colorPunct('>')}`,
    ``,
    `  <span class="tok-cmt">&lt;!-- Clock: its own world, 100x100 units --&gt;</span>`,
    `  ${colorTag('svg')} ${attr('x', L.clockX)} ${attr('y', L.clockY)}`,
    `       ${attr('width', clock.w)} ${attr('height', clock.h)}`,
    `       ${attr('viewBox', '0 0 100 100')}${colorPunct('>')}`,
    `    ${colorTag('circle')} ${attr('cx', '50')} ${attr('cy', '50')} ${attr('r', '46')} ${colorPunct('/>')}`,
    `    ${colorPunct('...')} <span class="tok-cmt">&lt;!-- clock hands in 0..100 space --&gt;</span>`,
    `  ${colorTag('/svg')}${colorPunct('>')}`,
    ``,
    `  <span class="tok-cmt">&lt;!-- Chart: 200x120 units, bar heights in that space --&gt;</span>`,
    `  ${colorTag('svg')} ${attr('x', L.chartX)} ${attr('y', L.chartY)}`,
    `       ${attr('width', chart.w)} ${attr('height', chart.h)}`,
    `       ${attr('viewBox', '0 0 200 120')}${colorPunct('>')}`,
    `    ${colorPunct('...')} <span class="tok-cmt">&lt;!-- bars use y=108 as baseline --&gt;</span>`,
    `  ${colorTag('/svg')}${colorPunct('>')}`,
    ``,
    `  <span class="tok-cmt">&lt;!-- Icons: compact 60x60 space --&gt;</span>`,
    `  ${colorTag('svg')} ${attr('x', L.iconX)} ${attr('y', L.iconY)}`,
    `       ${attr('width', icon.w)} ${attr('height', icon.h)}`,
    `       ${attr('viewBox', '0 0 60 60')}${colorPunct('>')}`,
    `    ${colorPunct('...')} <span class="tok-cmt">&lt;!-- icons fit in 0..60 space --&gt;</span>`,
    `  ${colorTag('/svg')}${colorPunct('>')}`,
    ``,
    `  <span class="tok-cmt">&lt;!-- Map: origin centred — negative viewBox min-x/y --&gt;</span>`,
    `  ${colorTag('svg')} ${attr('x', L.mapX)} ${attr('y', L.mapY)}`,
    `       ${attr('width', map.w)} ${attr('height', map.h)}`,
    `       ${attr('viewBox', '-180 -90 360 180')}${colorPunct('>')}`,
    `    ${colorPunct('...')} <span class="tok-cmt">&lt;!-- (0,0) is the visual centre --&gt;</span>`,
    `  ${colorTag('/svg')}${colorPunct('>')}`,
    ``,
    `${colorTag('/svg')}${colorPunct('>')}`,
  ];

  nestCode.innerHTML = lines.join('\n');
}

// ── Control wiring ─────────────────────────────────────────────────────────────

function wireSlider(id, stateKey, subKey) {
  const input = document.getElementById(id);
  const valEl = document.getElementById(`${id}-val`);
  input.addEventListener('input', () => {
    state[stateKey][subKey] = Number(input.value);
    valEl.textContent = input.value;
    render();
  });
}

wireSlider('clock-w', 'clock', 'w');
wireSlider('clock-h', 'clock', 'h');
wireSlider('chart-w', 'chart', 'w');
wireSlider('chart-h', 'chart', 'h');
wireSlider('icon-w',  'icon',  'w');
wireSlider('icon-h',  'icon',  'h');
wireSlider('map-w',   'map',   'w');
wireSlider('map-h',   'map',   'h');

document.getElementById('show-bounds').addEventListener('change', (e) => {
  state.showBounds = e.target.checked;
  render();
});

document.getElementById('show-coords').addEventListener('change', (e) => {
  state.showCoords = e.target.checked;
  render();
});

// ── Initial render ─────────────────────────────────────────────────────────────

render();
