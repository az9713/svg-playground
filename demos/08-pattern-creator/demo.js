import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// ── State ────────────────────────────────────────────────────────────────────

const state = {
  preset: 'dots',
  tileW: 40,
  tileH: 40,
  gap: 0,
  scale: 1,
  rotation: 0,
  color1: '#00d4ff',
  color2: '#1a1a2e',
  strokeW: 2,
  useUserSpace: true,   // true = userSpaceOnUse, false = objectBoundingBox
};

// ── Preset definitions ───────────────────────────────────────────────────────

/**
 * Each preset returns SVG child element strings that go inside <pattern>.
 * Receives { w, h, gap, c1, c2, sw } — all resolved/scaled values.
 *
 * Convention: the background fill rect is always included here so callers
 * don't have to think about it.
 */
const PRESETS = {

  dots({ w, h, gap, c1, c2, sw }) {
    const rx = (w - gap * 2) / 2;
    const ry = (h - gap * 2) / 2;
    const r = Math.min(rx, ry) * 0.55;
    const cx = w / 2;
    const cy = h / 2;
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c1}"/>`,
    ];
  },

  stripes({ w, h, gap, c1, c2, sw }) {
    const stripeW = Math.max(1, w / 2 - gap);
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      `<rect x="0" y="0" width="${stripeW}" height="${h}" fill="${c1}"/>`,
    ];
  },

  checkerboard({ w, h, gap, c1, c2, sw }) {
    const hw = w / 2;
    const hh = h / 2;
    const g = gap;
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      `<rect x="${g}" y="${g}" width="${hw - g * 2}" height="${hh - g * 2}" fill="${c1}"/>`,
      `<rect x="${hw + g}" y="${g}" width="${hw - g * 2}" height="${hh - g * 2}" fill="${c2}" stroke="${c1}" stroke-width="${g > 0 ? 0 : 0}"/>`,
      `<rect x="${g}" y="${hh + g}" width="${hw - g * 2}" height="${hh - g * 2}" fill="${c2}" stroke="${c1}" stroke-width="0"/>`,
      `<rect x="${hw + g}" y="${hh + g}" width="${hw - g * 2}" height="${hh - g * 2}" fill="${c1}"/>`,
    ];
  },

  zigzag({ w, h, gap, c1, c2, sw }) {
    const hh = h / 2;
    const hw = w / 2;
    // Draw two zigzag rows to cover the tile with no gaps
    const d1 = `M0,${hh} L${hw},${gap} L${w},${hh}`;
    const d2 = `M0,${h} L${hw},${hh + gap} L${w},${h}`;
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      `<path d="${d1}" fill="none" stroke="${c1}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`,
      `<path d="${d2}" fill="none" stroke="${c1}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`,
    ];
  },

  hexagons({ w, h, gap, c1, c2, sw }) {
    // Flat-top hexagon that fits inside the tile
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2 - gap - sw / 2;
    const pts = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 180) * (60 * i);
      return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`;
    }).join(' ');
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      `<polygon points="${pts}" fill="${c1}" stroke="${c2}" stroke-width="${sw}"/>`,
    ];
  },

  crosshatch({ w, h, gap, c1, c2, sw }) {
    const spacing = Math.max(4, (Math.min(w, h) - gap * 2) / 3);
    const lines = [];
    for (let x = gap; x <= w - gap; x += spacing) {
      lines.push(`<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${h}" stroke="${c1}" stroke-width="${sw}"/>`);
    }
    for (let y = gap; y <= h - gap; y += spacing) {
      lines.push(`<line x1="0" y1="${y.toFixed(1)}" x2="${w}" y2="${y.toFixed(1)}" stroke="${c1}" stroke-width="${sw}"/>`);
    }
    return [
      `<rect width="${w}" height="${h}" fill="${c2}"/>`,
      ...lines,
    ];
  },
};

// Default preset parameters (applied when switching presets)
const PRESET_DEFAULTS = {
  dots:         { tileW: 40, tileH: 40, gap: 4,  strokeW: 2,  color1: '#00d4ff', color2: '#1a1a2e' },
  stripes:      { tileW: 40, tileH: 40, gap: 2,  strokeW: 2,  color1: '#f59e0b', color2: '#1a1a2e' },
  checkerboard: { tileW: 40, tileH: 40, gap: 2,  strokeW: 1,  color1: '#e5e5e5', color2: '#1a1a2e' },
  zigzag:       { tileW: 50, tileH: 30, gap: 4,  strokeW: 3,  color1: '#f43f5e', color2: '#1a1a2e' },
  hexagons:     { tileW: 48, tileH: 48, gap: 3,  strokeW: 2,  color1: '#22c55e', color2: '#0f172a' },
  crosshatch:   { tileW: 40, tileH: 40, gap: 0,  strokeW: 1,  color1: '#a78bfa', color2: '#1a1a2e' },
};

// ── DOM refs ─────────────────────────────────────────────────────────────────

const previewSVG   = document.getElementById('preview-svg');
const tileSVG      = document.getElementById('tile-svg');
const codeOutput   = document.getElementById('svg-code-output');
const copyBtn      = document.getElementById('copy-btn');
const toggleUnits  = document.getElementById('toggle-units');

const ctrlTileW    = document.getElementById('ctrl-tile-w');
const ctrlTileH    = document.getElementById('ctrl-tile-h');
const ctrlGap      = document.getElementById('ctrl-gap');
const ctrlScale    = document.getElementById('ctrl-scale');
const ctrlRotation = document.getElementById('ctrl-rotation');
const ctrlColor1   = document.getElementById('ctrl-color1');
const ctrlColor2   = document.getElementById('ctrl-color2');
const ctrlStrokeW  = document.getElementById('ctrl-stroke-w');

const valTileW     = document.getElementById('val-tile-w');
const valTileH     = document.getElementById('val-tile-h');
const valGap       = document.getElementById('val-gap');
const valScale     = document.getElementById('val-scale');
const valRotation  = document.getElementById('val-rotation');
const valStrokeW   = document.getElementById('val-stroke-w');

// ── Render ───────────────────────────────────────────────────────────────────

function buildPatternContent() {
  const { tileW, tileH, gap, scale, color1, color2, strokeW } = state;
  const scaledW = tileW * scale;
  const scaledH = tileH * scale;
  const scaledGap = gap * scale;
  const scaledSW  = strokeW * scale;

  const builder = PRESETS[state.preset] || PRESETS.dots;
  const lines = builder({
    w: scaledW,
    h: scaledH,
    gap: scaledGap,
    c1: color1,
    c2: color2,
    sw: scaledSW,
  });
  return { lines, scaledW, scaledH };
}

function renderPattern() {
  const { rotation, useUserSpace } = state;
  const { lines, scaledW, scaledH } = buildPatternContent();

  const patternUnitsVal = useUserSpace ? 'userSpaceOnUse' : 'objectBoundingBox';

  // objectBoundingBox needs fractional width/height (0..1)
  const patternW = useUserSpace ? scaledW : scaledW / 600;
  const patternH = useUserSpace ? scaledH : scaledH / 360;

  const transformAttr = `rotate(${rotation})` + (state.scale !== 1 ? '' : '');

  // ── Update preview SVG ──────────────────────────────────
  const defs = previewSVG.querySelector('defs');
  const pattern = previewSVG.querySelector('#main-pattern');

  pattern.setAttribute('patternUnits', patternUnitsVal);
  pattern.setAttribute('width', patternW.toFixed(4));
  pattern.setAttribute('height', patternH.toFixed(4));
  pattern.setAttribute('patternTransform', `rotate(${rotation})`);

  // Clear and repopulate pattern children
  while (pattern.firstChild) pattern.removeChild(pattern.firstChild);
  lines.forEach(line => {
    const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    // Parse the SVG string fragment
    const wrapper = `<svg xmlns="http://www.w3.org/2000/svg">${line}</svg>`;
    const parsed = new DOMParser().parseFromString(wrapper, 'image/svg+xml');
    const child = parsed.documentElement.firstChild;
    if (child) pattern.appendChild(document.importNode(child, true));
  });

  // ── Update tile SVG (single tile, enlarged) ─────────────
  tileSVG.setAttribute('viewBox', `0 0 ${scaledW.toFixed(2)} ${scaledH.toFixed(2)}`);
  while (tileSVG.firstChild) tileSVG.removeChild(tileSVG.firstChild);
  lines.forEach(line => {
    const wrapper = `<svg xmlns="http://www.w3.org/2000/svg">${line}</svg>`;
    const parsed = new DOMParser().parseFromString(wrapper, 'image/svg+xml');
    const child = parsed.documentElement.firstChild;
    if (child) tileSVG.appendChild(document.importNode(child, true));
  });

  // ── Update code output ──────────────────────────────────
  updateCodeOutput(lines, patternUnitsVal, patternW, patternH, rotation);

  // Notify shell of source change
  sendToShell(MSG.SOURCE_RESPONSE, { source: new XMLSerializer().serializeToString(previewSVG) });
}

function updateCodeOutput(lines, patternUnitsVal, patternW, patternH, rotation) {
  const indent = '    ';
  const innerLines = lines.map(l => `${indent}  ${l}`).join('\n');

  const wStr = Number.isInteger(patternW) ? patternW : patternW.toFixed(4);
  const hStr = Number.isInteger(patternH) ? patternH : patternH.toFixed(4);

  const code =
`<defs>
  <pattern
    id="tile-pattern"
    patternUnits="${patternUnitsVal}"
    width="${wStr}"
    height="${hStr}"
    patternTransform="rotate(${rotation})">
${innerLines}
  </pattern>
</defs>
<rect width="100%" height="100%"
      fill="url(#tile-pattern)"/>`;

  codeOutput.textContent = code;
}

// ── Controls wiring ───────────────────────────────────────────────────────────

function syncDisplayValues() {
  valTileW.textContent    = state.tileW;
  valTileH.textContent    = state.tileH;
  valGap.textContent      = state.gap;
  valScale.textContent    = state.scale.toFixed(2);
  valRotation.textContent = `${state.rotation}°`;
  valStrokeW.textContent  = state.strokeW;
}

function syncInputsToState() {
  ctrlTileW.value    = state.tileW;
  ctrlTileH.value    = state.tileH;
  ctrlGap.value      = state.gap;
  ctrlScale.value    = state.scale;
  ctrlRotation.value = state.rotation;
  ctrlColor1.value   = state.color1;
  ctrlColor2.value   = state.color2;
  ctrlStrokeW.value  = state.strokeW;
}

function onStateChange() {
  syncDisplayValues();
  renderPattern();
}

// Range sliders
ctrlTileW.addEventListener('input', () => {
  state.tileW = Number(ctrlTileW.value);
  onStateChange();
});

ctrlTileH.addEventListener('input', () => {
  state.tileH = Number(ctrlTileH.value);
  onStateChange();
});

ctrlGap.addEventListener('input', () => {
  state.gap = Number(ctrlGap.value);
  onStateChange();
});

ctrlScale.addEventListener('input', () => {
  state.scale = Number(ctrlScale.value);
  onStateChange();
});

ctrlRotation.addEventListener('input', () => {
  state.rotation = Number(ctrlRotation.value);
  onStateChange();
});

ctrlStrokeW.addEventListener('input', () => {
  state.strokeW = Number(ctrlStrokeW.value);
  onStateChange();
});

// Color pickers
ctrlColor1.addEventListener('input', () => {
  state.color1 = ctrlColor1.value;
  onStateChange();
});

ctrlColor2.addEventListener('input', () => {
  state.color2 = ctrlColor2.value;
  onStateChange();
});

// patternUnits toggle
toggleUnits.addEventListener('click', () => {
  state.useUserSpace = !state.useUserSpace;
  toggleUnits.textContent = state.useUserSpace ? 'userSpaceOnUse' : 'objectBoundingBox';
  toggleUnits.classList.toggle('on', state.useUserSpace);
  onStateChange();
});

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const preset = btn.dataset.preset;
    if (!PRESETS[preset]) return;

    // Deactivate all, activate clicked
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Apply preset defaults
    const defaults = PRESET_DEFAULTS[preset] || {};
    Object.assign(state, { preset }, defaults);

    syncInputsToState();
    onStateChange();
  });
});

// Copy button
copyBtn.addEventListener('click', () => {
  const text = codeOutput.textContent;
  navigator.clipboard.writeText(text).then(() => {
    copyBtn.textContent = 'Copied!';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 1500);
  }).catch(() => {
    // Fallback for browsers without clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    copyBtn.textContent = 'Copied!';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 1500);
  });
});

// ── Shell integration ────────────────────────────────────────────────────────

initDemo({
  onSkinChange(skin, variables) {
    // Skin CSS variables are applied automatically by initDemo
  },
  onCodeUpdate(code) {
    // Not used in this demo — pattern is generated procedurally
  },
});

// ── Boot ─────────────────────────────────────────────────────────────────────

syncInputsToState();
syncDisplayValues();
renderPattern();
