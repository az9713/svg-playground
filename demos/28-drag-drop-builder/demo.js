import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Constants ─────────────────────────────────────────────────────────────────

const SVG_NS = 'http://www.w3.org/2000/svg';

const COLORS = [
  '#00d4ff', '#ff4477', '#f6c90e', '#44cc88',
  '#c792ea', '#ff8844', '#ffffff', '#1a1a2e',
];

const DEFAULT_COLORS = {
  rect:     '#00d4ff',
  circle:   '#ff4477',
  star:     '#f6c90e',
  triangle: '#44cc88',
  text:     '#c792ea',
};

// ── State ─────────────────────────────────────────────────────────────────────

let shapes     = [];   // { id, type, el, x, y, w, h, rot, fill, textVal }
let selectedId = null;
let shapeCounter = 0;
let dragState  = null; // { type:'move'|'resize'|'rotate', ... }
let dropShape  = null; // shape type being dragged from toolbar

// ── DOM refs ──────────────────────────────────────────────────────────────────

const canvasArea   = document.getElementById('canvas-area');
const builderSvg   = document.getElementById('builder-svg');
const shapesLayer  = document.getElementById('shapes-layer');
const handlesLayer = document.getElementById('handles-layer');
const canvasHint   = document.getElementById('canvas-hint');
const btnForward   = document.getElementById('btn-forward');
const btnBackward  = document.getElementById('btn-backward');
const btnDelete    = document.getElementById('btn-delete');
const btnClear     = document.getElementById('btn-clear');
const statusText   = document.getElementById('status-text');
const colorSwatches = document.getElementById('color-swatches');
const exportCode   = document.getElementById('export-code');

// ── Build color swatches ──────────────────────────────────────────────────────

COLORS.forEach(color => {
  const swatch = document.createElement('div');
  swatch.className = 'color-swatch';
  swatch.style.background = color;
  swatch.style.border = `2px solid transparent`;
  swatch.dataset.color = color;
  swatch.title = color;
  swatch.addEventListener('click', () => applyColor(color));
  colorSwatches.appendChild(swatch);
});

function setActiveColor(color) {
  colorSwatches.querySelectorAll('.color-swatch').forEach(s => {
    s.classList.toggle('active', s.dataset.color === color);
  });
}

// ── SVG coordinate helpers ────────────────────────────────────────────────────

function svgPoint(clientX, clientY) {
  const rect = builderSvg.getBoundingClientRect();
  const vb   = builderSvg.viewBox.baseVal;
  return {
    x: (clientX - rect.left) / rect.width  * vb.width,
    y: (clientY - rect.top)  / rect.height * vb.height,
  };
}

// ── Shape geometry helpers ────────────────────────────────────────────────────

function starPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const angle  = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`);
  }
  return pts.join(' ');
}

function trianglePoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 3; i++) {
    const angle = (Math.PI * 2 / 3) * i - Math.PI / 2;
    pts.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
  }
  return pts.join(' ');
}

// ── Create SVG element for a shape ────────────────────────────────────────────

function createShapeEl(shape) {
  const { type, x, y, w, h, fill, textVal } = shape;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r  = Math.min(w, h) / 2;
  let el;

  switch (type) {
    case 'rect':
      el = document.createElementNS(SVG_NS, 'rect');
      el.setAttribute('x', x);
      el.setAttribute('y', y);
      el.setAttribute('width', w);
      el.setAttribute('height', h);
      el.setAttribute('rx', '6');
      break;
    case 'circle':
      el = document.createElementNS(SVG_NS, 'circle');
      el.setAttribute('cx', cx);
      el.setAttribute('cy', cy);
      el.setAttribute('r', r);
      break;
    case 'star':
      el = document.createElementNS(SVG_NS, 'polygon');
      el.setAttribute('points', starPoints(cx, cy, r));
      break;
    case 'triangle':
      el = document.createElementNS(SVG_NS, 'polygon');
      el.setAttribute('points', trianglePoints(cx, cy, r));
      break;
    case 'text':
      el = document.createElementNS(SVG_NS, 'text');
      el.setAttribute('x', cx);
      el.setAttribute('y', cy + 12);
      el.setAttribute('text-anchor', 'middle');
      el.setAttribute('font-size', Math.max(14, h * 0.6));
      el.setAttribute('font-family', 'sans-serif');
      el.setAttribute('font-weight', 'bold');
      el.textContent = textVal || 'Text';
      break;
  }

  el.setAttribute('fill', fill);
  el.setAttribute('data-id', shape.id);

  if (shape.rot) {
    el.setAttribute('transform', `rotate(${shape.rot},${cx},${cy})`);
  }

  el.style.cursor = 'move';
  return el;
}

// ── Add shape to canvas ───────────────────────────────────────────────────────

function addShape(type, x, y) {
  const id   = ++shapeCounter;
  const size = type === 'text' ? 80 : 70;
  const shape = {
    id,
    type,
    x: x - size / 2,
    y: y - size / 2,
    w: size,
    h: size,
    rot: 0,
    fill: DEFAULT_COLORS[type] || '#00d4ff',
    textVal: 'Text',
  };

  const el = createShapeEl(shape);
  shape.el = el;
  shapes.push(shape);
  shapesLayer.appendChild(el);

  canvasHint.style.display = 'none';
  updateStatus();
  selectShape(id);
  return shape;
}

// ── Re-render a shape's SVG element ──────────────────────────────────────────

function rerenderShape(shape) {
  const old = shape.el;
  const newEl = createShapeEl(shape);
  shape.el = newEl;
  old.replaceWith(newEl);
  updateHandles();
}

// ── Selection & handles ───────────────────────────────────────────────────────

function selectShape(id) {
  selectedId = id;
  const shape = shapes.find(s => s.id === id);

  // Style all shapes
  shapes.forEach(s => {
    s.el.style.opacity = (s.id === id) ? '1' : '0.75';
    s.el.style.outline = '';
  });

  btnForward.disabled = !shape;
  btnBackward.disabled = !shape;
  btnDelete.disabled = !shape;

  if (shape) {
    setActiveColor(shape.fill);
  }

  updateHandles();
}

function deselectAll() {
  selectedId = null;
  shapes.forEach(s => { s.el.style.opacity = '1'; });
  handlesLayer.innerHTML = '';
  btnForward.disabled  = true;
  btnBackward.disabled = true;
  btnDelete.disabled   = true;
}

function updateHandles() {
  handlesLayer.innerHTML = '';
  if (!selectedId) return;
  const shape = shapes.find(s => s.id === selectedId);
  if (!shape) return;

  const { x, y, w, h } = shape;
  const cx = x + w / 2;
  const cy = y + h / 2;

  // Selection box
  const box = document.createElementNS(SVG_NS, 'rect');
  box.setAttribute('x', x - 4);
  box.setAttribute('y', y - 4);
  box.setAttribute('width', w + 8);
  box.setAttribute('height', h + 8);
  box.setAttribute('fill', 'none');
  box.setAttribute('stroke', '#00d4ff');
  box.setAttribute('stroke-width', '1.5');
  box.setAttribute('stroke-dasharray', '5,3');
  box.setAttribute('rx', '3');
  if (shape.rot) {
    box.setAttribute('transform', `rotate(${shape.rot},${cx},${cy})`);
  }
  handlesLayer.appendChild(box);

  // Corner resize handles
  const corners = [
    [x - 4, y - 4],
    [x + w + 4 - 8, y - 4],
    [x - 4, y + h + 4 - 8],
    [x + w + 4 - 8, y + h + 4 - 8],
  ];

  corners.forEach(([hx, hy], i) => {
    const h_el = document.createElementNS(SVG_NS, 'rect');
    h_el.setAttribute('x', hx);
    h_el.setAttribute('y', hy);
    h_el.setAttribute('width', '8');
    h_el.setAttribute('height', '8');
    h_el.setAttribute('rx', '2');
    h_el.setAttribute('class', 'sel-handle');
    h_el.setAttribute('data-handle', `corner-${i}`);
    h_el.style.cursor = 'nwse-resize';
    if (shape.rot) {
      h_el.setAttribute('transform', `rotate(${shape.rot},${cx},${cy})`);
    }
    handlesLayer.appendChild(h_el);
  });

  // Rotation handle
  const rot = document.createElementNS(SVG_NS, 'circle');
  const rotY = y - 28;
  rot.setAttribute('cx', cx);
  rot.setAttribute('cy', rotY);
  rot.setAttribute('r', '7');
  rot.setAttribute('class', 'rot-handle');
  rot.setAttribute('data-handle', 'rotate');
  if (shape.rot) {
    rot.setAttribute('transform', `rotate(${shape.rot},${cx},${cy})`);
  }

  // Line from box to rotation handle
  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', cx);
  line.setAttribute('y1', y - 4);
  line.setAttribute('x2', cx);
  line.setAttribute('y2', rotY);
  line.setAttribute('stroke', '#00d4ff');
  line.setAttribute('stroke-width', '1');
  if (shape.rot) {
    line.setAttribute('transform', `rotate(${shape.rot},${cx},${cy})`);
  }
  handlesLayer.appendChild(line);
  handlesLayer.appendChild(rot);
}

// ── Pointer interaction ───────────────────────────────────────────────────────

builderSvg.addEventListener('pointerdown', (e) => {
  const target = e.target;
  const handle = target.getAttribute('data-handle');
  const shapeId = parseInt(target.getAttribute('data-id'));
  const pt = svgPoint(e.clientX, e.clientY);

  if (handle === 'rotate') {
    const shape = shapes.find(s => s.id === selectedId);
    if (!shape) return;
    e.preventDefault();
    builderSvg.setPointerCapture(e.pointerId);
    const cx = shape.x + shape.w / 2;
    const cy = shape.y + shape.h / 2;
    dragState = { type: 'rotate', shape, cx, cy };
    return;
  }

  if (handle && handle.startsWith('corner')) {
    const shape = shapes.find(s => s.id === selectedId);
    if (!shape) return;
    e.preventDefault();
    builderSvg.setPointerCapture(e.pointerId);
    dragState = {
      type: 'resize',
      shape,
      startPt: pt,
      origX: shape.x, origY: shape.y,
      origW: shape.w, origH: shape.h,
    };
    return;
  }

  if (!isNaN(shapeId) && shapeId > 0) {
    selectShape(shapeId);
    const shape = shapes.find(s => s.id === shapeId);
    if (!shape) return;
    e.preventDefault();
    builderSvg.setPointerCapture(e.pointerId);
    dragState = {
      type: 'move',
      shape,
      startPt: pt,
      origX: shape.x,
      origY: shape.y,
    };
    return;
  }

  // Clicked background — deselect
  if (target === builderSvg || target.tagName === 'svg') {
    deselectAll();
  }
});

builderSvg.addEventListener('pointermove', (e) => {
  if (!dragState) return;
  const pt = svgPoint(e.clientX, e.clientY);
  const { type, shape } = dragState;

  if (type === 'move') {
    const dx = pt.x - dragState.startPt.x;
    const dy = pt.y - dragState.startPt.y;
    shape.x = dragState.origX + dx;
    shape.y = dragState.origY + dy;
    rerenderShape(shape);
  } else if (type === 'resize') {
    const dx = pt.x - dragState.startPt.x;
    const dy = pt.y - dragState.startPt.y;
    shape.w = Math.max(20, dragState.origW + dx);
    shape.h = Math.max(20, dragState.origH + dy);
    rerenderShape(shape);
  } else if (type === 'rotate') {
    const { cx, cy } = dragState;
    const angle = Math.atan2(pt.y - cy, pt.x - cx) * 180 / Math.PI + 90;
    shape.rot = Math.round(angle);
    rerenderShape(shape);
  }
});

builderSvg.addEventListener('pointerup', () => {
  dragState = null;
  updateExport();
});

// ── Toolbar drag to canvas ────────────────────────────────────────────────────

document.querySelectorAll('.tool-item').forEach(item => {
  item.addEventListener('pointerdown', (e) => {
    dropShape = item.dataset.shape;
    e.preventDefault();
  });

  item.addEventListener('dragstart', (e) => {
    dropShape = item.dataset.shape;
    e.dataTransfer.setData('text/plain', item.dataset.shape);
  });
});

canvasArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  canvasArea.classList.add('drag-over');
});

canvasArea.addEventListener('dragleave', () => {
  canvasArea.classList.remove('drag-over');
});

canvasArea.addEventListener('drop', (e) => {
  e.preventDefault();
  canvasArea.classList.remove('drag-over');
  const type = e.dataTransfer.getData('text/plain') || dropShape;
  if (!type) return;
  const pt = svgPoint(e.clientX, e.clientY);
  addShape(type, pt.x, pt.y);
  updateExport();
  dropShape = null;
});

// Also handle pointer-based drop (touch / no-drag fallback)
canvasArea.addEventListener('pointerup', (e) => {
  if (!dropShape) return;
  // Check if this came from a toolbar item
  const pt = svgPoint(e.clientX, e.clientY);
  const vb = builderSvg.viewBox.baseVal;
  if (pt.x >= 0 && pt.x <= vb.width && pt.y >= 0 && pt.y <= vb.height) {
    addShape(dropShape, pt.x, pt.y);
    updateExport();
  }
  dropShape = null;
  canvasArea.classList.remove('drag-over');
});

canvasArea.addEventListener('pointermove', (e) => {
  if (dropShape) {
    canvasArea.classList.add('drag-over');
  }
});

// ── Z-order ───────────────────────────────────────────────────────────────────

btnForward.addEventListener('click', () => {
  if (!selectedId) return;
  const idx = shapes.findIndex(s => s.id === selectedId);
  if (idx < shapes.length - 1) {
    [shapes[idx], shapes[idx + 1]] = [shapes[idx + 1], shapes[idx]];
    shapesLayer.appendChild(shapes[idx + 1].el);
    updateExport();
  }
});

btnBackward.addEventListener('click', () => {
  if (!selectedId) return;
  const idx = shapes.findIndex(s => s.id === selectedId);
  if (idx > 0) {
    [shapes[idx - 1], shapes[idx]] = [shapes[idx], shapes[idx - 1]];
    shapesLayer.insertBefore(shapes[idx - 1].el, shapes[idx].el);
    updateExport();
  }
});

// ── Delete / Clear ────────────────────────────────────────────────────────────

btnDelete.addEventListener('click', () => {
  if (!selectedId) return;
  const idx = shapes.findIndex(s => s.id === selectedId);
  if (idx === -1) return;
  shapes[idx].el.remove();
  shapes.splice(idx, 1);
  deselectAll();
  updateStatus();
  updateExport();
  if (shapes.length === 0) canvasHint.style.display = '';
});

btnClear.addEventListener('click', () => {
  shapes.forEach(s => s.el.remove());
  shapes = [];
  deselectAll();
  updateStatus();
  exportCode.textContent = '<!-- Build something to see the SVG -->';
  canvasHint.style.display = '';
});

// ── Color ─────────────────────────────────────────────────────────────────────

function applyColor(color) {
  if (!selectedId) return;
  const shape = shapes.find(s => s.id === selectedId);
  if (!shape) return;
  shape.fill = color;
  rerenderShape(shape);
  setActiveColor(color);
  updateExport();
}

// ── Status & Export ───────────────────────────────────────────────────────────

function updateStatus() {
  statusText.textContent = `${shapes.length} shape${shapes.length !== 1 ? 's' : ''}`;
}

function updateExport() {
  if (shapes.length === 0) {
    exportCode.textContent = '<!-- Build something to see the SVG -->';
    return;
  }

  const lines = ['<svg viewBox="0 0 700 420" xmlns="http://www.w3.org/2000/svg">'];
  shapes.forEach(s => {
    const el = s.el;
    const tag = el.tagName;
    const attrs = [];
    for (const attr of el.attributes) {
      if (attr.name === 'data-id' || attr.name === 'style') continue;
      attrs.push(`${attr.name}="${attr.value}"`);
    }
    if (tag === 'text') {
      lines.push(`  <${tag} ${attrs.join(' ')}>${el.textContent}</${tag}>`);
    } else {
      lines.push(`  <${tag} ${attrs.join(' ')}/>`);
    }
  });
  lines.push('</svg>');
  exportCode.textContent = lines.join('\n');
}

document.getElementById('btn-export').addEventListener('click', updateExport);

document.getElementById('btn-copy-export').addEventListener('click', () => {
  updateExport();
  const text = exportCode.textContent;
  if (!text || text.startsWith('<!--')) return;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('btn-copy-export');
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy SVG', 1500);
  }).catch(() => {
    const range = document.createRange();
    range.selectNodeContents(exportCode);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  });
});

document.getElementById('btn-download-export').addEventListener('click', () => {
  updateExport();
  const text = exportCode.textContent;
  if (!text || text.startsWith('<!--')) return;
  const blob = new Blob([text], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'composition.svg';
  a.click();
  URL.revokeObjectURL(url);
});

// ── Keyboard shortcuts ────────────────────────────────────────────────────────

window.addEventListener('keydown', (e) => {
  if (e.key === 'Delete' || e.key === 'Backspace') {
    if (selectedId && document.activeElement === document.body) {
      btnDelete.click();
    }
  }
  if (e.key === 'Escape') {
    deselectAll();
  }
});

// ── Shape element click delegation ───────────────────────────────────────────

// Handled via pointerdown on builderSvg above.
// Initial state ready.
