import { initDemo } from '../../shared/demo-contract.js';

const NS = 'http://www.w3.org/2000/svg';

// ─── Preset Definitions ───────────────────────────────────────────────────
const PRESETS = {
  Aurora: {
    blur: 55,
    points: [
      { x: 0.15, y: 0.2,  color: '#00ff9f', opacity: 0.82, radius: 48 },
      { x: 0.45, y: 0.35, color: '#7b2fff', opacity: 0.75, radius: 52 },
      { x: 0.75, y: 0.15, color: '#00d4ff', opacity: 0.80, radius: 44 },
      { x: 0.3,  y: 0.72, color: '#1a0050', opacity: 0.90, radius: 55 },
      { x: 0.7,  y: 0.65, color: '#00b894', opacity: 0.70, radius: 40 },
    ],
  },
  Sunset: {
    blur: 48,
    points: [
      { x: 0.5,  y: 0.1,  color: '#ffe066', opacity: 0.90, radius: 50 },
      { x: 0.2,  y: 0.45, color: '#ff6b35', opacity: 0.85, radius: 48 },
      { x: 0.75, y: 0.4,  color: '#ff2d55', opacity: 0.80, radius: 46 },
      { x: 0.1,  y: 0.8,  color: '#6c1b7b', opacity: 0.88, radius: 52 },
      { x: 0.6,  y: 0.8,  color: '#1a0030', opacity: 0.95, radius: 55 },
      { x: 0.9,  y: 0.7,  color: '#ff9f43', opacity: 0.72, radius: 38 },
    ],
  },
  Ocean: {
    blur: 60,
    points: [
      { x: 0.1,  y: 0.1,  color: '#00d4ff', opacity: 0.78, radius: 50 },
      { x: 0.5,  y: 0.25, color: '#0078ff', opacity: 0.85, radius: 55 },
      { x: 0.85, y: 0.15, color: '#00ffdd', opacity: 0.70, radius: 42 },
      { x: 0.25, y: 0.65, color: '#004080', opacity: 0.92, radius: 52 },
      { x: 0.7,  y: 0.6,  color: '#0041ff', opacity: 0.80, radius: 48 },
      { x: 0.5,  y: 0.88, color: '#001040', opacity: 0.95, radius: 60 },
    ],
  },
  Candy: {
    blur: 42,
    points: [
      { x: 0.15, y: 0.2,  color: '#ff85ea', opacity: 0.82, radius: 44 },
      { x: 0.5,  y: 0.15, color: '#ffe5f0', opacity: 0.78, radius: 40 },
      { x: 0.82, y: 0.25, color: '#b5eaff', opacity: 0.80, radius: 42 },
      { x: 0.3,  y: 0.6,  color: '#ff6eb4', opacity: 0.85, radius: 48 },
      { x: 0.68, y: 0.65, color: '#c0aaff', opacity: 0.82, radius: 46 },
      { x: 0.5,  y: 0.85, color: '#ffd6ff', opacity: 0.75, radius: 50 },
    ],
  },
};

// ─── App State ────────────────────────────────────────────────────────────
let points = [];
let selectedIndex = -1;
let blurAmount = 40;
let activePreset = 'Aurora';
let dragState = null; // { index, startX, startY, origPx, origPy }
let svgWidth = 600;
let svgHeight = 400;

const svg = document.getElementById('main-svg');
const canvasWrap = document.getElementById('canvas-wrap');
const pointList = document.getElementById('point-list');
const pointControls = document.getElementById('point-controls');
const ptColor = document.getElementById('pt-color');
const ptOpacity = document.getElementById('pt-opacity');
const ptOpacityVal = document.getElementById('pt-opacity-val');
const ptRadius = document.getElementById('pt-radius');
const ptRadiusVal = document.getElementById('pt-radius-val');
const blurSlider = document.getElementById('blur-slider');
const blurVal = document.getElementById('blur-val');

// ─── Render ───────────────────────────────────────────────────────────────
function render() {
  svg.innerHTML = '';

  // Background
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('width', '600');
  bg.setAttribute('height', '400');
  bg.setAttribute('fill', '#050510');
  svg.appendChild(bg);

  // Build defs: one radialGradient + feGaussianBlur filter per point
  const defs = document.createElementNS(NS, 'defs');
  const filterId = 'mesh-blur';
  const filterEl = document.createElementNS(NS, 'filter');
  filterEl.setAttribute('id', filterId);
  filterEl.setAttribute('x', '-50%');
  filterEl.setAttribute('y', '-50%');
  filterEl.setAttribute('width', '200%');
  filterEl.setAttribute('height', '200%');
  const blur = document.createElementNS(NS, 'feGaussianBlur');
  blur.setAttribute('stdDeviation', blurAmount);
  filterEl.appendChild(blur);
  defs.appendChild(filterEl);

  points.forEach((pt, i) => {
    const gradId = `rg${i}`;
    const grad = document.createElementNS(NS, 'radialGradient');
    grad.setAttribute('id', gradId);
    grad.setAttribute('cx', '50%');
    grad.setAttribute('cy', '50%');
    grad.setAttribute('r', '50%');
    grad.setAttribute('gradientUnits', 'objectBoundingBox');

    const stop0 = document.createElementNS(NS, 'stop');
    stop0.setAttribute('offset', '0%');
    stop0.setAttribute('stop-color', pt.color);
    stop0.setAttribute('stop-opacity', pt.opacity);

    const stop1 = document.createElementNS(NS, 'stop');
    stop1.setAttribute('offset', '100%');
    stop1.setAttribute('stop-color', pt.color);
    stop1.setAttribute('stop-opacity', '0');

    grad.appendChild(stop0);
    grad.appendChild(stop1);
    defs.appendChild(grad);
  });
  svg.appendChild(defs);

  // Draw each color blob
  points.forEach((pt, i) => {
    const px = pt.x * svgWidth;
    const py = pt.y * svgHeight;
    const rx = (pt.radius / 100) * svgWidth * 0.9;
    const ry = (pt.radius / 100) * svgHeight * 0.9;

    const ellipse = document.createElementNS(NS, 'ellipse');
    ellipse.setAttribute('cx', px);
    ellipse.setAttribute('cy', py);
    ellipse.setAttribute('rx', rx);
    ellipse.setAttribute('ry', ry);
    ellipse.setAttribute('fill', `url(#rg${i})`);
    ellipse.setAttribute('filter', `url(#${filterId})`);
    svg.appendChild(ellipse);
  });

  // Draw handles on top
  points.forEach((pt, i) => {
    const px = pt.x * svgWidth;
    const py = pt.y * svgHeight;

    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'point-handle');
    g.dataset.index = i;

    const outer = document.createElementNS(NS, 'circle');
    outer.setAttribute('cx', px);
    outer.setAttribute('cy', py);
    outer.setAttribute('r', '12');
    outer.setAttribute('fill', 'rgba(0,0,0,0.35)');
    outer.setAttribute('stroke', i === selectedIndex ? '#ffffff' : 'rgba(255,255,255,0.5)');
    outer.setAttribute('stroke-width', i === selectedIndex ? '2' : '1');

    const inner = document.createElementNS(NS, 'circle');
    inner.setAttribute('cx', px);
    inner.setAttribute('cy', py);
    inner.setAttribute('r', '7');
    inner.setAttribute('fill', pt.color);
    inner.setAttribute('stroke', 'white');
    inner.setAttribute('stroke-width', '1.5');

    g.appendChild(outer);
    g.appendChild(inner);
    g.addEventListener('mousedown', (e) => onHandleMouseDown(e, i));
    g.addEventListener('touchstart', (e) => onHandleTouchStart(e, i), { passive: false });
    svg.appendChild(g);
  });
}

// ─── Interaction ──────────────────────────────────────────────────────────
function getSVGCoords(e) {
  const rect = svg.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  const scaleX = svgWidth / rect.width;
  const scaleY = svgHeight / rect.height;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

svg.addEventListener('click', (e) => {
  // Ignore if we were dragging
  if (dragState && dragState.moved) return;
  // Ignore clicks on handles
  if (e.target.closest('.point-handle')) return;

  const coords = getSVGCoords(e);
  const newPoint = {
    x: coords.x / svgWidth,
    y: coords.y / svgHeight,
    color: randomColor(),
    opacity: 0.82,
    radius: 45,
  };
  points.push(newPoint);
  selectedIndex = points.length - 1;
  activePreset = null;
  render();
  buildPointList();
  updatePointControls();
});

function onHandleMouseDown(e, i) {
  e.stopPropagation();
  const coords = getSVGCoords(e);
  dragState = { index: i, startX: coords.x, startY: coords.y, origPx: points[i].x, origPy: points[i].y, moved: false };
  selectedIndex = i;
  updatePointControls();
  buildPointList();
  render();
}

function onHandleTouchStart(e, i) {
  e.preventDefault();
  e.stopPropagation();
  const coords = getSVGCoords(e);
  dragState = { index: i, startX: coords.x, startY: coords.y, origPx: points[i].x, origPy: points[i].y, moved: false };
  selectedIndex = i;
  updatePointControls();
  buildPointList();
  render();
}

window.addEventListener('mousemove', (e) => {
  if (!dragState) return;
  const coords = getSVGCoords(e);
  const dx = coords.x - dragState.startX;
  const dy = coords.y - dragState.startY;
  if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragState.moved = true;
  const pt = points[dragState.index];
  pt.x = Math.max(0, Math.min(1, dragState.origPx + dx / svgWidth));
  pt.y = Math.max(0, Math.min(1, dragState.origPy + dy / svgHeight));
  render();
  buildPointList();
});

window.addEventListener('touchmove', (e) => {
  if (!dragState) return;
  e.preventDefault();
  const coords = getSVGCoords(e);
  const dx = coords.x - dragState.startX;
  const dy = coords.y - dragState.startY;
  dragState.moved = true;
  const pt = points[dragState.index];
  pt.x = Math.max(0, Math.min(1, dragState.origPx + dx / svgWidth));
  pt.y = Math.max(0, Math.min(1, dragState.origPy + dy / svgHeight));
  render();
  buildPointList();
}, { passive: false });

window.addEventListener('mouseup', () => { dragState = null; });
window.addEventListener('touchend', () => { dragState = null; });

// ─── Point List ───────────────────────────────────────────────────────────
function buildPointList() {
  pointList.innerHTML = '';
  points.forEach((pt, i) => {
    const item = document.createElement('div');
    item.className = 'point-item' + (i === selectedIndex ? ' active' : '');

    const swatch = document.createElement('div');
    swatch.className = 'point-swatch';
    swatch.style.background = pt.color;

    const label = document.createElement('span');
    label.className = 'point-label';
    label.textContent = `P${i + 1} (${Math.round(pt.x * 100)}%, ${Math.round(pt.y * 100)}%)`;

    const removeBtn = document.createElement('button');
    removeBtn.className = 'point-remove';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove point';
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      points.splice(i, 1);
      if (selectedIndex >= points.length) selectedIndex = points.length - 1;
      render();
      buildPointList();
      updatePointControls();
    });

    item.appendChild(swatch);
    item.appendChild(label);
    item.appendChild(removeBtn);
    item.addEventListener('click', () => {
      selectedIndex = i;
      render();
      buildPointList();
      updatePointControls();
    });

    pointList.appendChild(item);
  });
}

// ─── Point Controls ───────────────────────────────────────────────────────
function updatePointControls() {
  if (selectedIndex < 0 || selectedIndex >= points.length) {
    pointControls.style.display = 'none';
    return;
  }
  pointControls.style.display = '';
  const pt = points[selectedIndex];
  ptColor.value = pt.color;
  ptOpacity.value = pt.opacity;
  ptOpacityVal.textContent = pt.opacity.toFixed(2);
  ptRadius.value = pt.radius;
  ptRadiusVal.textContent = pt.radius + '%';
}

ptColor.addEventListener('input', () => {
  if (selectedIndex < 0) return;
  points[selectedIndex].color = ptColor.value;
  render();
  buildPointList();
});

ptOpacity.addEventListener('input', () => {
  if (selectedIndex < 0) return;
  const val = parseFloat(ptOpacity.value);
  points[selectedIndex].opacity = val;
  ptOpacityVal.textContent = val.toFixed(2);
  render();
});

ptRadius.addEventListener('input', () => {
  if (selectedIndex < 0) return;
  const val = parseInt(ptRadius.value);
  points[selectedIndex].radius = val;
  ptRadiusVal.textContent = val + '%';
  render();
});

// ─── Global Controls ──────────────────────────────────────────────────────
blurSlider.addEventListener('input', () => {
  blurAmount = parseInt(blurSlider.value);
  blurVal.textContent = blurAmount;
  render();
});

document.getElementById('btn-clear').addEventListener('click', () => {
  points = [];
  selectedIndex = -1;
  activePreset = null;
  render();
  buildPointList();
  updatePointControls();
  document.querySelectorAll('.preset-grid button').forEach(b => b.classList.remove('active'));
});

document.getElementById('btn-export').addEventListener('click', exportSVG);

// ─── Preset Buttons ───────────────────────────────────────────────────────
function buildPresetButtons() {
  const grid = document.getElementById('preset-grid');
  grid.innerHTML = '';
  Object.keys(PRESETS).forEach(name => {
    const btn = document.createElement('button');
    btn.textContent = name;
    if (name === activePreset) btn.classList.add('active');
    btn.addEventListener('click', () => {
      applyPreset(name);
      document.querySelectorAll('.preset-grid button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
    grid.appendChild(btn);
  });
}

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;
  activePreset = name;
  blurAmount = preset.blur;
  blurSlider.value = blurAmount;
  blurVal.textContent = blurAmount;
  points = preset.points.map(p => ({ ...p }));
  selectedIndex = -1;
  render();
  buildPointList();
  updatePointControls();
}

// ─── Export SVG ───────────────────────────────────────────────────────────
function exportSVG() {
  // Build a clean export SVG with no interactive handles
  let svgOut = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">\n`;
  svgOut += `  <rect width="600" height="400" fill="#050510"/>\n`;
  svgOut += `  <defs>\n`;
  svgOut += `    <filter id="mesh-blur" x="-50%" y="-50%" width="200%" height="200%">\n`;
  svgOut += `      <feGaussianBlur stdDeviation="${blurAmount}"/>\n`;
  svgOut += `    </filter>\n`;
  points.forEach((pt, i) => {
    svgOut += `    <radialGradient id="rg${i}" cx="50%" cy="50%" r="50%">\n`;
    svgOut += `      <stop offset="0%" stop-color="${pt.color}" stop-opacity="${pt.opacity}"/>\n`;
    svgOut += `      <stop offset="100%" stop-color="${pt.color}" stop-opacity="0"/>\n`;
    svgOut += `    </radialGradient>\n`;
  });
  svgOut += `  </defs>\n`;
  points.forEach((pt, i) => {
    const px = (pt.x * 600).toFixed(1);
    const py = (pt.y * 400).toFixed(1);
    const rx = ((pt.radius / 100) * 600 * 0.9).toFixed(1);
    const ry = ((pt.radius / 100) * 400 * 0.9).toFixed(1);
    svgOut += `  <ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#rg${i})" filter="url(#mesh-blur)"/>\n`;
  });
  svgOut += `</svg>`;

  const blob = new Blob([svgOut], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mesh-gradient.svg';
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Mesh Gradient Syntax Display ────────────────────────────────────────
function buildMeshSyntax() {
  const code = document.getElementById('mesh-syntax-code');
  // Show a 2x2 mesh with color stops
  const raw = `<span class="cmt">&lt;!-- SVG2 mesh gradient syntax (spec-compliant, limited browser support) --&gt;</span>
<span class="tag">&lt;svg</span> <span class="att">xmlns</span>=<span class="val">"http://www.w3.org/2000/svg"</span> <span class="att">viewBox</span>=<span class="val">"0 0 400 300"</span><span class="tag">&gt;</span>
  <span class="tag">&lt;defs&gt;</span>
    <span class="cmt">&lt;!-- meshgradient: a grid of Coons patches --&gt;</span>
    <span class="tag">&lt;meshgradient</span> <span class="att">id</span>=<span class="val">"mg1"</span> <span class="att">x</span>=<span class="val">"0"</span> <span class="att">y</span>=<span class="val">"0"</span><span class="tag">&gt;</span>
      <span class="tag">&lt;meshrow&gt;</span>
        <span class="tag">&lt;meshpatch&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ff2d55"</span><span class="tag">/&gt;</span>   <span class="cmt">&lt;!-- top-left corner --&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ff9f43"</span><span class="tag">/&gt;</span>   <span class="cmt">&lt;!-- top-right corner --&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ffe066"</span><span class="tag">/&gt;</span>   <span class="cmt">&lt;!-- bottom-right corner --&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#fd79a8"</span><span class="tag">/&gt;</span>   <span class="cmt">&lt;!-- bottom-left corner --&gt;</span>
        <span class="tag">&lt;/meshpatch&gt;</span>
        <span class="tag">&lt;meshpatch&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ff9f43"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#00d4ff"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#7b2fff"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ffe066"</span><span class="tag">/&gt;</span>
        <span class="tag">&lt;/meshpatch&gt;</span>
      <span class="tag">&lt;/meshrow&gt;</span>
      <span class="tag">&lt;meshrow&gt;</span>
        <span class="tag">&lt;meshpatch&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#fd79a8"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ffe066"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#00b894"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#6c5ce7"</span><span class="tag">/&gt;</span>
        <span class="tag">&lt;/meshpatch&gt;</span>
        <span class="tag">&lt;meshpatch&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#ffe066"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#7b2fff"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#00d4ff"</span><span class="tag">/&gt;</span>
          <span class="tag">&lt;stop</span> <span class="att">stop-color</span>=<span class="val">"#00b894"</span><span class="tag">/&gt;</span>
        <span class="tag">&lt;/meshpatch&gt;</span>
      <span class="tag">&lt;/meshrow&gt;</span>
    <span class="tag">&lt;/meshgradient&gt;</span>
  <span class="tag">&lt;/defs&gt;</span>
  <span class="tag">&lt;rect</span> <span class="att">width</span>=<span class="val">"400"</span> <span class="att">height</span>=<span class="val">"300"</span> <span class="att">fill</span>=<span class="val">"url(#mg1)"</span><span class="tag">/&gt;</span>
<span class="tag">&lt;/svg&gt;</span>`;
  code.innerHTML = raw;
}

// ─── Utility ──────────────────────────────────────────────────────────────
function randomColor() {
  const hue = Math.random() * 360;
  const sat = 60 + Math.random() * 40;
  const lit = 45 + Math.random() * 30;
  return hslToHex(hue, sat, lit);
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// ─── Init ─────────────────────────────────────────────────────────────────
buildPresetButtons();
applyPreset('Aurora');
buildMeshSyntax();

initDemo({
  onSkinChange() {},
  onCodeUpdate() {},
});
