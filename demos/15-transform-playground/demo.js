/**
 * Transform Playground — demo.js
 *
 * Lets the user interactively apply translate, rotate, scale, skewX, and
 * skewY to a house icon. The operations can be reordered by dragging, and the
 * resulting composite SVG transform string plus the computed 3x3 matrix are
 * displayed in real time.
 *
 * Matrix convention used here matches the SVG/CSS 2D matrix:
 *   | a  c  e |
 *   | b  d  f |
 *   | 0  0  1 |
 *
 * where (a,b,c,d) form the linear part and (e,f) are the translation.
 */

import { initDemo } from '../../shared/demo-contract.js';

// ── State ──────────────────────────────────────────────────────────────────────

const state = {
  tx:  0,
  ty:  0,
  ra:  0,     // rotate angle (degrees)
  rcx: 0,     // rotate center x
  rcy: 0,     // rotate center y
  sx:  1,
  sy:  1,
  skx: 0,     // skewX degrees
  sky: 0,     // skewY degrees
};

// Transform operation keys in their current application order.
// SVG applies transforms right-to-left in this list (last item applied first
// to the coordinate system, or equivalently first item applied first to the
// shape — the user sees left-to-right = "outer to inner").
let opOrder = ['translate', 'rotate', 'scale', 'skewX', 'skewY'];

// ── DOM refs ───────────────────────────────────────────────────────────────────

const transformedShape = document.getElementById('transformed-shape');
const originH          = document.getElementById('origin-h');
const originV          = document.getElementById('origin-v');
const originCircle     = document.querySelector('#origin-crosshair circle');
const liveCode         = document.getElementById('live-code');
const orderList        = document.getElementById('order-list');

const sliders = {
  tx:  { el: document.getElementById('tx'),  val: document.getElementById('tx-val'),  fmt: v => String(v) },
  ty:  { el: document.getElementById('ty'),  val: document.getElementById('ty-val'),  fmt: v => String(v) },
  ra:  { el: document.getElementById('ra'),  val: document.getElementById('ra-val'),  fmt: v => String(v) },
  rcx: { el: document.getElementById('rcx'), val: document.getElementById('rcx-val'), fmt: v => String(v) },
  rcy: { el: document.getElementById('rcy'), val: document.getElementById('rcy-val'), fmt: v => String(v) },
  sx:  { el: document.getElementById('sx'),  val: document.getElementById('sx-val'),  fmt: v => v.toFixed(2) },
  sy:  { el: document.getElementById('sy'),  val: document.getElementById('sy-val'),  fmt: v => v.toFixed(2) },
  skx: { el: document.getElementById('skx'), val: document.getElementById('skx-val'), fmt: v => String(v) },
  sky: { el: document.getElementById('sky'), val: document.getElementById('sky-val'), fmt: v => String(v) },
};

const matrixCells = {
  a:  document.getElementById('mc-a'),
  b:  document.getElementById('mc-b'),
  '0a': document.getElementById('mc-0a'),
  c:  document.getElementById('mc-c'),
  d:  document.getElementById('mc-d'),
  '0b': document.getElementById('mc-0b'),
  e:  document.getElementById('mc-e'),
  f:  document.getElementById('mc-f'),
  '1': document.getElementById('mc-1'),
};

// ── Matrix math ────────────────────────────────────────────────────────────────

/**
 * Represents a 2D affine transform as the six values used by SVG's matrix():
 *   [a, b, c, d, e, f]
 *
 * In column-major layout this is:
 *   | a  c  e |
 *   | b  d  f |
 *   | 0  0  1 |
 */
function identityMatrix() {
  return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
}

/** Multiply two 2D affine matrices: result = left * right */
function multiplyMatrix(L, R) {
  return {
    a: L.a * R.a + L.c * R.b,
    b: L.b * R.a + L.d * R.b,
    c: L.a * R.c + L.c * R.d,
    d: L.b * R.c + L.d * R.d,
    e: L.a * R.e + L.c * R.f + L.e,
    f: L.b * R.e + L.d * R.f + L.f,
  };
}

/** Build individual operation matrices */
function translateMatrix(tx, ty) {
  return { a: 1, b: 0, c: 0, d: 1, e: tx, f: ty };
}

function rotateMatrix(angleDeg, cx, cy) {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // rotate around (cx, cy): translate(-cx,-cy) * rotate * translate(cx,cy)
  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    e: cx - cx * cos + cy * sin,
    f: cy - cx * sin - cy * cos,
  };
}

function scaleMatrix(sx, sy) {
  return { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 };
}

function skewXMatrix(angleDeg) {
  const tan = Math.tan((angleDeg * Math.PI) / 180);
  return { a: 1, b: 0, c: tan, d: 1, e: 0, f: 0 };
}

function skewYMatrix(angleDeg) {
  const tan = Math.tan((angleDeg * Math.PI) / 180);
  return { a: 1, b: tan, c: 0, d: 1, e: 0, f: 0 };
}

/** Get the matrix for a named operation using current state */
function opMatrix(opName) {
  switch (opName) {
    case 'translate': return translateMatrix(state.tx, state.ty);
    case 'rotate':    return rotateMatrix(state.ra, state.rcx, state.rcy);
    case 'scale':     return scaleMatrix(state.sx, state.sy);
    case 'skewX':     return skewXMatrix(state.skx);
    case 'skewY':     return skewYMatrix(state.sky);
    default:          return identityMatrix();
  }
}

/**
 * Compose all operations in opOrder into a single matrix.
 * SVG reads transform attributes left-to-right, applying each to the current
 * coordinate system. To get the correct composite we multiply left-to-right.
 */
function computeCompositeMatrix() {
  let m = identityMatrix();
  for (const op of opOrder) {
    m = multiplyMatrix(m, opMatrix(op));
  }
  return m;
}

// ── SVG transform string builder ───────────────────────────────────────────────

/** Build the individual transform tokens for each operation in order */
function buildOpTokens() {
  return opOrder
    .map(op => {
      switch (op) {
        case 'translate': {
          if (state.tx === 0 && state.ty === 0) return null;
          return `translate(${state.tx}, ${state.ty})`;
        }
        case 'rotate': {
          if (state.ra === 0) return null;
          if (state.rcx === 0 && state.rcy === 0) {
            return `rotate(${state.ra})`;
          }
          return `rotate(${state.ra}, ${state.rcx}, ${state.rcy})`;
        }
        case 'scale': {
          if (state.sx === 1 && state.sy === 1) return null;
          if (state.sx === state.sy) return `scale(${fmt(state.sx)})`;
          return `scale(${fmt(state.sx)}, ${fmt(state.sy)})`;
        }
        case 'skewX': {
          if (state.skx === 0) return null;
          return `skewX(${state.skx})`;
        }
        case 'skewY': {
          if (state.sky === 0) return null;
          return `skewY(${state.sky})`;
        }
        default: return null;
      }
    })
    .filter(Boolean);
}

function fmt(n) {
  // Show decimals only when needed
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}

// ── Apply state to DOM ─────────────────────────────────────────────────────────

function applyState() {
  // 1. Build transform string from ordered operations
  const tokens = buildOpTokens();
  const transformStr = tokens.length ? tokens.join(' ') : 'none';

  // 2. Update SVG element
  if (tokens.length) {
    transformedShape.setAttribute('transform', tokens.join(' '));
  } else {
    transformedShape.removeAttribute('transform');
  }

  // 3. Move the origin crosshair to rotate center
  const cx = state.rcx;
  const cy = state.rcy;
  originH.setAttribute('x1', cx - 12); originH.setAttribute('x2', cx + 12);
  originH.setAttribute('y1', cy);       originH.setAttribute('y2', cy);
  originV.setAttribute('x1', cx);       originV.setAttribute('x2', cx);
  originV.setAttribute('y1', cy - 12); originV.setAttribute('y2', cy + 12);
  originCircle.setAttribute('cx', cx);
  originCircle.setAttribute('cy', cy);

  // 4. Update 3x3 matrix display
  const m = computeCompositeMatrix();
  updateMatrixDisplay(m);

  // 5. Update live attribute output
  updateLiveCode(tokens);

  // 6. Update order list labels
  updateOrderList();
}

// ── Matrix display ─────────────────────────────────────────────────────────────

const IDENTITY_VALUES = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

function fmtCell(n) {
  const rounded = Math.round(n * 10000) / 10000;
  // Show up to 4 significant decimals, drop trailing zeros
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(4).replace(/\.?0+$/, '');
}

function updateMatrixDisplay(m) {
  // SVG matrix column-major: matrix(a, b, c, d, e, f)
  // Display as:
  //   row 0: a  c  e
  //   row 1: b  d  f
  //   row 2: 0  0  1
  const display = [
    { id: 'a',  val: m.a, idVal: IDENTITY_VALUES.a },
    { id: 'b',  val: m.b, idVal: IDENTITY_VALUES.b },
    { id: '0a', val: 0,   idVal: 0,  fixed: true },
    { id: 'c',  val: m.c, idVal: IDENTITY_VALUES.c },
    { id: 'd',  val: m.d, idVal: IDENTITY_VALUES.d },
    { id: '0b', val: 0,   idVal: 0,  fixed: true },
    { id: 'e',  val: m.e, idVal: IDENTITY_VALUES.e },
    { id: 'f',  val: m.f, idVal: IDENTITY_VALUES.f },
    { id: '1',  val: 1,   idVal: 1,  fixed: true },
  ];

  for (const item of display) {
    const cell = matrixCells[item.id];
    if (!cell) continue;
    cell.textContent = fmtCell(item.val);

    const isIdentity = Math.abs(item.val - item.idVal) < 0.0001;
    cell.classList.toggle('identity', isIdentity || item.fixed);
    cell.classList.toggle('changed', !isIdentity && !item.fixed);
  }
}

// ── Live code output ───────────────────────────────────────────────────────────

function htmlEscape(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function updateLiveCode(tokens) {
  const t = (cls, text) => `<span class="tok-${cls}">${htmlEscape(text)}</span>`;

  if (!tokens.length) {
    liveCode.innerHTML =
      t('attr', 'transform') + t('punc', '=') + t('punc', '"') +
      t('val', 'none') + t('punc', '"');
    return;
  }

  // Color each transform function differently
  const coloredTokens = tokens.map(token => {
    const parenIdx = token.indexOf('(');
    const fn   = token.slice(0, parenIdx);
    const args = token.slice(parenIdx);
    return t('fn', fn) + t('punc', '(') + t('val', args.slice(1, -1)) + t('punc', ')');
  });

  liveCode.innerHTML =
    t('attr', 'transform') + t('punc', '=') + t('punc', '"') +
    coloredTokens.join(t('punc', ' ')) +
    t('punc', '"');
}

// ── Transform order list ───────────────────────────────────────────────────────

/** Human-readable summary for each operation */
function opSummary(op) {
  switch (op) {
    case 'translate': return `${state.tx}, ${state.ty}`;
    case 'rotate':    return `${state.ra}° @ (${state.rcx}, ${state.rcy})`;
    case 'scale':     return `${fmt(state.sx)}, ${fmt(state.sy)}`;
    case 'skewX':     return `${state.skx}°`;
    case 'skewY':     return `${state.sky}°`;
    default:          return '';
  }
}

function opLabel(op) {
  switch (op) {
    case 'translate': return 'translate';
    case 'rotate':    return 'rotate';
    case 'scale':     return 'scale';
    case 'skewX':     return 'skewX';
    case 'skewY':     return 'skewY';
    default:          return op;
  }
}

let dragSrcIndex = null;

function buildOrderList() {
  orderList.innerHTML = '';
  opOrder.forEach((op, index) => {
    const li = document.createElement('li');
    li.className = 'order-item';
    li.draggable = true;
    li.dataset.index = index;

    li.innerHTML = `
      <span class="drag-handle">&#8597;</span>
      <span class="op-badge">${opLabel(op)}</span>
      <span class="op-value">${opSummary(op)}</span>
    `;

    li.addEventListener('dragstart', onDragStart);
    li.addEventListener('dragover',  onDragOver);
    li.addEventListener('dragleave', onDragLeave);
    li.addEventListener('drop',      onDrop);
    li.addEventListener('dragend',   onDragEnd);

    orderList.appendChild(li);
  });
}

function updateOrderList() {
  // Update just the value spans without rebuilding the list (avoids losing
  // drag state and is cheaper)
  const items = orderList.querySelectorAll('.order-item');
  items.forEach((li, index) => {
    const op = opOrder[index];
    const valueSpan = li.querySelector('.op-value');
    if (valueSpan) valueSpan.textContent = opSummary(op);
  });
}

// ── Drag-and-drop reordering ───────────────────────────────────────────────────

function onDragStart(e) {
  dragSrcIndex = parseInt(e.currentTarget.dataset.index, 10);
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  // Firefox requires some data to be set
  e.dataTransfer.setData('text/plain', dragSrcIndex);
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  e.currentTarget.classList.add('drag-over');
}

function onDragLeave(e) {
  e.currentTarget.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  const targetIndex = parseInt(e.currentTarget.dataset.index, 10);
  if (dragSrcIndex === null || dragSrcIndex === targetIndex) return;

  // Reorder the opOrder array
  const moved = opOrder.splice(dragSrcIndex, 1)[0];
  opOrder.splice(targetIndex, 0, moved);

  buildOrderList();
  applyState();
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  orderList.querySelectorAll('.order-item').forEach(li => {
    li.classList.remove('drag-over');
  });
  dragSrcIndex = null;
}

// ── Slider wiring ──────────────────────────────────────────────────────────────

function wireSlider(key, stateKey, parseAs = 'int') {
  const { el, val, fmt: fmtFn } = sliders[key];
  el.addEventListener('input', () => {
    const raw = parseAs === 'float' ? parseFloat(el.value) : parseInt(el.value, 10);
    state[stateKey] = raw;
    val.textContent = fmtFn(raw);
    applyState();
  });
}

wireSlider('tx',  'tx');
wireSlider('ty',  'ty');
wireSlider('ra',  'ra');
wireSlider('rcx', 'rcx');
wireSlider('rcy', 'rcy');
wireSlider('sx',  'sx',  'float');
wireSlider('sy',  'sy',  'float');
wireSlider('skx', 'skx');
wireSlider('sky', 'sky');

// ── Presets ────────────────────────────────────────────────────────────────────

const PRESETS = {
  'flip-h': {
    tx: 0, ty: 0, ra: 0, rcx: 0, rcy: 0,
    sx: -1, sy: 1,
    skx: 0, sky: 0,
    order: ['translate', 'rotate', 'scale', 'skewX', 'skewY'],
  },
  rotate45: {
    tx: 0, ty: 0, ra: 45, rcx: 0, rcy: 0,
    sx: 1, sy: 1,
    skx: 0, sky: 0,
    order: ['translate', 'rotate', 'scale', 'skewX', 'skewY'],
  },
  zoom2x: {
    tx: 0, ty: 0, ra: 0, rcx: 0, rcy: 0,
    sx: 2, sy: 2,
    skx: 0, sky: 0,
    order: ['translate', 'rotate', 'scale', 'skewX', 'skewY'],
  },
  italic: {
    tx: 0, ty: 0, ra: 0, rcx: 0, rcy: 0,
    sx: 1, sy: 1,
    skx: -20, sky: 0,
    order: ['translate', 'rotate', 'scale', 'skewX', 'skewY'],
  },
};

const DEFAULT_STATE = {
  tx: 0, ty: 0, ra: 0, rcx: 0, rcy: 0,
  sx: 1, sy: 1,
  skx: 0, sky: 0,
};

function applyPreset(key) {
  const preset = PRESETS[key];
  if (!preset) return;

  const { order, ...values } = preset;
  Object.assign(state, values);
  opOrder = [...order];

  syncUIToState();
  buildOrderList();
  applyState();
}

function resetAll() {
  Object.assign(state, DEFAULT_STATE);
  opOrder = ['translate', 'rotate', 'scale', 'skewX', 'skewY'];
  syncUIToState();
  buildOrderList();
  applyState();
}

// ── Sync UI controls to state ──────────────────────────────────────────────────

function syncUIToState() {
  for (const [key, { el, val, fmt: fmtFn }] of Object.entries(sliders)) {
    const stateKey = key === 'skx' ? 'skx' : key === 'sky' ? 'sky' : key;
    const value = state[stateKey];
    if (value === undefined) continue;
    el.value = value;
    val.textContent = fmtFn(value);
  }
}

// ── Event wiring ───────────────────────────────────────────────────────────────

document.getElementById('reset-btn').addEventListener('click', resetAll);

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    applyPreset(btn.dataset.preset);

    // Brief visual feedback
    btn.style.borderColor = 'var(--accent)';
    btn.style.color = 'var(--accent)';
    setTimeout(() => {
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 500);
  });
});

// ── Init ───────────────────────────────────────────────────────────────────────

initDemo();

syncUIToState();
buildOrderList();
applyState();
