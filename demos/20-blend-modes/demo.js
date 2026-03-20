import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Blend modes list ──────────────────────────────────────────────────────────

const BLEND_MODES = [
  'normal', 'multiply', 'screen', 'overlay',
  'darken', 'lighten', 'color-dodge', 'color-burn',
  'hard-light', 'soft-light', 'difference', 'exclusion',
  'hue', 'saturation', 'color', 'luminosity',
];

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  colorA: '#ff3355',
  colorB: '#33aaff',
  colorC: '#44ff88',
  opacity: 0.8,
  customMode: 'screen',
  bgShape: 'circle',
  fgShape: 'circle',
  bgColor: '#ff3355',
  fgColor: '#33aaff',
};

// ── DOM refs ──────────────────────────────────────────────────────────────────

const grid        = document.getElementById('blend-grid');
const colorAInput = document.getElementById('color-a');
const colorBInput = document.getElementById('color-b');
const colorCInput = document.getElementById('color-c');
const opacitySlider = document.getElementById('opacity-slider');
const opacityVal  = document.getElementById('opacity-val');
const customBlendSel = document.getElementById('custom-blend-sel');
const custBgColor = document.getElementById('cust-bg-color');
const custFgColor = document.getElementById('cust-fg-color');
const customCode  = document.getElementById('custom-code');
const customSvg   = document.getElementById('custom-svg');
const custBgEl    = document.getElementById('cust-bg');
const custFgEl    = document.getElementById('cust-fg');

// ── Build blend grid ──────────────────────────────────────────────────────────

function makeCellSVG(mode) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('xmlns', ns);

  // Checkerboard bg
  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('width', '100');
  bg.setAttribute('height', '100');
  bg.setAttribute('fill', '#111122');
  svg.appendChild(bg);

  // Three overlapping circles
  const positions = [
    { cx: 42, cy: 38, color: state.colorA },
    { cx: 58, cy: 38, color: state.colorB },
    { cx: 50, cy: 56, color: state.colorC },
  ];

  const g = document.createElementNS(ns, 'g');
  for (const { cx, cy, color } of positions) {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', cx);
    c.setAttribute('cy', cy);
    c.setAttribute('r', '26');
    c.setAttribute('fill', color);
    c.setAttribute('opacity', state.opacity);
    if (mode !== 'normal') {
      c.style.mixBlendMode = mode;
    }
    g.appendChild(c);
  }
  svg.appendChild(g);

  return svg;
}

function buildGrid() {
  grid.innerHTML = '';
  for (const mode of BLEND_MODES) {
    const cell = document.createElement('div');
    cell.className = 'blend-cell';
    cell.dataset.mode = mode;

    const svg = makeCellSVG(mode);
    cell.appendChild(svg);

    const label = document.createElement('div');
    label.className = 'blend-label';
    label.textContent = mode;
    cell.appendChild(label);

    grid.appendChild(cell);
  }
}

function updateGrid() {
  for (const cell of grid.querySelectorAll('.blend-cell')) {
    const mode = cell.dataset.mode;
    const svg = cell.querySelector('svg');
    // Replace the SVG entirely for a clean update
    const newSvg = makeCellSVG(mode);
    svg.replaceWith(newSvg);
  }
}

// ── Build custom mode select ──────────────────────────────────────────────────

function buildCustomSelect() {
  customBlendSel.innerHTML = '';
  for (const mode of BLEND_MODES) {
    const opt = document.createElement('option');
    opt.value = mode;
    opt.textContent = mode;
    if (mode === state.customMode) opt.selected = true;
    customBlendSel.appendChild(opt);
  }
}

// ── Custom SVG shape helpers ──────────────────────────────────────────────────

function starPath(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`);
  }
  return `M${pts.join('L')}Z`;
}

function buildCustomShape(id, shapeType, cx, cy, color, blendMode) {
  const ns = 'http://www.w3.org/2000/svg';
  let el;

  if (shapeType === 'circle') {
    el = document.createElementNS(ns, 'circle');
    el.setAttribute('cx', cx);
    el.setAttribute('cy', cy);
    el.setAttribute('r', '80');
  } else if (shapeType === 'rect') {
    el = document.createElementNS(ns, 'rect');
    el.setAttribute('x', cx - 72);
    el.setAttribute('y', cy - 72);
    el.setAttribute('width', '144');
    el.setAttribute('height', '144');
    el.setAttribute('rx', '12');
  } else {
    el = document.createElementNS(ns, 'path');
    el.setAttribute('d', starPath(cx, cy, 90));
  }

  el.setAttribute('id', id);
  el.setAttribute('fill', color);
  if (blendMode && blendMode !== 'normal') {
    el.style.mixBlendMode = blendMode;
  } else {
    el.style.mixBlendMode = '';
  }
  el.classList.add('drag-shape');
  return el;
}

// Track positions for drag
let shapePosMap = {
  'cust-bg': { x: 110, y: 140 },
  'cust-fg': { x: 170, y: 140 },
};

function rebuildCustomSvg() {
  const ns = 'http://www.w3.org/2000/svg';

  // Remove old shapes
  const oldBg = customSvg.querySelector('#cust-bg');
  const oldFg = customSvg.querySelector('#cust-fg');
  if (oldBg) oldBg.remove();
  if (oldFg) oldFg.remove();

  const bg = buildCustomShape('cust-bg', state.bgShape,
    shapePosMap['cust-bg'].x, shapePosMap['cust-bg'].y,
    state.bgColor, null);
  const fg = buildCustomShape('cust-fg', state.fgShape,
    shapePosMap['cust-fg'].x, shapePosMap['cust-fg'].y,
    state.fgColor, state.customMode);

  customSvg.appendChild(bg);
  customSvg.appendChild(fg);

  bindDrag(bg, 'cust-bg');
  bindDrag(fg, 'cust-fg');

  updateCustomCode();
}

function updateCustomShape(id) {
  const el = customSvg.querySelector(`#${id}`);
  if (!el) return;
  const pos = shapePosMap[id];
  if (el.tagName === 'circle') {
    el.setAttribute('cx', pos.x);
    el.setAttribute('cy', pos.y);
  } else if (el.tagName === 'rect') {
    el.setAttribute('x', pos.x - 72);
    el.setAttribute('y', pos.y - 72);
  } else {
    el.setAttribute('d', starPath(pos.x, pos.y, 90));
  }

  if (id === 'cust-fg') {
    if (state.customMode !== 'normal') {
      el.style.mixBlendMode = state.customMode;
    } else {
      el.style.mixBlendMode = '';
    }
  }

  updateCustomCode();
}

function updateCustomCode() {
  const fgMode = state.customMode !== 'normal'
    ? ` style="mix-blend-mode:${state.customMode}"`
    : '';

  const bgTag = shapeTag(state.bgShape, shapePosMap['cust-bg'], state.bgColor, '');
  const fgTag = shapeTag(state.fgShape, shapePosMap['cust-fg'], state.fgColor, fgMode);

  customCode.textContent = `<svg>\n  ${bgTag}\n  ${fgTag}\n</svg>`;
}

function shapeTag(type, pos, color, extra) {
  if (type === 'circle') {
    return `<circle cx="${Math.round(pos.x)}" cy="${Math.round(pos.y)}" r="80" fill="${color}"${extra}/>`;
  } else if (type === 'rect') {
    return `<rect x="${Math.round(pos.x - 72)}" y="${Math.round(pos.y - 72)}" width="144" height="144" rx="12" fill="${color}"${extra}/>`;
  } else {
    return `<path d="[star]" fill="${color}"${extra}/>`;
  }
}

// ── Drag logic ────────────────────────────────────────────────────────────────

function bindDrag(el, id) {
  let dragging = false;
  let startX, startY, origX, origY;

  el.addEventListener('pointerdown', (e) => {
    dragging = true;
    el.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startY = e.clientY;
    origX = shapePosMap[id].x;
    origY = shapePosMap[id].y;
    e.stopPropagation();
  });

  el.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const svgRect = customSvg.getBoundingClientRect();
    const scaleX = 280 / svgRect.width;
    const scaleY = 280 / svgRect.height;
    const dx = (e.clientX - startX) * scaleX;
    const dy = (e.clientY - startY) * scaleY;
    shapePosMap[id] = {
      x: Math.max(10, Math.min(270, origX + dx)),
      y: Math.max(10, Math.min(270, origY + dy)),
    };
    updateCustomShape(id);
  });

  el.addEventListener('pointerup', () => {
    dragging = false;
  });
}

// ── Event listeners ───────────────────────────────────────────────────────────

colorAInput.addEventListener('input', (e) => {
  state.colorA = e.target.value;
  updateGrid();
});

colorBInput.addEventListener('input', (e) => {
  state.colorB = e.target.value;
  updateGrid();
});

colorCInput.addEventListener('input', (e) => {
  state.colorC = e.target.value;
  updateGrid();
});

opacitySlider.addEventListener('input', (e) => {
  state.opacity = Number(e.target.value) / 100;
  opacityVal.textContent = state.opacity.toFixed(2);
  updateGrid();
});

customBlendSel.addEventListener('change', (e) => {
  state.customMode = e.target.value;
  const fgEl = customSvg.querySelector('#cust-fg');
  if (fgEl) {
    if (state.customMode !== 'normal') {
      fgEl.style.mixBlendMode = state.customMode;
    } else {
      fgEl.style.mixBlendMode = '';
    }
  }
  updateCustomCode();

  // Highlight matching cell in grid
  for (const cell of grid.querySelectorAll('.blend-cell')) {
    cell.classList.toggle('active-custom', cell.dataset.mode === state.customMode);
  }
});

custBgColor.addEventListener('input', (e) => {
  state.bgColor = e.target.value;
  const el = customSvg.querySelector('#cust-bg');
  if (el) el.setAttribute('fill', state.bgColor);
  updateCustomCode();
});

custFgColor.addEventListener('input', (e) => {
  state.fgColor = e.target.value;
  const el = customSvg.querySelector('#cust-fg');
  if (el) el.setAttribute('fill', state.fgColor);
  updateCustomCode();
});

// Shape type buttons
document.querySelectorAll('.shape-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const layer = btn.dataset.shape; // 'bg' or 'fg'
    const type = btn.dataset.type;

    // Update active state for this layer's buttons
    document.querySelectorAll(`.shape-btn[data-shape="${layer}"]`).forEach((b) => {
      b.classList.toggle('active', b === btn);
    });

    if (layer === 'bg') {
      state.bgShape = type;
    } else {
      state.fgShape = type;
    }
    rebuildCustomSvg();
  });
});

// ── Init ──────────────────────────────────────────────────────────────────────

buildGrid();
buildCustomSelect();
rebuildCustomSvg();
