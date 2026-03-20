import { initDemo } from '../../shared/demo-contract.js';

// ─── Gradient Layer Definitions ────────────────────────────────────────────
// Each entry describes one SVG layer painted onto the apple/sphere scene.
// type: 'radial' | 'linear'
// shape: 'ellipse' | 'circle' | 'path'
// The scene is a photorealistic red apple with stem and leaf.

const LAYERS = [
  // ── Background ──
  {
    id: 'bg-sky',
    name: 'Background sky',
    type: 'linear',
    shape: 'rect',
    color1: '#0d1b2a', color2: '#1a3a5c',
    x1p: '0%', y1p: '0%', x2p: '0%', y2p: '100%',
    rect: { x: 0, y: 0, w: 420, h: 420 },
    dotColor: '#1a3a5c',
  },
  {
    id: 'bg-surface',
    name: 'Table surface',
    type: 'linear',
    shape: 'rect',
    color1: '#1c1208', color2: '#2e1f0a',
    x1p: '0%', y1p: '0%', x2p: '0%', y2p: '100%',
    rect: { x: 0, y: 280, w: 420, h: 140 },
    dotColor: '#2e1f0a',
  },
  {
    id: 'bg-surface-sheen',
    name: 'Table sheen',
    type: 'linear',
    shape: 'rect',
    color1: 'rgba(255,220,120,0.12)', color2: 'rgba(255,220,120,0)',
    x1p: '0%', y1p: '0%', x2p: '100%', y2p: '0%',
    rect: { x: 0, y: 280, w: 420, h: 60 },
    dotColor: '#c8902a',
  },

  // ── Apple Body ──
  {
    id: 'apple-base',
    name: 'Apple base shape',
    type: 'radial',
    shape: 'path',
    color1: '#c0180c', color2: '#5a0000',
    cx: 210, cy: 220, r: 140, fx: 210, fy: 220,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#c0180c',
  },
  {
    id: 'apple-dark-side',
    name: 'Shadow side (right)',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(0,0,0,0)', color2: 'rgba(0,0,0,0.55)',
    cx: 320, cy: 240, r: 120, fx: 320, fy: 240,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#000',
  },
  {
    id: 'apple-global-light',
    name: 'Global ambient light',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(255,80,40,0.35)', color2: 'rgba(255,0,0,0)',
    cx: 185, cy: 180, r: 160, fx: 185, fy: 180,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#ff5028',
  },
  {
    id: 'apple-left-rim',
    name: 'Left rim light',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(255,100,60,0.4)', color2: 'rgba(255,100,60,0)',
    cx: 110, cy: 200, r: 100, fx: 110, fy: 200,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#ff643c',
  },
  {
    id: 'apple-bottom-fill',
    name: 'Bottom fill color',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(180,20,0,0.6)', color2: 'rgba(80,0,0,0)',
    cx: 210, cy: 360, r: 90, fx: 210, fy: 360,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#b41400',
  },
  {
    id: 'apple-mid-dark',
    name: 'Mid-tone darkening',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(0,0,0,0)', color2: 'rgba(60,0,0,0.45)',
    cx: 240, cy: 300, r: 130, fx: 240, fy: 300,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#3c0000',
  },
  {
    id: 'apple-orange-blush',
    name: 'Orange blush highlight',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(255,160,30,0.28)', color2: 'rgba(255,160,30,0)',
    cx: 160, cy: 155, r: 90, fx: 160, fy: 155,
    pathD: 'M210,100 C285,95 340,150 345,215 C350,285 315,355 265,375 C240,385 215,385 190,375 C140,360 100,295 100,225 C100,150 145,100 210,100 Z',
    dotColor: '#ffa01e',
  },
  {
    id: 'apple-crease-left',
    name: 'Top-left crease shadow',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(0,0,0,0.5)', color2: 'rgba(0,0,0,0)',
    cx: 192, cy: 118, r: 38, ry: 22, fx: 192, fy: 118,
    dotColor: '#000',
  },
  {
    id: 'apple-crease-right',
    name: 'Top-right crease shadow',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(0,0,0,0.4)', color2: 'rgba(0,0,0,0)',
    cx: 228, cy: 118, r: 32, ry: 20, fx: 228, fy: 118,
    dotColor: '#000',
  },

  // ── Primary Highlight ──
  {
    id: 'highlight-main',
    name: 'Primary specular highlight',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,255,255,0.92)', color2: 'rgba(255,255,255,0)',
    cx: 168, cy: 158, r: 42, ry: 30, fx: 165, fy: 152,
    dotColor: '#fff',
  },
  {
    id: 'highlight-secondary',
    name: 'Secondary highlight glow',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,255,255,0.35)', color2: 'rgba(255,255,255,0)',
    cx: 175, cy: 163, r: 70, ry: 50, fx: 170, fy: 158,
    dotColor: '#eee',
  },
  {
    id: 'highlight-specular-dot',
    name: 'Specular micro-dot',
    type: 'radial',
    shape: 'circle',
    color1: 'rgba(255,255,255,1)', color2: 'rgba(255,255,255,0)',
    cx: 163, cy: 152, r: 12, fx: 162, fy: 151,
    dotColor: '#fff',
  },
  {
    id: 'highlight-edge-top',
    name: 'Top edge rim light',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,200,160,0.5)', color2: 'rgba(255,200,160,0)',
    cx: 210, cy: 108, r: 60, ry: 20, fx: 210, fy: 108,
    dotColor: '#ffc8a0',
  },
  {
    id: 'highlight-bottom-rim',
    name: 'Bottom rim reflection',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,120,60,0.35)', color2: 'rgba(255,120,60,0)',
    cx: 210, cy: 372, r: 65, ry: 18, fx: 210, fy: 372,
    dotColor: '#ff783c',
  },

  // ── Reflected Light & Sub-surface ──
  {
    id: 'subsurface-scatter',
    name: 'Sub-surface scattering (left edge)',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,80,20,0.45)', color2: 'rgba(255,80,20,0)',
    cx: 104, cy: 250, r: 45, ry: 70, fx: 104, fy: 250,
    dotColor: '#ff5014',
  },
  {
    id: 'env-reflect',
    name: 'Environment reflection (table)',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(180,120,40,0.3)', color2: 'rgba(180,120,40,0)',
    cx: 210, cy: 340, r: 90, ry: 40, fx: 210, fy: 340,
    dotColor: '#b47828',
  },
  {
    id: 'back-scatter',
    name: 'Back-scatter (top right)',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,50,20,0.3)', color2: 'rgba(255,50,20,0)',
    cx: 310, cy: 140, r: 55, ry: 45, fx: 310, fy: 140,
    dotColor: '#ff3214',
  },

  // ── Stem ──
  {
    id: 'stem-base',
    name: 'Stem base',
    type: 'linear',
    shape: 'path',
    color1: '#4a2800', color2: '#2a1200',
    x1p: '0%', y1p: '0%', x2p: '100%', y2p: '0%',
    pathD: 'M202,98 C200,82 198,68 196,55 C196,50 200,46 205,46 C210,46 216,48 218,53 C222,66 221,80 220,98 Z',
    dotColor: '#4a2800',
  },
  {
    id: 'stem-highlight',
    name: 'Stem highlight',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(180,110,40,0.6)', color2: 'rgba(180,110,40,0)',
    cx: 207, cy: 70, r: 14, fx: 205, fy: 68,
    pathD: 'M202,98 C200,82 198,68 196,55 C196,50 200,46 205,46 C210,46 216,48 218,53 C222,66 221,80 220,98 Z',
    dotColor: '#b46e28',
  },
  {
    id: 'stem-shadow-groove',
    name: 'Stem socket shadow',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(0,0,0,0.7)', color2: 'rgba(0,0,0,0)',
    cx: 210, cy: 100, r: 18, ry: 8, fx: 210, fy: 100,
    dotColor: '#000',
  },

  // ── Leaf ──
  {
    id: 'leaf-base',
    name: 'Leaf base',
    type: 'linear',
    shape: 'path',
    color1: '#1a6618', color2: '#0d3a0c',
    x1p: '0%', y1p: '0%', x2p: '100%', y2p: '100%',
    pathD: 'M218,72 C230,55 258,38 278,42 C282,55 272,76 255,85 C240,92 224,88 218,72 Z',
    dotColor: '#1a6618',
  },
  {
    id: 'leaf-vein',
    name: 'Leaf central vein',
    type: 'linear',
    shape: 'path',
    color1: 'rgba(180,255,160,0.4)', color2: 'rgba(180,255,160,0)',
    x1p: '0%', y1p: '50%', x2p: '100%', y2p: '50%',
    pathD: 'M220,74 C232,65 254,56 270,57 C270,60 248,66 236,72 C228,76 222,77 220,74 Z',
    dotColor: '#b4ffa0',
  },
  {
    id: 'leaf-highlight',
    name: 'Leaf specular',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(180,255,100,0.55)', color2: 'rgba(180,255,100,0)',
    cx: 245, cy: 57, r: 22, fx: 242, fy: 54,
    pathD: 'M218,72 C230,55 258,38 278,42 C282,55 272,76 255,85 C240,92 224,88 218,72 Z',
    dotColor: '#b4ff64',
  },
  {
    id: 'leaf-shadow',
    name: 'Leaf underside shadow',
    type: 'radial',
    shape: 'path',
    color1: 'rgba(0,0,0,0)', color2: 'rgba(0,30,0,0.5)',
    cx: 255, cy: 80, r: 35, fx: 255, fy: 80,
    pathD: 'M218,72 C230,55 258,38 278,42 C282,55 272,76 255,85 C240,92 224,88 218,72 Z',
    dotColor: '#001e00',
  },

  // ── Shadow on Table ──
  {
    id: 'cast-shadow',
    name: 'Cast shadow on table',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(0,0,0,0.6)', color2: 'rgba(0,0,0,0)',
    cx: 220, cy: 390, r: 130, ry: 28, fx: 220, fy: 390,
    dotColor: '#000',
  },
  {
    id: 'shadow-soft-edge',
    name: 'Shadow soft outer edge',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(0,0,0,0.25)', color2: 'rgba(0,0,0,0)',
    cx: 220, cy: 392, r: 160, ry: 38, fx: 220, fy: 392,
    dotColor: '#111',
  },

  // ── Reflection on Table ──
  {
    id: 'table-reflection',
    name: 'Apple reflection on table',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(180,20,0,0.22)', color2: 'rgba(180,20,0,0)',
    cx: 215, cy: 400, r: 95, ry: 30, fx: 215, fy: 400,
    dotColor: '#b41400',
  },
  {
    id: 'table-sheen-spot',
    name: 'Table sheen spot',
    type: 'radial',
    shape: 'ellipse',
    color1: 'rgba(255,255,200,0.12)', color2: 'rgba(255,255,200,0)',
    cx: 170, cy: 310, r: 60, ry: 20, fx: 170, fy: 310,
    dotColor: '#ffffc8',
  },

  // ── Final polish overlays ──
  {
    id: 'final-vignette',
    name: 'Scene vignette',
    type: 'radial',
    shape: 'rect',
    color1: 'rgba(0,0,0,0)', color2: 'rgba(0,0,0,0.55)',
    cx: 210, cy: 210, r: 240, fx: 210, fy: 210,
    rect: { x: 0, y: 0, w: 420, h: 420 },
    dotColor: '#000',
  },
  {
    id: 'final-warmth',
    name: 'Warm color temperature',
    type: 'radial',
    shape: 'rect',
    color1: 'rgba(255,160,30,0.06)', color2: 'rgba(255,160,30,0)',
    cx: 180, cy: 160, r: 260, fx: 180, fy: 160,
    rect: { x: 0, y: 0, w: 420, h: 420 },
    dotColor: '#ffa01e',
  },
];

// ─── State ────────────────────────────────────────────────────────────────
let visibleCount = LAYERS.length;
let wireframeOn = false;
let centersOn = false;
let playTimer = null;

// ─── DOM References ───────────────────────────────────────────────────────
const svg = document.getElementById('main-svg');
const defs = document.getElementById('gradient-defs');
const root = document.getElementById('layer-root');
const wireframe = document.getElementById('wireframe-overlay');
const badge = document.getElementById('tooltip-badge');
const layerSlider = document.getElementById('layer-slider');
const layerCountLabel = document.getElementById('layer-count-label');
const statTotal = document.getElementById('stat-total');
const statVisible = document.getElementById('stat-visible');
const layerListEl = document.getElementById('layer-list');

// ─── Build SVG Definitions ────────────────────────────────────────────────
function buildGradient(layer, index) {
  const ns = 'http://www.w3.org/2000/svg';
  const gid = `grad-${layer.id}`;

  let grad;
  if (layer.type === 'radial') {
    grad = document.createElementNS(ns, 'radialGradient');
    grad.setAttribute('id', gid);
    grad.setAttribute('cx', '50%');
    grad.setAttribute('cy', '50%');
    grad.setAttribute('r', '50%');
    grad.setAttribute('fx', '50%');
    grad.setAttribute('fy', '50%');
    grad.setAttribute('gradientUnits', 'userSpaceOnUse');

    // map cx/cy/r into userSpaceOnUse coords
    const ry = layer.ry || layer.r;
    grad.setAttribute('cx', layer.cx);
    grad.setAttribute('cy', layer.cy);
    grad.setAttribute('r', layer.r);
    grad.setAttribute('fx', layer.fx);
    grad.setAttribute('fy', layer.fy);
    if (layer.ry && layer.ry !== layer.r) {
      // Use gradientTransform to create elliptical radial gradient
      const scaleY = layer.ry / layer.r;
      grad.setAttribute('gradientTransform',
        `translate(${layer.cx},${layer.cy}) scale(1,${scaleY}) translate(-${layer.cx},-${layer.cy})`);
    }
  } else {
    grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', gid);
    grad.setAttribute('gradientUnits', 'objectBoundingBox');
    grad.setAttribute('x1', layer.x1p);
    grad.setAttribute('y1', layer.y1p);
    grad.setAttribute('x2', layer.x2p);
    grad.setAttribute('y2', layer.y2p);
  }

  const stop1 = document.createElementNS(ns, 'stop');
  stop1.setAttribute('offset', '0%');
  stop1.setAttribute('stop-color', layer.color1);
  const stop2 = document.createElementNS(ns, 'stop');
  stop2.setAttribute('offset', '100%');
  stop2.setAttribute('stop-color', layer.color2);

  grad.appendChild(stop1);
  grad.appendChild(stop2);
  defs.appendChild(grad);
}

function buildShape(layer, index) {
  const ns = 'http://www.w3.org/2000/svg';
  const gid = `grad-${layer.id}`;
  let el;

  if (layer.shape === 'rect') {
    el = document.createElementNS(ns, 'rect');
    el.setAttribute('x', layer.rect.x);
    el.setAttribute('y', layer.rect.y);
    el.setAttribute('width', layer.rect.w);
    el.setAttribute('height', layer.rect.h);
  } else if (layer.shape === 'circle') {
    el = document.createElementNS(ns, 'circle');
    el.setAttribute('cx', layer.cx);
    el.setAttribute('cy', layer.cy);
    el.setAttribute('r', layer.r);
  } else if (layer.shape === 'ellipse') {
    el = document.createElementNS(ns, 'ellipse');
    el.setAttribute('cx', layer.cx);
    el.setAttribute('cy', layer.cy);
    el.setAttribute('rx', layer.r);
    el.setAttribute('ry', layer.ry || layer.r);
  } else if (layer.shape === 'path') {
    el = document.createElementNS(ns, 'path');
    el.setAttribute('d', layer.pathD);
  }

  el.setAttribute('fill', `url(#${gid})`);
  el.setAttribute('data-layer-id', layer.id);
  el.setAttribute('data-layer-index', index);

  // Hover tooltip
  el.addEventListener('mouseenter', () => showBadge(layer, index));
  el.addEventListener('mouseleave', hideBadge);

  return el;
}

function buildWireframeMark(layer, index) {
  const ns = 'http://www.w3.org/2000/svg';
  const g = document.createElementNS(ns, 'g');

  if (layer.type === 'radial' && (layer.shape === 'circle' || layer.shape === 'ellipse' || layer.shape === 'path')) {
    // Draw bounding circle
    const circ = document.createElementNS(ns, 'circle');
    circ.setAttribute('cx', layer.cx);
    circ.setAttribute('cy', layer.cy);
    circ.setAttribute('r', layer.r);
    circ.setAttribute('fill', 'none');
    circ.setAttribute('stroke', layer.dotColor);
    circ.setAttribute('stroke-width', '0.8');
    circ.setAttribute('stroke-dasharray', '3,3');
    circ.setAttribute('opacity', '0.5');
    g.appendChild(circ);

    // Focal point
    const fx = document.createElementNS(ns, 'circle');
    fx.setAttribute('cx', layer.fx);
    fx.setAttribute('cy', layer.fy);
    fx.setAttribute('r', '3');
    fx.setAttribute('fill', layer.dotColor);
    fx.setAttribute('opacity', '0.8');
    g.appendChild(fx);

    // Center cross
    const cx_el = document.createElementNS(ns, 'line');
    cx_el.setAttribute('x1', layer.cx - 5); cx_el.setAttribute('y1', layer.cy);
    cx_el.setAttribute('x2', layer.cx + 5); cx_el.setAttribute('y2', layer.cy);
    cx_el.setAttribute('stroke', layer.dotColor); cx_el.setAttribute('stroke-width', '1');
    cx_el.setAttribute('opacity', '0.6');
    g.appendChild(cx_el);
    const cy_el = document.createElementNS(ns, 'line');
    cy_el.setAttribute('x1', layer.cx); cy_el.setAttribute('y1', layer.cy - 5);
    cy_el.setAttribute('x2', layer.cx); cy_el.setAttribute('y2', layer.cy + 5);
    cy_el.setAttribute('stroke', layer.dotColor); cy_el.setAttribute('stroke-width', '1');
    cy_el.setAttribute('opacity', '0.6');
    g.appendChild(cy_el);
  }
  return g;
}

// ─── Initialize Scene ─────────────────────────────────────────────────────
function buildScene() {
  LAYERS.forEach((layer, index) => {
    buildGradient(layer, index);
    const shape = buildShape(layer, index);
    root.appendChild(shape);

    const mark = buildWireframeMark(layer, index);
    mark.setAttribute('data-wf-index', index);
    wireframe.appendChild(mark);
  });

  // Update stats
  statTotal.textContent = LAYERS.length;
  layerSlider.max = LAYERS.length;
  layerSlider.value = LAYERS.length;

  buildLayerList();
  updateVisibility();
}

// ─── Layer List Sidebar ────────────────────────────────────────────────────
function buildLayerList() {
  layerListEl.innerHTML = '';
  LAYERS.forEach((layer, index) => {
    const item = document.createElement('div');
    item.className = 'layer-item';
    item.dataset.index = index;

    const dot = document.createElement('div');
    dot.className = 'layer-dot';
    dot.style.background = layer.dotColor;

    const name = document.createElement('div');
    name.className = 'layer-name';
    name.textContent = layer.name;

    const type = document.createElement('div');
    type.className = 'layer-type';
    type.textContent = layer.type === 'radial' ? 'RG' : 'LG';

    item.appendChild(dot);
    item.appendChild(name);
    item.appendChild(type);
    layerListEl.appendChild(item);
  });
}

// ─── Visibility Control ───────────────────────────────────────────────────
function updateVisibility() {
  const shapes = root.querySelectorAll('[data-layer-index]');
  const wfMarks = wireframe.querySelectorAll('[data-wf-index]');
  const listItems = layerListEl.querySelectorAll('.layer-item');

  shapes.forEach((el) => {
    const i = parseInt(el.getAttribute('data-layer-index'), 10);
    const visible = i < visibleCount;
    el.style.display = visible ? '' : 'none';
  });

  wfMarks.forEach((el) => {
    const i = parseInt(el.getAttribute('data-wf-index'), 10);
    const visible = i < visibleCount;
    el.style.display = visible ? '' : 'none';
  });

  listItems.forEach((item, i) => {
    item.classList.toggle('hidden-layer', i >= visibleCount);
    item.classList.toggle('active', i === visibleCount - 1);
  });

  // Scroll active item into view
  const activeItem = layerListEl.querySelector('.layer-item.active');
  if (activeItem) {
    activeItem.scrollIntoView({ block: 'nearest' });
  }

  layerCountLabel.textContent = visibleCount;
  statVisible.textContent = visibleCount;
}

// ─── Tooltip Badge ────────────────────────────────────────────────────────
function showBadge(layer, index) {
  const typeLabel = layer.type === 'radial' ? 'radialGradient' : 'linearGradient';
  badge.textContent = `#${index + 1} — ${layer.name} [${typeLabel}]`;
  badge.classList.add('visible');
}

function hideBadge() {
  badge.classList.remove('visible');
}

// ─── Wireframe Toggle ─────────────────────────────────────────────────────
function toggleWireframe() {
  wireframeOn = !wireframeOn;
  wireframe.style.display = wireframeOn ? '' : 'none';
  document.getElementById('btn-wireframe').classList.toggle('active', wireframeOn);
}

function toggleCenters() {
  centersOn = !centersOn;
  document.getElementById('btn-centers').classList.toggle('active', centersOn);
  const dots = wireframe.querySelectorAll('circle[r="3"]');
  dots.forEach(d => {
    d.style.display = centersOn ? '' : 'none';
  });
  if (centersOn && !wireframeOn) {
    wireframeOn = true;
    wireframe.style.display = '';
    document.getElementById('btn-wireframe').classList.add('active');
  }
}

// ─── Play Animation ───────────────────────────────────────────────────────
function playReveal() {
  const btn = document.getElementById('btn-play');
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
    btn.textContent = 'Play';
    return;
  }

  // Start from 0
  visibleCount = 0;
  layerSlider.value = 0;
  updateVisibility();
  btn.textContent = 'Pause';

  playTimer = setInterval(() => {
    if (visibleCount >= LAYERS.length) {
      clearInterval(playTimer);
      playTimer = null;
      btn.textContent = 'Play';
      return;
    }
    visibleCount++;
    layerSlider.value = visibleCount;
    updateVisibility();
  }, 220);
}

// ─── Event Listeners ──────────────────────────────────────────────────────
layerSlider.addEventListener('input', () => {
  visibleCount = parseInt(layerSlider.value, 10);
  updateVisibility();
});

document.getElementById('btn-play').addEventListener('click', playReveal);
document.getElementById('btn-all').addEventListener('click', () => {
  visibleCount = LAYERS.length;
  layerSlider.value = visibleCount;
  updateVisibility();
});
document.getElementById('btn-wireframe').addEventListener('click', toggleWireframe);
document.getElementById('btn-centers').addEventListener('click', toggleCenters);

// ─── Boot ─────────────────────────────────────────────────────────────────
buildScene();

initDemo({
  onSkinChange(skin, variables) {},
  onCodeUpdate(code) {},
});
