import { initDemo } from '../../shared/demo-contract.js';

// ── Shell integration ───────────────────────────────────────────────────────
initDemo({
  onSkinChange(_skin, _variables) {
    // CSS variables applied automatically by initDemo; re-render to pick up
    // any colour changes reflected in the accent tokens.
    renderShape();
  },
});

// ── Shape configurations ────────────────────────────────────────────────────
// Each shape entry describes:
//   tag        – SVG element name
//   accent     – CSS custom property value used for the tab + controls tint
//   hint       – educational one-liner shown below the controls
//   attrs      – ordered list of attribute descriptors
//
// Attribute descriptor fields:
//   name       – SVG attribute name (or a logical alias like "fill-color")
//   label      – human-readable label
//   type       – "range" | "color"
//   min/max/step – for range inputs
//   default    – initial value
//   svgAttr    – actual SVG attribute name (defaults to `name`)
//   fixed      – if true, shown in the markup but NOT exposed as a slider
//                (e.g. cx/cy that we lock to the viewport centre)
//   computed   – function(values) => string  for attrs derived from others
//                (e.g. polygon "points" string built from side-count + radius)

const SHAPES = [
  // ── rect ────────────────────────────────────────────────────────────────
  {
    tag: 'rect',
    accent: '#ff6b6b',
    hint: '<strong>rx / ry</strong> round the corners — set both to half the height for a pill shape.',
    attrs: [
      { name: 'x',            label: 'x',            type: 'range', min: 0,   max: 500, step: 1,  default: 100 },
      { name: 'y',            label: 'y',            type: 'range', min: 0,   max: 280, step: 1,  default: 70  },
      { name: 'width',        label: 'width',        type: 'range', min: 10,  max: 560, step: 1,  default: 400 },
      { name: 'height',       label: 'height',       type: 'range', min: 10,  max: 300, step: 1,  default: 200 },
      { name: 'rx',           label: 'rx (x-radius)', type: 'range', min: 0,  max: 150, step: 1,  default: 12  },
      { name: 'ry',           label: 'ry (y-radius)', type: 'range', min: 0,  max: 150, step: 1,  default: 12  },
      { name: 'fill',         label: 'fill',         type: 'color',                     default: '#ff6b6b' },
      { name: 'stroke',       label: 'stroke',       type: 'color',                     default: '#ff2244' },
      { name: 'stroke-width', label: 'stroke-width', type: 'range', min: 0,   max: 20,  step: 0.5, default: 2  },
      { name: 'opacity',      label: 'opacity',      type: 'range', min: 0,   max: 1,   step: 0.01, default: 1 },
    ],
  },

  // ── circle ──────────────────────────────────────────────────────────────
  {
    tag: 'circle',
    accent: '#ffd93d',
    hint: '<strong>r</strong> is the radius — the distance from the centre point to the edge.',
    attrs: [
      { name: 'cx',           label: 'cx (centre x)', type: 'range', min: 0,  max: 600, step: 1,   default: 300 },
      { name: 'cy',           label: 'cy (centre y)', type: 'range', min: 0,  max: 340, step: 1,   default: 170 },
      { name: 'r',            label: 'r (radius)',    type: 'range', min: 1,  max: 160, step: 1,   default: 120 },
      { name: 'fill',         label: 'fill',          type: 'color',                    default: '#ffd93d' },
      { name: 'stroke',       label: 'stroke',        type: 'color',                    default: '#e6b800' },
      { name: 'stroke-width', label: 'stroke-width',  type: 'range', min: 0,  max: 20,  step: 0.5, default: 2   },
      { name: 'opacity',      label: 'opacity',       type: 'range', min: 0,  max: 1,   step: 0.01, default: 1  },
    ],
  },

  // ── ellipse ─────────────────────────────────────────────────────────────
  {
    tag: 'ellipse',
    accent: '#6bcb77',
    hint: '<strong>rx</strong> stretches horizontally, <strong>ry</strong> stretches vertically — when equal you get a circle.',
    attrs: [
      { name: 'cx',           label: 'cx (centre x)', type: 'range', min: 0,   max: 600, step: 1,   default: 300 },
      { name: 'cy',           label: 'cy (centre y)', type: 'range', min: 0,   max: 340, step: 1,   default: 170 },
      { name: 'rx',           label: 'rx (x-radius)', type: 'range', min: 1,   max: 290, step: 1,   default: 220 },
      { name: 'ry',           label: 'ry (y-radius)', type: 'range', min: 1,   max: 160, step: 1,   default: 110 },
      { name: 'fill',         label: 'fill',          type: 'color',                     default: '#6bcb77' },
      { name: 'stroke',       label: 'stroke',        type: 'color',                     default: '#2e7d32' },
      { name: 'stroke-width', label: 'stroke-width',  type: 'range', min: 0,   max: 20,  step: 0.5, default: 2   },
      { name: 'opacity',      label: 'opacity',       type: 'range', min: 0,   max: 1,   step: 0.01, default: 1  },
    ],
  },

  // ── line ────────────────────────────────────────────────────────────────
  {
    tag: 'line',
    accent: '#4d9de0',
    hint: 'A <strong>line</strong> has no fill — only <strong>stroke</strong> and <strong>stroke-width</strong> make it visible.',
    attrs: [
      { name: 'x1',           label: 'x1 (start x)',  type: 'range', min: 0,   max: 600, step: 1,   default: 60  },
      { name: 'y1',           label: 'y1 (start y)',  type: 'range', min: 0,   max: 340, step: 1,   default: 280 },
      { name: 'x2',           label: 'x2 (end x)',    type: 'range', min: 0,   max: 600, step: 1,   default: 540 },
      { name: 'y2',           label: 'y2 (end y)',    type: 'range', min: 0,   max: 340, step: 1,   default: 60  },
      { name: 'stroke',       label: 'stroke',        type: 'color',                     default: '#4d9de0' },
      { name: 'stroke-width', label: 'stroke-width',  type: 'range', min: 1,   max: 40,  step: 0.5, default: 6   },
      { name: 'stroke-linecap', label: 'stroke-linecap (0 butt · 1 round · 2 square)',
                                                        type: 'range', min: 0,   max: 2,   step: 1,   default: 1,
        // Encode the three keyword options as 0/1/2
        computed(vals) {
          return ['butt', 'round', 'square'][vals['stroke-linecap']];
        },
      },
      { name: 'opacity',      label: 'opacity',       type: 'range', min: 0,   max: 1,   step: 0.01, default: 1  },
    ],
  },

  // ── polygon ─────────────────────────────────────────────────────────────
  {
    tag: 'polygon',
    accent: '#c77dff',
    hint: '<strong>sides</strong> and <strong>radius</strong> are helpers — the real attribute is <strong>points</strong>, a list of x,y pairs.',
    attrs: [
      // "sides" and "radius" are synthetic controls that we use to compute "points"
      { name: 'sides',        label: 'sides',         type: 'range', min: 3,   max: 12,  step: 1,   default: 6,
        synthetic: true },
      { name: 'radius',       label: 'radius',        type: 'range', min: 10,  max: 160, step: 1,   default: 130,
        synthetic: true },
      { name: 'rotate',       label: 'rotate (deg)',  type: 'range', min: 0,   max: 360, step: 1,   default: 0,
        synthetic: true },
      { name: 'fill',         label: 'fill',          type: 'color',                     default: '#c77dff' },
      { name: 'stroke',       label: 'stroke',        type: 'color',                     default: '#7b2fff' },
      { name: 'stroke-width', label: 'stroke-width',  type: 'range', min: 0,   max: 20,  step: 0.5, default: 2   },
      { name: 'opacity',      label: 'opacity',       type: 'range', min: 0,   max: 1,   step: 0.01, default: 1  },
    ],
  },
];

// ── State ───────────────────────────────────────────────────────────────────
let activeIndex = 0;

// Per-shape value stores (keyed by attr name)
const shapeValues = SHAPES.map(shape =>
  Object.fromEntries(shape.attrs.map(a => [a.name, a.default]))
);

// ── DOM refs ─────────────────────────────────────────────────────────────────
const tabBar     = document.getElementById('tabBar');
const svg        = document.getElementById('mainSvg');
const controls   = document.getElementById('controls');
const codeOutput = document.getElementById('codeOutput');
const copyHint   = document.getElementById('copyHint');
const hintStrip  = document.getElementById('hintStrip');

// ── Tab bar ───────────────────────────────────────────────────────────────────
function buildTabs() {
  tabBar.innerHTML = '';
  SHAPES.forEach((shape, i) => {
    const btn = document.createElement('button');
    btn.className = 'tab-btn' + (i === activeIndex ? ' active' : '');
    btn.textContent = `<${shape.tag}>`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', i === activeIndex);
    btn.dataset.index = i;
    btn.addEventListener('click', () => selectShape(i));
    tabBar.appendChild(btn);
  });
}

function selectShape(index) {
  activeIndex = index;
  const shape = SHAPES[activeIndex];

  // Update CSS accent token so tab tint + slider colours switch instantly
  document.documentElement.style.setProperty('--shape-accent', shape.accent);

  // Refresh tab button states
  tabBar.querySelectorAll('.tab-btn').forEach((btn, i) => {
    const active = i === activeIndex;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active);
  });

  buildControls();
  renderShape();
  hintStrip.innerHTML = shape.hint;
}

// ── Controls ──────────────────────────────────────────────────────────────────
function buildControls() {
  controls.innerHTML = '';
  const shape = SHAPES[activeIndex];
  const values = shapeValues[activeIndex];

  shape.attrs.forEach(attr => {
    const row = document.createElement('div');
    row.className = 'control-row';

    const lbl = document.createElement('label');
    lbl.setAttribute('for', `ctrl-${attr.name}`);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'attr-name';
    nameSpan.textContent = attr.name;

    const valSpan = document.createElement('span');
    valSpan.className = 'attr-val';
    valSpan.id = `val-${attr.name}`;
    valSpan.textContent = formatValue(attr, values[attr.name]);

    lbl.appendChild(nameSpan);
    lbl.appendChild(document.createTextNode('\u00A0' + attr.label.replace(attr.name, '').trim()));
    // Append value display on the right
    lbl.appendChild(valSpan);

    row.appendChild(lbl);

    if (attr.type === 'range') {
      const input = document.createElement('input');
      input.type = 'range';
      input.id = `ctrl-${attr.name}`;
      input.min  = attr.min;
      input.max  = attr.max;
      input.step = attr.step;
      input.value = values[attr.name];
      input.setAttribute('aria-label', attr.label);

      input.addEventListener('input', () => {
        const raw = parseFloat(input.value);
        values[attr.name] = raw;
        valSpan.textContent = formatValue(attr, raw);
        renderShape();
        updateCode();
      });

      row.appendChild(input);
    } else if (attr.type === 'color') {
      const input = document.createElement('input');
      input.type = 'color';
      input.id = `ctrl-${attr.name}`;
      input.value = values[attr.name];
      input.setAttribute('aria-label', attr.label);

      input.addEventListener('input', () => {
        values[attr.name] = input.value;
        valSpan.textContent = input.value;
        renderShape();
        updateCode();
      });

      row.appendChild(input);
    }

    controls.appendChild(row);
  });
}

// Produce a tidy display string for a value
function formatValue(attr, value) {
  if (attr.type === 'color') return value;
  if (attr.computed) return attr.computed({ [attr.name]: value });
  if (attr.step < 1)  return parseFloat(value).toFixed(2);
  return String(Math.round(value));
}

// ── SVG rendering ─────────────────────────────────────────────────────────────
function buildAttrs(shape, values) {
  // Returns an object of { svgAttrName: stringValue } for every non-synthetic attr
  const result = {};

  shape.attrs.forEach(attr => {
    if (attr.synthetic) return; // handled separately per shape

    const raw = values[attr.name];
    const val = attr.computed ? attr.computed(values) : raw;
    result[attr.name] = val;
  });

  // polygon: derive "points" from synthetic controls
  if (shape.tag === 'polygon') {
    result.points = computePolygonPoints(
      values.sides,
      values.radius,
      values.rotate,
      300, // cx
      170  // cy
    );
  }

  return result;
}

function computePolygonPoints(sides, radius, rotateDeg, cx, cy) {
  const points = [];
  const offsetRad = (rotateDeg * Math.PI) / 180;
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides + offsetRad;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return points.join(' ');
}

function renderShape() {
  const shape  = SHAPES[activeIndex];
  const values = shapeValues[activeIndex];
  const attrs  = buildAttrs(shape, values);

  // Remove any existing shape elements (keep defs, etc.)
  svg.querySelectorAll(':scope > :not(defs)').forEach(el => el.remove());

  const el = document.createElementNS('http://www.w3.org/2000/svg', shape.tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  svg.appendChild(el);

  updateCode(attrs);
}

// ── Code output ───────────────────────────────────────────────────────────────
function updateCode(attrs) {
  const shape = SHAPES[activeIndex];
  const vals  = shapeValues[activeIndex];
  const attrMap = attrs ?? buildAttrs(shape, vals);

  // Build syntax-highlighted HTML
  const attrPairs = Object.entries(attrMap);
  const indentedAttrs = attrPairs.map(([k, v]) => {
    const valStr = typeof v === 'number' ? v : v;
    return (
      `  <span class="tok-attr">${escHtml(k)}</span>` +
      `<span class="tok-eq">=</span>` +
      `<span class="tok-val">"${escHtml(String(valStr))}"</span>`
    );
  });

  const html =
    `<span class="tok-tag">&lt;${shape.tag}</span>\n` +
    indentedAttrs.join('\n') +
    `\n<span class="tok-close">/&gt;</span>`;

  codeOutput.innerHTML = html;
}

function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Copy to clipboard ─────────────────────────────────────────────────────────
function copyMarkup() {
  const shape  = SHAPES[activeIndex];
  const vals   = shapeValues[activeIndex];
  const attrs  = buildAttrs(shape, vals);
  const attrStr = Object.entries(attrs)
    .map(([k, v]) => `  ${k}="${v}"`)
    .join('\n');
  const markup = `<${shape.tag}\n${attrStr}\n/>`;

  navigator.clipboard.writeText(markup).then(() => {
    copyHint.textContent = 'copied!';
    copyHint.classList.add('copied');
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
      copyHint.classList.remove('copied');
    }, 1800);
  }).catch(() => {
    // Fallback for browsers that block clipboard without interaction
    copyHint.textContent = 'copy failed';
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
    }, 1800);
  });
}

codeOutput.addEventListener('click', copyMarkup);
codeOutput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    copyMarkup();
  }
});

// ── Bootstrap ─────────────────────────────────────────────────────────────────
buildTabs();
selectShape(0);
