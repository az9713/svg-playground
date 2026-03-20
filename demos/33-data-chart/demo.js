import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(_skin, _variables) {},
  onCodeUpdate(_code) {},
});

// ─────────────────────────────────────────────────────────────
//  Constants
// ─────────────────────────────────────────────────────────────

const NS = 'http://www.w3.org/2000/svg';
const SVG_W = 800;
const SVG_H = 500;

// Chart drawing margins (space reserved for axes + labels)
const MARGIN = { top: 30, right: 30, bottom: 60, left: 60 };

// ─────────────────────────────────────────────────────────────
//  Color palettes
// ─────────────────────────────────────────────────────────────

const PALETTES = {
  cyber: {
    label: 'Cyber',
    colors: ['#00d4ff', '#ff6b9d', '#c77dff', '#06ffa5', '#ffd166', '#ff9f1c'],
    bg: '#0a0a18',
    grid: 'rgba(255,255,255,0.07)',
    axis: 'rgba(255,255,255,0.25)',
    text: '#8888aa',
  },
  sunset: {
    label: 'Sunset',
    colors: ['#f07a3a', '#ffd166', '#c0394e', '#6b1a4e', '#ff9f9f', '#ffcc99'],
    bg: '#1a0816',
    grid: 'rgba(255,255,255,0.06)',
    axis: 'rgba(255,200,150,0.3)',
    text: '#cc9977',
  },
  forest: {
    label: 'Forest',
    colors: ['#06ffa5', '#40c9a2', '#2e8b57', '#9dc3a9', '#b5e853', '#5fa44c'],
    bg: '#0b1a12',
    grid: 'rgba(100,255,150,0.07)',
    axis: 'rgba(100,200,130,0.3)',
    text: '#6a9a7a',
  },
  ocean: {
    label: 'Ocean',
    colors: ['#0096ff', '#00d4ff', '#007bff', '#48cae4', '#90e0ef', '#ade8f4'],
    bg: '#020b18',
    grid: 'rgba(0,180,255,0.08)',
    axis: 'rgba(0,180,255,0.25)',
    text: '#4488aa',
  },
  pastel: {
    label: 'Pastel',
    colors: ['#ffb3c6', '#ffc8a2', '#d4f1f4', '#b8f0c8', '#e8d5f5', '#fff0a0'],
    bg: '#1a1a2e',
    grid: 'rgba(255,255,255,0.06)',
    axis: 'rgba(200,200,220,0.3)',
    text: '#9999bb',
  },
};

// ─────────────────────────────────────────────────────────────
//  Sample data presets
// ─────────────────────────────────────────────────────────────

const PRESETS = {
  monthly: [
    { label: 'Jan', value: 42 },
    { label: 'Feb', value: 58 },
    { label: 'Mar', value: 73 },
    { label: 'Apr', value: 65 },
    { label: 'May', value: 91 },
    { label: 'Jun', value: 84 },
    { label: 'Jul', value: 110 },
    { label: 'Aug', value: 96 },
    { label: 'Sep', value: 78 },
    { label: 'Oct', value: 88 },
    { label: 'Nov', value: 103 },
    { label: 'Dec', value: 120 },
  ],
  temperature: [
    { label: 'Mon', value: 18 },
    { label: 'Tue', value: 22 },
    { label: 'Wed', value: 25 },
    { label: 'Thu', value: 21 },
    { label: 'Fri', value: 19 },
    { label: 'Sat', value: 27 },
    { label: 'Sun', value: 30 },
  ],
  market: [
    { label: 'Chrome', value: 65 },
    { label: 'Safari', value: 19 },
    { label: 'Firefox', value: 4 },
    { label: 'Edge', value: 4 },
    { label: 'Other', value: 8 },
  ],
  random: generateRandom(),
};

function generateRandom() {
  const names = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
  const count = 5 + Math.floor(Math.random() * 4);
  return names.slice(0, count).map(label => ({
    label,
    value: Math.round(10 + Math.random() * 90),
  }));
}

// Scatter preset uses {x, y, label} shape — produce both from value array
function toScatterData(data) {
  return data.map((d, i) => ({
    label: d.label,
    x: i * (90 / Math.max(data.length - 1, 1)) + 5,
    y: d.value,
  }));
}

// ─────────────────────────────────────────────────────────────
//  SVG helper utilities
// ─────────────────────────────────────────────────────────────

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function svgText(content, attrs = {}) {
  const el = svgEl('text', attrs);
  el.textContent = content;
  return el;
}

function clearEl(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

// Linear interpolation
function lerp(a, b, t) { return a + (b - a) * t; }

// Map a value from one range to another
function mapRange(value, inMin, inMax, outMin, outMax) {
  if (inMax === inMin) return outMin;
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

// Nice round numbers for axis ticks
function niceMax(rawMax, tickCount = 5) {
  const rough = rawMax / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const nice = [1, 2, 2.5, 5, 10].find(f => f * magnitude >= rough) || 10;
  return nice * magnitude * tickCount;
}

// ─────────────────────────────────────────────────────────────
//  Animation engine
//  Stores "from" and "to" values per element property,
//  interpolating over DURATION ms using rAF.
// ─────────────────────────────────────────────────────────────

const DURATION = 450; // ms

class Animator {
  constructor() {
    this._tasks = [];
    this._raf = null;
    this._start = null;
  }

  // Queue an animation: each item = { el, attr, from, to }
  run(tasks, onDone) {
    cancelAnimationFrame(this._raf);
    this._tasks = tasks;
    this._onDone = onDone || null;
    this._start = null;

    const tick = (ts) => {
      if (!this._start) this._start = ts;
      const t = Math.min((ts - this._start) / DURATION, 1);
      const eased = easeOutCubic(t);

      for (const task of this._tasks) {
        const val = lerp(task.from, task.to, eased);
        task.el.setAttribute(task.attr, val);
      }

      if (t < 1) {
        this._raf = requestAnimationFrame(tick);
      } else {
        // Snap to final values
        for (const task of this._tasks) {
          task.el.setAttribute(task.attr, task.to);
        }
        if (this._onDone) this._onDone();
      }
    };

    this._raf = requestAnimationFrame(tick);
  }

  skip() {
    cancelAnimationFrame(this._raf);
    for (const task of this._tasks) {
      task.el.setAttribute(task.attr, task.to);
    }
  }
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

const animator = new Animator();

// ─────────────────────────────────────────────────────────────
//  App state
// ─────────────────────────────────────────────────────────────

const state = {
  chartType: 'bar',
  palette: 'cyber',
  data: PRESETS.monthly,
  opts: {
    axes: true,
    grid: true,
    labels: true,
    values: true,
    area: false,
    animate: true,
  },
};

// ─────────────────────────────────────────────────────────────
//  Chart renderers
// ─────────────────────────────────────────────────────────────

function getChartArea() {
  return {
    x: MARGIN.left,
    y: MARGIN.top,
    w: SVG_W - MARGIN.left - MARGIN.right,
    h: SVG_H - MARGIN.top - MARGIN.bottom,
  };
}

// ── Bar chart ────────────────────────────────────────────────

function renderBar(root, data, palette, opts) {
  const area = getChartArea();
  const colors = palette.colors;
  const maxVal = Math.max(...data.map(d => d.value), 0);
  const axisMax = niceMax(maxVal || 10);
  const TICK_COUNT = 5;

  // Background
  root.appendChild(svgEl('rect', {
    x: 0, y: 0, width: SVG_W, height: SVG_H,
    fill: palette.bg,
  }));

  // Grid lines
  if (opts.grid) {
    for (let i = 0; i <= TICK_COUNT; i++) {
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgEl('line', {
        x1: area.x, y1: yVal,
        x2: area.x + area.w, y2: yVal,
        stroke: palette.grid,
        'stroke-width': 1,
      }));
    }
  }

  // Axes
  if (opts.axes) {
    // Y axis
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y,
      x2: area.x, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));
    // X axis
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y + area.h,
      x2: area.x + area.w, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));

    // Y tick labels
    for (let i = 0; i <= TICK_COUNT; i++) {
      const tickVal = Math.round((axisMax / TICK_COUNT) * i);
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgText(tickVal, {
        x: area.x - 8, y: yVal + 4,
        fill: palette.text,
        'font-size': 11,
        'text-anchor': 'end',
        'font-family': 'system-ui, sans-serif',
      }));
    }
  }

  // Bars
  const barPad = 0.2;
  const slotW = area.w / data.length;
  const barW = slotW * (1 - barPad);
  const animations = [];

  data.forEach((d, i) => {
    const color = colors[i % colors.length];
    const targetH = mapRange(d.value, 0, axisMax, 0, area.h);
    const x = area.x + i * slotW + slotW * barPad * 0.5;
    const finalY = area.y + area.h - targetH;

    const bar = svgEl('rect', {
      x, y: area.y + area.h,
      width: barW, height: 0,
      fill: color,
      rx: 2,
    });
    root.appendChild(bar);

    if (opts.animate) {
      animations.push({ el: bar, attr: 'y', from: area.y + area.h, to: finalY });
      animations.push({ el: bar, attr: 'height', from: 0, to: targetH });
    } else {
      bar.setAttribute('y', finalY);
      bar.setAttribute('height', targetH);
    }

    // X labels
    if (opts.labels) {
      root.appendChild(svgText(d.label, {
        x: x + barW / 2,
        y: area.y + area.h + 18,
        fill: palette.text,
        'font-size': 11,
        'text-anchor': 'middle',
        'font-family': 'system-ui, sans-serif',
      }));
    }

    // Value labels above bars
    if (opts.values) {
      const valLabel = svgText(d.value, {
        x: x + barW / 2,
        y: finalY - 6,
        fill: color,
        'font-size': 10,
        'text-anchor': 'middle',
        'font-family': 'system-ui, sans-serif',
        opacity: opts.animate ? 0 : 1,
      });
      root.appendChild(valLabel);
      if (opts.animate) {
        animations.push({ el: valLabel, attr: 'opacity', from: 0, to: 1 });
      }
    }
  });

  if (opts.animate && animations.length) {
    animator.run(animations);
  }
}

// ── Line chart ───────────────────────────────────────────────

function renderLine(root, data, palette, opts) {
  const area = getChartArea();
  const colors = palette.colors;
  const maxVal = Math.max(...data.map(d => d.value), 0);
  const minVal = Math.min(...data.map(d => d.value), 0);
  const axisMax = niceMax(maxVal || 10);
  const axisMin = minVal >= 0 ? 0 : -niceMax(Math.abs(minVal) || 10);
  const TICK_COUNT = 5;

  root.appendChild(svgEl('rect', {
    x: 0, y: 0, width: SVG_W, height: SVG_H,
    fill: palette.bg,
  }));

  // Grid
  if (opts.grid) {
    for (let i = 0; i <= TICK_COUNT; i++) {
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgEl('line', {
        x1: area.x, y1: yVal,
        x2: area.x + area.w, y2: yVal,
        stroke: palette.grid, 'stroke-width': 1,
      }));
    }
  }

  // Axes
  if (opts.axes) {
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y,
      x2: area.x, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y + area.h,
      x2: area.x + area.w, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));
    for (let i = 0; i <= TICK_COUNT; i++) {
      const tickVal = Math.round(axisMin + ((axisMax - axisMin) / TICK_COUNT) * i);
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgText(tickVal, {
        x: area.x - 8, y: yVal + 4,
        fill: palette.text,
        'font-size': 11,
        'text-anchor': 'end',
        'font-family': 'system-ui, sans-serif',
      }));
    }
  }

  if (data.length < 2) return;

  // Compute point coordinates
  const pts = data.map((d, i) => {
    const px = area.x + (i / (data.length - 1)) * area.w;
    const py = area.y + area.h - mapRange(d.value, axisMin, axisMax, 0, area.h);
    return { x: px, y: py, d };
  });

  const polyPts = pts.map(p => `${p.x},${p.y}`).join(' ');
  const lineColor = colors[0];

  // Area fill (drawn below line)
  if (opts.area) {
    const baseY = area.y + area.h;
    const areaPath = [
      `M ${pts[0].x},${baseY}`,
      ...pts.map(p => `L ${p.x},${p.y}`),
      `L ${pts[pts.length - 1].x},${baseY}`,
      'Z',
    ].join(' ');
    const areaId = 'line-area-grad';
    const defs = document.getElementById('chart-defs');
    const grad = svgEl('linearGradient', {
      id: areaId, x1: '0', y1: '0', x2: '0', y2: '1',
    });
    const s1 = svgEl('stop', { offset: '0%', 'stop-color': lineColor, 'stop-opacity': 0.35 });
    const s2 = svgEl('stop', { offset: '100%', 'stop-color': lineColor, 'stop-opacity': 0.02 });
    grad.appendChild(s1);
    grad.appendChild(s2);
    defs.appendChild(grad);

    root.appendChild(svgEl('path', {
      d: areaPath,
      fill: `url(#${areaId})`,
      stroke: 'none',
    }));
  }

  // The polyline
  const polyline = svgEl('polyline', {
    points: polyPts,
    fill: 'none',
    stroke: lineColor,
    'stroke-width': 2.5,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
  });

  // Animate: clip using stroke-dashoffset trick
  if (opts.animate) {
    // Approximate total length by summing segment distances
    let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - pts[i - 1].x;
      const dy = pts[i].y - pts[i - 1].y;
      len += Math.sqrt(dx * dx + dy * dy);
    }
    polyline.setAttribute('stroke-dasharray', len);
    polyline.setAttribute('stroke-dashoffset', len);
    root.appendChild(polyline);
    animator.run([
      { el: polyline, attr: 'stroke-dashoffset', from: len, to: 0 },
    ]);
  } else {
    root.appendChild(polyline);
  }

  // Data points and labels
  pts.forEach((p, i) => {
    const dot = svgEl('circle', {
      cx: p.x, cy: p.y, r: 4.5,
      fill: colors[i % colors.length],
      stroke: palette.bg,
      'stroke-width': 1.5,
    });
    root.appendChild(dot);

    if (opts.labels) {
      root.appendChild(svgText(p.d.label, {
        x: p.x,
        y: area.y + area.h + 18,
        fill: palette.text,
        'font-size': 11,
        'text-anchor': 'middle',
        'font-family': 'system-ui, sans-serif',
      }));
    }

    if (opts.values) {
      root.appendChild(svgText(p.d.value, {
        x: p.x + 6,
        y: p.y - 8,
        fill: colors[i % colors.length],
        'font-size': 10,
        'text-anchor': 'start',
        'font-family': 'system-ui, sans-serif',
      }));
    }
  });
}

// ── Pie chart ────────────────────────────────────────────────

function renderPie(root, data, palette, opts) {
  const colors = palette.colors;
  const total = data.reduce((s, d) => s + Math.abs(d.value), 0) || 1;
  const cx = SVG_W / 2;
  const cy = SVG_H / 2;
  const radius = Math.min(SVG_W, SVG_H) * 0.34;

  root.appendChild(svgEl('rect', {
    x: 0, y: 0, width: SVG_W, height: SVG_H,
    fill: palette.bg,
  }));

  let startAngle = -Math.PI / 2; // start at 12 o'clock
  const animations = [];

  data.forEach((d, i) => {
    const color = colors[i % colors.length];
    const sliceFraction = Math.abs(d.value) / total;
    const sweepAngle = sliceFraction * Math.PI * 2;
    const endAngle = startAngle + sweepAngle;

    // Build arc path
    const path = buildArcPath(cx, cy, 0, radius, startAngle, endAngle);
    const slice = svgEl('path', {
      d: path,
      fill: color,
      stroke: palette.bg,
      'stroke-width': 2,
    });
    root.appendChild(slice);

    // Animate: scale slices from 0 using transform on a group
    if (opts.animate) {
      slice.setAttribute('transform', `scale(0)`);
      slice.setAttribute('transform-origin', `${cx} ${cy}`);
      animations.push({ el: slice, attr: 'opacity', from: 0, to: 1 });
    }

    // Label placement — midpoint of arc, pushed outward
    const midAngle = startAngle + sweepAngle / 2;
    const labelR = radius * 0.68;
    const lx = cx + Math.cos(midAngle) * labelR;
    const ly = cy + Math.sin(midAngle) * labelR;

    if (opts.labels && sliceFraction > 0.04) {
      root.appendChild(svgText(d.label, {
        x: lx, y: ly - 6,
        fill: palette.bg,
        'font-size': 11,
        'font-weight': '700',
        'text-anchor': 'middle',
        'font-family': 'system-ui, sans-serif',
        'pointer-events': 'none',
      }));
    }

    if (opts.values && sliceFraction > 0.04) {
      const pct = Math.round(sliceFraction * 100);
      root.appendChild(svgText(`${pct}%`, {
        x: lx, y: ly + 8,
        fill: palette.bg,
        'font-size': 11,
        'text-anchor': 'middle',
        'font-family': 'system-ui, sans-serif',
        'pointer-events': 'none',
      }));
    }

    // Legend entry on the right side
    const legendX = SVG_W - MARGIN.right - 140;
    const legendY = MARGIN.top + i * 22;
    root.appendChild(svgEl('rect', {
      x: legendX, y: legendY,
      width: 12, height: 12,
      fill: color, rx: 2,
    }));
    root.appendChild(svgText(d.label, {
      x: legendX + 18, y: legendY + 10,
      fill: palette.text,
      'font-size': 11,
      'font-family': 'system-ui, sans-serif',
    }));

    startAngle = endAngle;
  });

  // Animate opacity fade-in for slices (CSS transform doesn't work well in SVG via rAF)
  if (opts.animate && animations.length) {
    animator.run(animations);
  }
}

function buildArcPath(cx, cy, innerR, outerR, startAngle, endAngle) {
  const x1 = cx + Math.cos(startAngle) * outerR;
  const y1 = cy + Math.sin(startAngle) * outerR;
  const x2 = cx + Math.cos(endAngle) * outerR;
  const y2 = cy + Math.sin(endAngle) * outerR;
  const x3 = cx + Math.cos(endAngle) * innerR;
  const y3 = cy + Math.sin(endAngle) * innerR;
  const x4 = cx + Math.cos(startAngle) * innerR;
  const y4 = cy + Math.sin(startAngle) * innerR;
  const largeArc = (endAngle - startAngle) > Math.PI ? 1 : 0;

  if (innerR === 0) {
    // Simple pie slice
    return [
      `M ${cx},${cy}`,
      `L ${x1},${y1}`,
      `A ${outerR},${outerR} 0 ${largeArc} 1 ${x2},${y2}`,
      'Z',
    ].join(' ');
  }

  return [
    `M ${x1},${y1}`,
    `A ${outerR},${outerR} 0 ${largeArc} 1 ${x2},${y2}`,
    `L ${x3},${y3}`,
    `A ${innerR},${innerR} 0 ${largeArc} 0 ${x4},${y4}`,
    'Z',
  ].join(' ');
}

// ── Scatter chart ────────────────────────────────────────────

function renderScatter(root, data, palette, opts) {
  const area = getChartArea();
  const colors = palette.colors;

  // Scatter uses {x, y, label} — convert from {label, value} if needed
  const pts = data.map((d, i) => {
    if (typeof d.x === 'number' && typeof d.y === 'number') return d;
    return {
      label: d.label,
      x: i * (90 / Math.max(data.length - 1, 1)) + 5,
      y: d.value,
    };
  });

  const xVals = pts.map(p => p.x);
  const yVals = pts.map(p => p.y);
  const xMin = Math.min(...xVals);
  const xMax = Math.max(...xVals);
  const yMax = Math.max(...yVals, 1);
  const axisXMax = niceMax(xMax || 10, 5);
  const axisYMax = niceMax(yMax || 10, 5);
  const TICK_COUNT = 5;

  root.appendChild(svgEl('rect', {
    x: 0, y: 0, width: SVG_W, height: SVG_H,
    fill: palette.bg,
  }));

  // Grid
  if (opts.grid) {
    for (let i = 0; i <= TICK_COUNT; i++) {
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgEl('line', {
        x1: area.x, y1: yVal,
        x2: area.x + area.w, y2: yVal,
        stroke: palette.grid, 'stroke-width': 1,
      }));
      const xVal = area.x + (i / TICK_COUNT) * area.w;
      root.appendChild(svgEl('line', {
        x1: xVal, y1: area.y,
        x2: xVal, y2: area.y + area.h,
        stroke: palette.grid, 'stroke-width': 1,
      }));
    }
  }

  // Axes
  if (opts.axes) {
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y,
      x2: area.x, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));
    root.appendChild(svgEl('line', {
      x1: area.x, y1: area.y + area.h,
      x2: area.x + area.w, y2: area.y + area.h,
      stroke: palette.axis, 'stroke-width': 1.5,
    }));
    for (let i = 0; i <= TICK_COUNT; i++) {
      const yTick = Math.round((axisYMax / TICK_COUNT) * i);
      const yVal = area.y + area.h - (i / TICK_COUNT) * area.h;
      root.appendChild(svgText(yTick, {
        x: area.x - 8, y: yVal + 4,
        fill: palette.text, 'font-size': 11,
        'text-anchor': 'end', 'font-family': 'system-ui, sans-serif',
      }));
      const xTick = Math.round((axisXMax / TICK_COUNT) * i);
      const xVal = area.x + (i / TICK_COUNT) * area.w;
      root.appendChild(svgText(xTick, {
        x: xVal, y: area.y + area.h + 18,
        fill: palette.text, 'font-size': 11,
        'text-anchor': 'middle', 'font-family': 'system-ui, sans-serif',
      }));
    }
  }

  const animations = [];

  pts.forEach((p, i) => {
    const color = colors[i % colors.length];
    const cx = area.x + mapRange(p.x, 0, axisXMax, 0, area.w);
    const cy = area.y + area.h - mapRange(p.y, 0, axisYMax, 0, area.h);

    const dot = svgEl('circle', {
      cx, cy,
      r: opts.animate ? 0 : 7,
      fill: color,
      stroke: palette.bg,
      'stroke-width': 2,
      opacity: 0.9,
    });
    root.appendChild(dot);

    if (opts.animate) {
      animations.push({ el: dot, attr: 'r', from: 0, to: 7 });
    }

    if (opts.labels) {
      root.appendChild(svgText(p.label, {
        x: cx + 10, y: cy + 4,
        fill: palette.text, 'font-size': 10,
        'font-family': 'system-ui, sans-serif',
      }));
    }

    if (opts.values) {
      root.appendChild(svgText(`(${Math.round(p.x)}, ${Math.round(p.y)})`, {
        x: cx + 10, y: cy + 15,
        fill: color, 'font-size': 9,
        'font-family': 'system-ui, sans-serif',
        opacity: 0.7,
      }));
    }
  });

  if (opts.animate && animations.length) {
    animator.run(animations, updateSourceOutput);
  }
}

// ─────────────────────────────────────────────────────────────
//  Master render dispatcher
// ─────────────────────────────────────────────────────────────

function render() {
  const root = document.getElementById('chart-root');
  const defs = document.getElementById('chart-defs');
  clearEl(root);
  clearEl(defs);

  const palette = PALETTES[state.palette];
  const { data, chartType, opts } = state;

  if (!data || data.length === 0) return;

  switch (chartType) {
    case 'bar':     renderBar(root, data, palette, opts);     break;
    case 'line':    renderLine(root, data, palette, opts);    break;
    case 'pie':     renderPie(root, data, palette, opts);     break;
    case 'scatter': renderScatter(root, data, palette, opts); break;
  }

  updateSourceOutput();
}

// ─────────────────────────────────────────────────────────────
//  SVG source output
// ─────────────────────────────────────────────────────────────

function updateSourceOutput() {
  const svg = document.getElementById('chart-svg');
  const output = document.getElementById('source-output');
  if (!svg || !output) return;
  const raw = new XMLSerializer().serializeToString(svg);
  // Pretty-print: insert newlines after each closing/opening tag pair
  const pretty = raw
    .replace(/></g, '>\n<')
    .replace(/(<\/[^>]+>)\s*(<[^/])/g, '$1\n$2');
  output.textContent = pretty.slice(0, 4000) + (pretty.length > 4000 ? '\n…' : '');
}

// ─────────────────────────────────────────────────────────────
//  UI setup
// ─────────────────────────────────────────────────────────────

function setupChartTabs() {
  const tabs = document.getElementById('chart-tabs');
  tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-type]');
    if (!btn) return;
    tabs.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    state.chartType = btn.dataset.type;
    render();
  });
}

function setupPresets() {
  const row = document.getElementById('preset-row');
  row.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    const key = btn.dataset.preset;
    const data = key === 'random' ? generateRandom() : PRESETS[key];
    state.data = data;
    document.getElementById('json-input').value = JSON.stringify(data, null, 2);
    document.getElementById('json-error').textContent = '';
    document.getElementById('json-input').classList.remove('error');
    render();
  });
}

function setupApplyButton() {
  document.getElementById('btn-apply').addEventListener('click', () => {
    const raw = document.getElementById('json-input').value.trim();
    const errorEl = document.getElementById('json-error');
    const inputEl = document.getElementById('json-input');

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error('Expected a JSON array');
      if (parsed.length === 0) throw new Error('Array must not be empty');
      parsed.forEach((item, idx) => {
        if (typeof item !== 'object' || item === null) {
          throw new Error(`Item ${idx} must be an object`);
        }
        if (typeof item.value !== 'number' && typeof item.x === 'undefined') {
          throw new Error(`Item ${idx} needs a "value" number (or "x"/"y" for scatter)`);
        }
      });
      state.data = parsed;
      errorEl.textContent = '';
      inputEl.classList.remove('error');
      render();
    } catch (err) {
      errorEl.textContent = err.message;
      inputEl.classList.add('error');
    }
  });
}

function setupPalettes() {
  const container = document.getElementById('palette-swatches');

  Object.entries(PALETTES).forEach(([key, pal]) => {
    // Draw a mini gradient swatch
    const btn = document.createElement('button');
    btn.className = 'palette-btn' + (key === state.palette ? ' active' : '');
    btn.title = pal.label;
    btn.dataset.palette = key;

    // Build a gradient SVG for the swatch
    const swatchSvg = document.createElementNS(NS, 'svg');
    swatchSvg.setAttribute('width', '26');
    swatchSvg.setAttribute('height', '26');
    swatchSvg.setAttribute('viewBox', '0 0 26 26');
    swatchSvg.style.borderRadius = '50%';
    swatchSvg.style.display = 'block';

    const segW = 26 / pal.colors.length;
    pal.colors.forEach((c, i) => {
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', i * segW);
      r.setAttribute('y', 0);
      r.setAttribute('width', segW + 1);
      r.setAttribute('height', 26);
      r.setAttribute('fill', c);
      swatchSvg.appendChild(r);
    });
    btn.appendChild(swatchSvg);
    container.appendChild(btn);
  });

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-palette]');
    if (!btn) return;
    container.querySelectorAll('.palette-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.palette = btn.dataset.palette;
    render();
  });
}

function setupToggles() {
  const map = {
    'tog-axes':   'axes',
    'tog-grid':   'grid',
    'tog-labels': 'labels',
    'tog-values': 'values',
    'tog-area':   'area',
    'tog-anim':   'animate',
  };

  Object.entries(map).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', () => {
      state.opts[key] = el.checked;
      render();
    });
  });
}

function setupCopyButton() {
  document.getElementById('btn-copy-svg').addEventListener('click', () => {
    const svg = document.getElementById('chart-svg');
    const text = new XMLSerializer().serializeToString(svg);
    navigator.clipboard.writeText(text).catch(() => {
      // Fallback: select the pre content
      const pre = document.getElementById('source-output');
      const range = document.createRange();
      range.selectNodeContents(pre);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    });
  });
}

// ─────────────────────────────────────────────────────────────
//  Init
// ─────────────────────────────────────────────────────────────

function init() {
  // Pre-fill JSON textarea with default data
  document.getElementById('json-input').value = JSON.stringify(state.data, null, 2);

  setupChartTabs();
  setupPresets();
  setupApplyButton();
  setupPalettes();
  setupToggles();
  setupCopyButton();

  // First render
  render();
}

init();
