import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── State ────────────────────────────────────────────────────────────────────

/** Each entry: { id, type, subtype?, params: { [key]: value } } */
let pipeline = [];
let nextId = 1;

// ── Default parameters per primitive type/subtype ────────────────────────────

function defaultParams(type, subtype) {
  switch (type) {
    case 'feGaussianBlur':
      return { stdDeviation: 3 };

    case 'feDropShadow':
      return { dx: 4, dy: 4, stdDeviation: 3, floodOpacity: 0.6 };

    case 'feColorMatrix':
      if (subtype === 'saturate')          return { values: 2 };
      if (subtype === 'hueRotate')         return { values: 180 };
      if (subtype === 'luminanceToAlpha')  return {};
      return { values: 1 };

    case 'feTurbulence':
      return { baseFrequency: 0.05, numOctaves: 3, seed: 2 };

    case 'feDisplacementMap':
      return { scale: 30, xChannelSelector: 'R', yChannelSelector: 'G' };

    case 'feMorphology':
      return { radius: 2 };

    case 'feComposite':
      return { operator: 'over', k1: 0, k2: 1, k3: 1, k4: 0 };

    default:
      return {};
  }
}

// ── Human-readable label for a card ──────────────────────────────────────────

function cardLabel(entry) {
  if (entry.subtype) {
    const subtypeMap = { luminanceToAlpha: 'grayscale' };
    return `${entry.type} · ${subtypeMap[entry.subtype] || entry.subtype}`;
  }
  return entry.type;
}

// ── Build one <feXxx .../> element string for code display ───────────────────

function buildPrimitiveAttrs(entry, index, total) {
  const p = entry.params;

  // Determine the 'in' attribute:
  // First primitive reads SourceGraphic; subsequent ones read prior result.
  const inAttr = index === 0 ? 'SourceGraphic' : `result${index - 1}`;
  // Last primitive doesn't need a named result (browser uses it as filter output)
  const resultAttr = index < total - 1 ? `result${index}` : null;

  const attrs = {};

  switch (entry.type) {
    case 'feGaussianBlur':
      attrs.in = inAttr;
      attrs.stdDeviation = p.stdDeviation;
      if (resultAttr) attrs.result = resultAttr;
      break;

    case 'feDropShadow':
      attrs.in = inAttr;
      attrs.dx = p.dx;
      attrs.dy = p.dy;
      attrs.stdDeviation = p.stdDeviation;
      attrs['flood-opacity'] = p.floodOpacity;
      if (resultAttr) attrs.result = resultAttr;
      break;

    case 'feColorMatrix':
      attrs.in = inAttr;
      attrs.type = entry.subtype || 'matrix';
      if (entry.subtype !== 'luminanceToAlpha') {
        attrs.values = p.values;
      }
      if (resultAttr) attrs.result = resultAttr;
      break;

    case 'feTurbulence':
      // feTurbulence doesn't use 'in'
      attrs.type = 'turbulence';
      attrs.baseFrequency = roundTo(p.baseFrequency, 4);
      attrs.numOctaves = p.numOctaves;
      attrs.seed = p.seed;
      attrs.result = resultAttr || `turbResult${index}`;
      // Override: turbulence always needs a named result so displacement can reference it
      if (!resultAttr) {
        // keep the turbResult name so feDisplacementMap can find it
      }
      break;

    case 'feDisplacementMap': {
      // Try to find the most recent feTurbulence result in the pipeline before this index
      const turbIdx = findLastTurbulenceIndex(index);
      attrs.in = inAttr;
      attrs.in2 = turbIdx !== null ? `turbResult${turbIdx}` : 'SourceGraphic';
      attrs.scale = p.scale;
      attrs.xChannelSelector = p.xChannelSelector;
      attrs.yChannelSelector = p.yChannelSelector;
      if (resultAttr) attrs.result = resultAttr;
      break;
    }

    case 'feMorphology':
      attrs.in = inAttr;
      attrs.operator = entry.subtype || 'dilate';
      attrs.radius = p.radius;
      if (resultAttr) attrs.result = resultAttr;
      break;

    case 'feComposite':
      attrs.in = inAttr;
      attrs.in2 = 'SourceGraphic';
      attrs.operator = p.operator;
      if (p.operator === 'arithmetic') {
        attrs.k1 = p.k1;
        attrs.k2 = p.k2;
        attrs.k3 = p.k3;
        attrs.k4 = p.k4;
      }
      if (resultAttr) attrs.result = resultAttr;
      break;
  }

  return attrs;
}

function findLastTurbulenceIndex(beforeIndex) {
  for (let i = beforeIndex - 1; i >= 0; i--) {
    if (pipeline[i].type === 'feTurbulence') return i;
  }
  return null;
}

function roundTo(val, decimals) {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

// ── Build the SVG <filter> element and inject it into the DOM ────────────────

function rebuildFilter() {
  const filterEl = document.getElementById('live-filter');
  // Remove existing primitive children (keep nothing — rewrite fully)
  while (filterEl.firstChild) filterEl.removeChild(filterEl.firstChild);

  if (pipeline.length === 0) {
    // No filter: remove the filter attribute from the group so the image is unfiltered
    document.getElementById('filtered-group').removeAttribute('filter');
    updateCodePanel('');
    return;
  }

  // Ensure filter is applied
  document.getElementById('filtered-group').setAttribute('filter', 'url(#live-filter)');

  const svgNS = 'http://www.w3.org/2000/svg';
  const total = pipeline.length;

  pipeline.forEach((entry, index) => {
    const attrs = buildPrimitiveAttrs(entry, index, total);
    const el = document.createElementNS(svgNS, entry.type);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    filterEl.appendChild(el);
  });

  updateCodePanel(buildCodeString());
}

// ── Build formatted code string for the code panel ───────────────────────────

function buildCodeString() {
  if (pipeline.length === 0) return '';

  const total = pipeline.length;
  const lines = [];
  lines.push('<filter id="live-filter" x="-30%" y="-30%" width="160%" height="160%">');

  pipeline.forEach((entry, index) => {
    const attrs = buildPrimitiveAttrs(entry, index, total);
    const attrStr = Object.entries(attrs)
      .map(([k, v]) => `${k}="${v}"`)
      .join(' ');
    lines.push(`  <${entry.type} ${attrStr}/>`);
  });

  lines.push('</filter>');
  return lines.join('\n');
}

// ── Syntax-highlight the code string into HTML ───────────────────────────────

function highlightCode(raw) {
  if (!raw) return '<span class="tok-cmt">&lt;!-- Add a filter primitive to begin --&gt;</span>';

  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Highlight tag names: &lt;feXxx or &lt;/feXxx or &lt;filter
    .replace(/(&lt;\/?)([\w-]+)/g, (_, open, name) =>
      `<span class="tok-punct">${open}</span><span class="tok-tag">${name}</span>`)
    // Highlight attribute names
    .replace(/\b([\w-]+)(?==)/g, '<span class="tok-attr">$1</span>')
    // Highlight attribute values in quotes
    .replace(/"([^"]*)"/g, '"<span class="tok-val">$1</span>"')
    // Closing punctuation
    .replace(/\/&gt;/g, '<span class="tok-punct">/&gt;</span>');
}

function updateCodePanel(raw) {
  document.getElementById('filter-code').innerHTML = highlightCode(raw);
}

// ── Render the pipeline list in the right column ─────────────────────────────

function renderPipeline() {
  const listEl = document.getElementById('pipeline-list');
  const emptyEl = document.getElementById('pipeline-empty');
  const countEl = document.getElementById('pipeline-count');

  // Clear existing cards (but not the empty placeholder)
  Array.from(listEl.querySelectorAll('.filter-card, .pipeline-arrow')).forEach(el => el.remove());

  countEl.textContent = `${pipeline.length} step${pipeline.length !== 1 ? 's' : ''}`;

  if (pipeline.length === 0) {
    emptyEl.style.display = '';
    return;
  }

  emptyEl.style.display = 'none';

  pipeline.forEach((entry, index) => {
    if (index > 0) {
      const arrow = document.createElement('div');
      arrow.className = 'pipeline-arrow';
      arrow.textContent = '\u25BC';
      listEl.appendChild(arrow);
    }
    listEl.appendChild(buildCard(entry, index));
  });
}

// ── Build a single filter card DOM element ───────────────────────────────────

function buildCard(entry, index) {
  const card = document.createElement('div');
  card.className = 'filter-card';
  card.dataset.id = entry.id;

  // ---- Header
  const header = document.createElement('div');
  header.className = 'filter-card-header';

  const dot = document.createElement('span');
  dot.className = `filter-card-dot dot-${entry.type}`;

  const name = document.createElement('span');
  name.className = 'filter-card-name';
  name.textContent = cardLabel(entry);

  const actions = document.createElement('div');
  actions.className = 'filter-card-actions';

  const upBtn = makeCardBtn('\u25B2', 'move-btn', 'Move up');
  const downBtn = makeCardBtn('\u25BC', 'move-btn', 'Move down');
  const removeBtn = makeCardBtn('\u2715', 'remove-btn', 'Remove');

  upBtn.disabled = index === 0;
  downBtn.disabled = index === pipeline.length - 1;
  if (index === 0) upBtn.style.opacity = '0.25';
  if (index === pipeline.length - 1) downBtn.style.opacity = '0.25';

  upBtn.addEventListener('click', () => moveEntry(entry.id, -1));
  downBtn.addEventListener('click', () => moveEntry(entry.id, 1));
  removeBtn.addEventListener('click', () => removeEntry(entry.id));

  actions.append(upBtn, downBtn, removeBtn);
  header.append(dot, name, actions);

  // ---- Body (param controls)
  const body = document.createElement('div');
  body.className = 'filter-card-body';

  buildParamControls(entry).forEach(row => body.appendChild(row));

  card.append(header, body);
  return card;
}

function makeCardBtn(label, extraClass, title) {
  const btn = document.createElement('button');
  btn.className = `card-btn ${extraClass}`;
  btn.textContent = label;
  btn.title = title;
  return btn;
}

// ── Build parameter control rows for a given entry ───────────────────────────

function buildParamControls(entry) {
  const rows = [];
  const p = entry.params;

  function sliderRow(key, label, min, max, step, displayFn) {
    const row = document.createElement('div');
    row.className = 'param-row';

    const lbl = document.createElement('span');
    lbl.className = 'param-label';
    lbl.textContent = label;

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = min;
    slider.max = max;
    slider.step = step;
    slider.value = p[key];

    const valDisplay = document.createElement('span');
    valDisplay.className = 'param-value';
    valDisplay.textContent = displayFn ? displayFn(p[key]) : p[key];

    slider.addEventListener('input', () => {
      const raw = parseFloat(slider.value);
      p[key] = raw;
      valDisplay.textContent = displayFn ? displayFn(raw) : raw;
      rebuildFilter();
    });

    row.append(lbl, slider, valDisplay);
    return row;
  }

  function selectRow(key, label, options) {
    const row = document.createElement('div');
    row.className = 'param-row';

    const lbl = document.createElement('span');
    lbl.className = 'param-label';
    lbl.textContent = label;

    const sel = document.createElement('select');
    options.forEach(opt => {
      const o = document.createElement('option');
      o.value = opt;
      o.textContent = opt;
      if (opt === p[key]) o.selected = true;
      sel.appendChild(o);
    });

    sel.addEventListener('change', () => {
      p[key] = sel.value;
      rebuildFilter();
    });

    row.append(lbl, sel);
    return row;
  }

  switch (entry.type) {
    case 'feGaussianBlur':
      rows.push(sliderRow('stdDeviation', 'stdDeviation', 0, 20, 0.5));
      break;

    case 'feDropShadow':
      rows.push(sliderRow('dx', 'dx', -30, 30, 1));
      rows.push(sliderRow('dy', 'dy', -30, 30, 1));
      rows.push(sliderRow('stdDeviation', 'stdDeviation', 0, 15, 0.5));
      rows.push(sliderRow('floodOpacity', 'flood-opacity', 0, 1, 0.05, v => v.toFixed(2)));
      break;

    case 'feColorMatrix':
      if (entry.subtype === 'saturate') {
        rows.push(sliderRow('values', 'values', 0, 5, 0.05, v => v.toFixed(2)));
      } else if (entry.subtype === 'hueRotate') {
        rows.push(sliderRow('values', 'values (deg)', 0, 360, 1, v => `${v}\u00B0`));
      } else if (entry.subtype === 'luminanceToAlpha') {
        // No params for luminanceToAlpha
        const note = document.createElement('span');
        note.style.cssText = 'font-size:0.75rem;color:var(--text-muted)';
        note.textContent = 'Converts luminance to alpha — no parameters.';
        rows.push(note);
      }
      break;

    case 'feTurbulence':
      rows.push(sliderRow('baseFrequency', 'baseFrequency', 0.001, 0.5, 0.001, v => v.toFixed(3)));
      rows.push(sliderRow('numOctaves', 'numOctaves', 1, 8, 1));
      rows.push(sliderRow('seed', 'seed', 0, 100, 1));
      break;

    case 'feDisplacementMap':
      rows.push(sliderRow('scale', 'scale', 0, 150, 1));
      rows.push(selectRow('xChannelSelector', 'xChannel', ['R', 'G', 'B', 'A']));
      rows.push(selectRow('yChannelSelector', 'yChannel', ['R', 'G', 'B', 'A']));
      break;

    case 'feMorphology':
      rows.push(sliderRow('radius', 'radius', 0, 15, 0.5));
      break;

    case 'feComposite':
      rows.push(selectRow('operator', 'operator', ['over', 'in', 'out', 'atop', 'xor', 'arithmetic']));
      if (p.operator === 'arithmetic') {
        rows.push(sliderRow('k1', 'k1', -2, 2, 0.05, v => v.toFixed(2)));
        rows.push(sliderRow('k2', 'k2', -2, 2, 0.05, v => v.toFixed(2)));
        rows.push(sliderRow('k3', 'k3', -2, 2, 0.05, v => v.toFixed(2)));
        rows.push(sliderRow('k4', 'k4', -2, 2, 0.05, v => v.toFixed(2)));
      }
      break;
  }

  return rows;
}

// ── Pipeline mutations ────────────────────────────────────────────────────────

function addEntry(type, subtype) {
  const entry = {
    id: nextId++,
    type,
    subtype: subtype || null,
    params: defaultParams(type, subtype),
  };
  pipeline.push(entry);
  renderPipeline();
  rebuildFilter();
}

function removeEntry(id) {
  pipeline = pipeline.filter(e => e.id !== id);
  renderPipeline();
  rebuildFilter();
}

function moveEntry(id, direction) {
  const idx = pipeline.findIndex(e => e.id === id);
  if (idx < 0) return;
  const newIdx = idx + direction;
  if (newIdx < 0 || newIdx >= pipeline.length) return;

  const temp = pipeline[idx];
  pipeline[idx] = pipeline[newIdx];
  pipeline[newIdx] = temp;

  renderPipeline();
  rebuildFilter();
}

function clearPipeline() {
  pipeline = [];
  renderPipeline();
  rebuildFilter();
}

// ── Load a preset configuration ───────────────────────────────────────────────

function loadPreset(name) {
  clearPipeline();
  nextId = 1;

  if (name === 'neon') {
    // Neon glow: blur -> colour saturate -> drop shadow with glow colour
    pipeline = [
      { id: nextId++, type: 'feColorMatrix', subtype: 'saturate', params: { values: 4 } },
      { id: nextId++, type: 'feGaussianBlur', subtype: null, params: { stdDeviation: 4 } },
      { id: nextId++, type: 'feComposite', subtype: null, params: { operator: 'over', k1: 0, k2: 1, k3: 1, k4: 0 } },
      { id: nextId++, type: 'feDropShadow', subtype: null, params: { dx: 0, dy: 0, stdDeviation: 8, floodOpacity: 0.9 } },
    ];
  } else if (name === 'sketch') {
    // Sketch: morphology erode -> grayscale -> hue shift
    pipeline = [
      { id: nextId++, type: 'feColorMatrix', subtype: 'luminanceToAlpha', params: {} },
      { id: nextId++, type: 'feMorphology', subtype: 'erode', params: { radius: 1 } },
      { id: nextId++, type: 'feColorMatrix', subtype: 'hueRotate', params: { values: 0 } },
      { id: nextId++, type: 'feGaussianBlur', subtype: null, params: { stdDeviation: 0.5 } },
    ];
  } else if (name === 'watercolor') {
    // Watercolor: turbulence -> displacement -> blur -> saturate
    pipeline = [
      { id: nextId++, type: 'feTurbulence', subtype: null, params: { baseFrequency: 0.035, numOctaves: 4, seed: 7 } },
      { id: nextId++, type: 'feDisplacementMap', subtype: null, params: { scale: 18, xChannelSelector: 'R', yChannelSelector: 'G' } },
      { id: nextId++, type: 'feGaussianBlur', subtype: null, params: { stdDeviation: 1.5 } },
      { id: nextId++, type: 'feColorMatrix', subtype: 'saturate', params: { values: 1.8 } },
    ];
  }

  renderPipeline();
  rebuildFilter();
}

// ── Wire up chip clicks ───────────────────────────────────────────────────────

document.getElementById('chip-grid').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  const type = chip.dataset.type;
  const subtype = chip.dataset.subtype || null;
  addEntry(type, subtype);
});

// ── Wire up preset buttons ────────────────────────────────────────────────────

document.getElementById('preset-neon').addEventListener('click', () => loadPreset('neon'));
document.getElementById('preset-sketch').addEventListener('click', () => loadPreset('sketch'));
document.getElementById('preset-watercolor').addEventListener('click', () => loadPreset('watercolor'));
document.getElementById('clear-btn').addEventListener('click', clearPipeline);

// ── Copy button ───────────────────────────────────────────────────────────────

document.getElementById('copy-btn').addEventListener('click', () => {
  const raw = buildCodeString();
  if (!raw) return;

  navigator.clipboard.writeText(raw).then(() => {
    const fb = document.getElementById('copy-feedback');
    fb.classList.add('show');
    setTimeout(() => fb.classList.remove('show'), 1800);
  }).catch(() => {
    // Fallback: select the text content visually
    const el = document.getElementById('filter-code');
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  });
});

// ── Kick off with an empty pipeline ──────────────────────────────────────────

renderPipeline();
rebuildFilter();
