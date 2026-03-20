/**
 * Turbulence Lab — demo.js
 *
 * Live feTurbulence explorer. Sliders control baseFrequency, numOctaves, seed
 * and type. Presets assemble feTurbulence + feColorMatrix (and optionally
 * feComponentTransfer) to produce recognisable procedural textures.
 */

import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── State ──────────────────────────────────────────────────────────────────────

const state = {
  type:        'fractalNoise',
  bfX:         0.015,
  bfY:         0.015,
  octaves:     6,
  seed:        1,
  stitch:      false,
  cmAlpha:     2.0,
  cmBias:      -0.5,
  activePreset: 'clouds',
};

// ── Preset definitions ─────────────────────────────────────────────────────────
// Each preset specifies the full filter chain parameters.
// colorMatrix values: [r g b a offset] x4 rows (rgba + alpha row)

const PRESETS = {
  clouds: {
    label: 'Clouds',
    type: 'fractalNoise',
    bfX: 0.015, bfY: 0.015,
    octaves: 6, seed: 1, stitch: false,
    cmAlpha: 2.0, cmBias: -0.5,
    // Soft blue-white sky
    colorValues: `0 0 0 0 0.4
                  0 0 0 0 0.6
                  0 0 0 0 1
                  0 0 0 2 -0.5`,
    extra: null,
  },

  marble: {
    label: 'Marble',
    type: 'fractalNoise',
    bfX: 0.03, bfY: 0.006,
    octaves: 5, seed: 12, stitch: false,
    cmAlpha: 3.0, cmBias: -1.2,
    // White-grey marble with dark veins
    colorValues: `0 0 0 0 0.9
                  0 0 0 0 0.9
                  0 0 0 0 0.95
                  0 0 0 4 -1.5`,
    extra: {
      // feComponentTransfer to sharpen veins
      type: 'feComponentTransfer',
      transfers: [
        { channel: 'R', tableValues: '0 0.85 0.95 1' },
        { channel: 'G', tableValues: '0 0.85 0.95 1' },
        { channel: 'B', tableValues: '0 0.9 1 1' },
      ],
    },
  },

  fire: {
    label: 'Fire',
    type: 'turbulence',
    bfX: 0.025, bfY: 0.06,
    octaves: 4, seed: 7, stitch: false,
    cmAlpha: 3.0, cmBias: -0.8,
    // Red-orange-yellow fire palette
    colorValues: `3 0 0 0 0
                  1 0 0 0 0
                  0 0 0 0 0
                  0 0 0 5 -1.5`,
    extra: {
      type: 'feComponentTransfer',
      transfers: [
        { channel: 'R', tableValues: '0 0.6 1 1' },
        { channel: 'G', tableValues: '0 0 0.4 0.8' },
        { channel: 'B', tableValues: '0 0 0 0.1' },
      ],
    },
  },

  water: {
    label: 'Water',
    type: 'fractalNoise',
    bfX: 0.012, bfY: 0.04,
    octaves: 5, seed: 3, stitch: true,
    cmAlpha: 2.5, cmBias: -0.6,
    // Deep blue-teal water
    colorValues: `0 0 0 0 0
                  0 0 0 0 0.35
                  0 0 0 0 0.7
                  0 0 0 3.5 -1`,
    extra: null,
  },

  wood: {
    label: 'Wood Grain',
    type: 'fractalNoise',
    bfX: 0.1, bfY: 0.005,
    octaves: 3, seed: 22, stitch: false,
    cmAlpha: 4.0, cmBias: -1.5,
    // Warm brown wood tones
    colorValues: `0 0 0 0 0.55
                  0 0 0 0 0.35
                  0 0 0 0 0.1
                  0 0 0 5 -2`,
    extra: {
      type: 'feComponentTransfer',
      transfers: [
        { channel: 'R', tableValues: '0.25 0.5 0.75 0.9' },
        { channel: 'G', tableValues: '0.1 0.3 0.5 0.6' },
        { channel: 'B', tableValues: '0 0.1 0.15 0.2' },
      ],
    },
  },

  smoke: {
    label: 'Smoke',
    type: 'fractalNoise',
    bfX: 0.008, bfY: 0.02,
    octaves: 7, seed: 55, stitch: false,
    cmAlpha: 1.8, cmBias: -0.3,
    // Grey-blue smoke
    colorValues: `0 0 0 0 0.5
                  0 0 0 0 0.55
                  0 0 0 0 0.65
                  0 0 0 2 -0.5`,
    extra: null,
  },
};

// ── DOM refs ───────────────────────────────────────────────────────────────────

const previewSvg  = document.getElementById('preview-svg');
const filterCode  = document.getElementById('filter-code');
const presetTag   = document.getElementById('preset-tag');

// Inline filter elements already in the HTML
const feTurb    = document.getElementById('fe-turb');
const feColor   = document.getElementById('fe-color');

// Controls
const bfXInput      = document.getElementById('bf-x');
const bfYInput      = document.getElementById('bf-y');
const octavesInput  = document.getElementById('octaves');
const seedInput     = document.getElementById('seed');
const stitchInput   = document.getElementById('stitch-tiles');
const cmAlphaInput  = document.getElementById('cm-alpha');
const cmBiasInput   = document.getElementById('cm-bias');

// ── Apply state to SVG filter ──────────────────────────────────────────────────

function applyFilter() {
  const { type, bfX, bfY, octaves, seed, stitch, cmAlpha, cmBias, activePreset } = state;

  const bf = bfX === bfY ? String(bfX) : `${bfX} ${bfY}`;
  feTurb.setAttribute('type', type);
  feTurb.setAttribute('baseFrequency', bf);
  feTurb.setAttribute('numOctaves', String(octaves));
  feTurb.setAttribute('seed', String(seed));
  feTurb.setAttribute('stitchTiles', stitch ? 'stitch' : 'noStitch');

  // Use preset colour matrix if this is a preset, otherwise compute from sliders
  const preset = PRESETS[activePreset];
  let colorValues;

  if (preset) {
    colorValues = preset.colorValues;
  } else {
    // Manual mode: build a saturate-like matrix from alpha/bias sliders
    colorValues = `${cmAlpha} 0 0 0 0
                   ${cmAlpha * 0.8} 0 0 0 0
                   ${cmAlpha * 0.6} 0 0 0 0
                   0 0 0 ${cmAlpha} ${cmBias}`;
  }

  feColor.setAttribute('values', colorValues);
  feColor.setAttribute('result', 'coloredNoise');

  // Remove any previously injected extra primitives
  const filter = document.getElementById('turb-filter');
  const toRemove = filter.querySelectorAll('[data-extra]');
  toRemove.forEach(n => n.remove());

  // Inject feComponentTransfer if preset requires it
  if (preset?.extra?.type === 'feComponentTransfer') {
    const ns = 'http://www.w3.org/2000/svg';
    const xfer = document.createElementNS(ns, 'feComponentTransfer');
    xfer.setAttribute('in', 'coloredNoise');
    xfer.setAttribute('data-extra', '1');

    preset.extra.transfers.forEach(({ channel, tableValues }) => {
      const func = document.createElementNS(ns, `feFunc${channel}`);
      func.setAttribute('type', 'table');
      func.setAttribute('tableValues', tableValues);
      xfer.appendChild(func);
    });
    filter.appendChild(xfer);
  }

  updateCode();
}

// ── Code output ────────────────────────────────────────────────────────────────

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function h(tag)  { return `<span class="tok-tag">&lt;${esc(tag)}</span>`; }
function a(name) { return `<span class="tok-attr">${esc(name)}</span>`; }
function v(val)  { return `<span class="tok-val">"${esc(val)}"</span>`; }
function p(s)    { return `<span class="tok-punct">${esc(s)}</span>`; }
function c(s)    { return `<span class="tok-cmt">${s}</span>`; }

function formatAttr(name, val) {
  return `${a(name)}${p('=')}${v(val)}`;
}

function updateCode() {
  const { type, bfX, bfY, octaves, seed, stitch, activePreset } = state;
  const preset = PRESETS[activePreset];

  const bf = bfX === bfY ? String(bfX) : `${bfX} ${bfY}`;
  const stitchVal = stitch ? 'stitch' : 'noStitch';

  const lines = [
    `${h('filter')} ${formatAttr('id', 'turb-filter')}${p('>')}\n`,
    `  ${c('&lt;!-- Step 1: Generate noise field --&gt;')}`,
    `  ${h('feTurbulence')}`,
    `    ${formatAttr('type', type)}`,
    `    ${formatAttr('baseFrequency', bf)}`,
    `    ${formatAttr('numOctaves', String(octaves))}`,
    `    ${formatAttr('seed', String(seed))}`,
    `    ${formatAttr('stitchTiles', stitchVal)}`,
    `    ${formatAttr('result', 'noise')}${p('/>')}`,
    ``,
    `  ${c('&lt;!-- Step 2: Map noise values to colour --&gt;')}`,
    `  ${h('feColorMatrix')} ${formatAttr('type', 'matrix')}`,
    `    ${formatAttr('in', 'noise')}`,
    `    ${formatAttr('values', preset ? '[see preset matrix]' : 'a 0 0 0 0 ...')}`,
    `    ${formatAttr('result', 'coloredNoise')}${p('/>')}`,
  ];

  if (preset?.extra?.type === 'feComponentTransfer') {
    lines.push(``);
    lines.push(`  ${c('&lt;!-- Step 3: Remap channels for texture detail --&gt;')}`);
    lines.push(`  ${h('feComponentTransfer')} ${formatAttr('in', 'coloredNoise')}${p('>')}`);
    preset.extra.transfers.forEach(({ channel, tableValues }) => {
      lines.push(`    ${h('feFunc' + channel)} ${formatAttr('type', 'table')} ${formatAttr('tableValues', tableValues)}${p('/>')}`);
    });
    lines.push(`  ${h('/feComponentTransfer')}${p('>')}`);
  }

  lines.push(``);
  lines.push(`${h('/filter')}${p('>')}`);

  filterCode.innerHTML = lines.join('\n');
}

// ── Sync sliders to state ──────────────────────────────────────────────────────

function syncSliderDisplay() {
  document.getElementById('bf-x-val').textContent      = state.bfX.toFixed(3);
  document.getElementById('bf-y-val').textContent      = state.bfY.toFixed(3);
  document.getElementById('octaves-val').textContent   = state.octaves;
  document.getElementById('seed-val').textContent      = state.seed;
  document.getElementById('cm-alpha-val').textContent  = state.cmAlpha.toFixed(1);
  document.getElementById('cm-bias-val').textContent   = state.cmBias.toFixed(2);

  bfXInput.value     = state.bfX;
  bfYInput.value     = state.bfY;
  octavesInput.value = state.octaves;
  seedInput.value    = state.seed;
  stitchInput.checked = state.stitch;
  cmAlphaInput.value = state.cmAlpha;
  cmBiasInput.value  = state.cmBias;
}

function syncTypeToggle() {
  document.querySelectorAll('.toggle-btn[data-type]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === state.type);
  });
}

// ── Apply preset ───────────────────────────────────────────────────────────────

function applyPreset(name) {
  const preset = PRESETS[name];
  if (!preset) return;

  state.activePreset = name;
  state.type     = preset.type;
  state.bfX      = preset.bfX;
  state.bfY      = preset.bfY;
  state.octaves  = preset.octaves;
  state.seed     = preset.seed;
  state.stitch   = preset.stitch;
  state.cmAlpha  = preset.cmAlpha;
  state.cmBias   = preset.cmBias;

  presetTag.textContent = preset.label;

  syncSliderDisplay();
  syncTypeToggle();

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.preset === name);
  });

  applyFilter();
}

// ── Control wiring ─────────────────────────────────────────────────────────────

function wire(inputEl, stateKey, parseAs, valId, precision = 0) {
  inputEl.addEventListener('input', () => {
    const raw = inputEl.value;
    state[stateKey] = parseAs === 'float' ? parseFloat(raw) : parseInt(raw, 10);
    state.activePreset = ''; // manual edit clears preset highlight
    presetTag.textContent = 'Custom';
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));

    if (valId) {
      const valEl = document.getElementById(valId);
      valEl.textContent = parseAs === 'float'
        ? state[stateKey].toFixed(precision)
        : raw;
    }
    applyFilter();
  });
}

wire(bfXInput,     'bfX',     'float', 'bf-x-val',     3);
wire(bfYInput,     'bfY',     'float', 'bf-y-val',     3);
wire(octavesInput, 'octaves', 'int',   'octaves-val');
wire(seedInput,    'seed',    'int',   'seed-val');
wire(cmAlphaInput, 'cmAlpha', 'float', 'cm-alpha-val', 1);
wire(cmBiasInput,  'cmBias',  'float', 'cm-bias-val',  2);

stitchInput.addEventListener('change', () => {
  state.stitch = stitchInput.checked;
  state.activePreset = '';
  presetTag.textContent = 'Custom';
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  applyFilter();
});

// Type toggle
document.querySelectorAll('.toggle-btn[data-type]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.type = btn.dataset.type;
    state.activePreset = '';
    presetTag.textContent = 'Custom';
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    syncTypeToggle();
    applyFilter();
  });
});

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    applyPreset(btn.dataset.preset);
  });
});

// ── Initial state ──────────────────────────────────────────────────────────────

applyPreset('clouds');
