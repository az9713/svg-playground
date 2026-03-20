/**
 * ViewBox Explorer — demo.js
 *
 * Interactive visualizer for SVG's viewBox and preserveAspectRatio attributes.
 * Shows in real time how these attributes map a world coordinate system into
 * a viewport, and what "meet" vs "slice" does with aspect ratio mismatches.
 */

import { initDemo } from '../../shared/demo-contract.js';

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  vbX: 0,
  vbY: 0,
  vbW: 500,
  vbH: 350,
  align: 'xMidYMid',
  mos: 'meet',       // meet or slice
  svgW: 500,
  svgH: 350,
};

// ── DOM refs ──────────────────────────────────────────────────────────────────

const mainSvg        = document.getElementById('main-svg');
const minimapSvg     = document.getElementById('minimap-svg');
const viewboxRect    = document.getElementById('viewbox-rect');
const minimapVbRect  = document.getElementById('minimap-viewbox-rect');
const vbTlLabel      = document.getElementById('vb-tl');
const vbBrLabel      = document.getElementById('vb-br');
const liveCode       = document.getElementById('live-code');
const expSize        = document.getElementById('exp-size');
const expVb          = document.getElementById('exp-vb');
const expScale       = document.getElementById('exp-scale');
const expPar         = document.getElementById('exp-par');

// Sliders & selects
const sliders = {
  vbX:  { el: document.getElementById('vb-x'),   val: document.getElementById('vb-x-val') },
  vbY:  { el: document.getElementById('vb-y'),   val: document.getElementById('vb-y-val') },
  vbW:  { el: document.getElementById('vb-w'),   val: document.getElementById('vb-w-val') },
  vbH:  { el: document.getElementById('vb-h'),   val: document.getElementById('vb-h-val') },
  svgW: { el: document.getElementById('svg-w'),  val: document.getElementById('svg-w-val') },
  svgH: { el: document.getElementById('svg-h'),  val: document.getElementById('svg-h-val') },
};

const selectAlign = document.getElementById('par-align');
const selectMos   = document.getElementById('par-mos');

// ── Presets ───────────────────────────────────────────────────────────────────

const PRESETS = {
  default: {
    vbX: 0, vbY: 0, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'meet',
    svgW: 500, svgH: 350,
  },
  'zoom-in': {
    // Smaller viewBox = fewer world units visible = zoomed in effect
    vbX: 130, vbY: 80, vbW: 220, vbH: 180,
    align: 'xMidYMid', mos: 'meet',
    svgW: 500, svgH: 350,
  },
  'pan-right': {
    // Shift min-x right to pan the view across the scene
    vbX: 200, vbY: 0, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'meet',
    svgW: 500, svgH: 350,
  },
  letterbox: {
    // Wide viewport, normal viewBox → "meet" adds horizontal bars
    vbX: 0, vbY: 0, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'meet',
    svgW: 650, svgH: 280,
  },
  pillarbox: {
    // Tall viewport, normal viewBox → "meet" adds vertical bars
    vbX: 0, vbY: 0, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'meet',
    svgW: 280, svgH: 450,
  },
  'slice-fill': {
    // slice crops to fill every pixel — content outside viewport is clipped
    vbX: 0, vbY: 0, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'slice',
    svgW: 550, svgH: 260,
  },
  stretch: {
    // none = distort to fill, ignoring aspect ratio
    vbX: 0, vbY: 0, vbW: 500, vbH: 350,
    align: 'none', mos: 'meet',
    svgW: 620, svgH: 220,
  },
  'negative-pan': {
    // Negative min-x/min-y reveals content before the origin
    vbX: -80, vbY: -30, vbW: 500, vbH: 350,
    align: 'xMidYMid', mos: 'meet',
    svgW: 500, svgH: 350,
  },
};

// ── Core update function ──────────────────────────────────────────────────────

function applyState() {
  const { vbX, vbY, vbW, vbH, align, mos, svgW, svgH } = state;

  // 1. Update the main SVG element attributes
  const viewBoxStr = `${vbX} ${vbY} ${vbW} ${vbH}`;
  const parStr = align === 'none' ? 'none' : `${align} ${mos}`;

  mainSvg.setAttribute('viewBox', viewBoxStr);
  mainSvg.setAttribute('preserveAspectRatio', parStr);
  mainSvg.setAttribute('width', svgW);
  mainSvg.setAttribute('height', svgH);

  // 2. Update the dashed viewBox indicator rectangle drawn in world space
  viewboxRect.setAttribute('x', vbX);
  viewboxRect.setAttribute('y', vbY);
  viewboxRect.setAttribute('width', vbW);
  viewboxRect.setAttribute('height', vbH);

  // Position corner labels so they sit just inside the rect corners
  vbTlLabel.setAttribute('x', vbX + 4);
  vbTlLabel.setAttribute('y', vbY + 12);
  vbTlLabel.textContent = `${vbX},${vbY}`;

  vbBrLabel.setAttribute('x', vbX + vbW - 4);
  vbBrLabel.setAttribute('y', vbY + vbH - 4);
  vbBrLabel.textContent = `${vbX + vbW},${vbY + vbH}`;

  // 3. Update minimap viewBox rect
  minimapVbRect.setAttribute('x', vbX);
  minimapVbRect.setAttribute('y', vbY);
  minimapVbRect.setAttribute('width', vbW);
  minimapVbRect.setAttribute('height', vbH);

  // 4. Update live code output with syntax highlighting
  liveCode.innerHTML = buildCodeHTML(svgW, svgH, viewBoxStr, parStr);

  // 5. Update explanation text
  updateExplanation();
}

// ── Syntax-highlighted code builder ──────────────────────────────────────────

function buildCodeHTML(w, h, viewBoxStr, parStr) {
  const t = (cls, text) => `<span class="tok-${cls}">${escape(text)}</span>`;
  const attr = (name, value) =>
    `\n  ${t('attr', name)}${t('punc', '=')}${t('punc', '"')}${t('val', value)}${t('punc', '"')}`;

  return (
    t('punc', '<') +
    t('tag', 'svg') +
    attr('width',               String(w)) +
    attr('height',              String(h)) +
    attr('viewBox',             viewBoxStr) +
    attr('preserveAspectRatio', parStr) +
    '\n' +
    t('punc', '>')
  );
}

function escape(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Explanation text generator ────────────────────────────────────────────────

function updateExplanation() {
  const { vbX, vbY, vbW, vbH, align, mos, svgW, svgH } = state;

  // Aspect ratios
  const vpAR  = (svgW / svgH).toFixed(2);
  const vbAR  = (vbW  / vbH).toFixed(2);
  const match = Math.abs(vpAR - vbAR) < 0.01;

  // Scale factors for meet and slice
  const scaleX  = svgW / vbW;
  const scaleY  = svgH / vbH;
  const scaleMeet  = Math.min(scaleX, scaleY);
  const scaleSlice = Math.max(scaleX, scaleY);

  expSize.textContent = `${svgW} \u00d7 ${svgH}px`;
  expVb.textContent   = `${vbW} \u00d7 ${vbH} world units`;

  if (align === 'none') {
    expScale.textContent = `scaleX=${scaleX.toFixed(2)}, scaleY=${scaleY.toFixed(2)} (distorted)`;
  } else if (mos === 'meet') {
    expScale.textContent = `uniform scale ${scaleMeet.toFixed(3)}`;
  } else {
    expScale.textContent = `uniform scale ${scaleSlice.toFixed(3)} (slice)`;
  }

  // Explain origin/pan offset
  const panNote = (vbX !== 0 || vbY !== 0)
    ? ` The view origin is offset to (${vbX}, ${vbY}), panning the camera.`
    : '';

  if (align === 'none') {
    expPar.innerHTML = `<strong>preserveAspectRatio="none"</strong> — the scene is stretched independently on each axis to fill the viewport exactly. Useful for certain effects but causes distortion.${panNote}`;
    return;
  }

  const mosDesc = mos === 'meet'
    ? 'meet — the scene scales uniformly to fit <em>inside</em> the viewport. If aspect ratios differ, gaps appear (letterbox / pillarbox).'
    : 'slice — the scene scales uniformly to <em>fill</em> the viewport. Content that extends outside is clipped.';

  const alignDesc = buildAlignDesc(align);

  expPar.innerHTML =
    `<strong>${align} ${mos}</strong> &mdash; ${mosDesc} ` +
    `${alignDesc}${panNote}`;
}

function buildAlignDesc(align) {
  const xPart = align.slice(0, 4); // xMin | xMid | xMax
  const yPart = align.slice(4);    // YMin | YMid | YMax

  const xLabels = { xMin: 'left', xMid: 'center', xMax: 'right' };
  const yLabels = { YMin: 'top',  YMid: 'middle', YMax: 'bottom' };

  const x = xLabels[xPart] || xPart;
  const y = yLabels[yPart] || yPart;

  return `The scene is anchored to the <strong>${x} ${y}</strong> of the viewport.`;
}

// ── Slider & select wiring ────────────────────────────────────────────────────

function wireSlider(key, stateKey) {
  const { el, val } = sliders[key];

  el.addEventListener('input', () => {
    const n = Number(el.value);
    state[stateKey] = n;
    val.textContent = n;
    applyState();
  });
}

wireSlider('vbX',  'vbX');
wireSlider('vbY',  'vbY');
wireSlider('vbW',  'vbW');
wireSlider('vbH',  'vbH');
wireSlider('svgW', 'svgW');
wireSlider('svgH', 'svgH');

selectAlign.addEventListener('change', () => {
  state.align = selectAlign.value;
  // When "none" is chosen, the meet/slice dropdown has no effect — dim it
  selectMos.disabled = state.align === 'none';
  selectMos.style.opacity = state.align === 'none' ? '0.4' : '1';
  applyState();
});

selectMos.addEventListener('change', () => {
  state.mos = selectMos.value;
  applyState();
});

// ── Preset buttons ────────────────────────────────────────────────────────────

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const presetKey = btn.dataset.preset;
    const preset = PRESETS[presetKey];
    if (!preset) return;

    // Apply preset values to state
    Object.assign(state, preset);

    // Sync all UI controls to reflect the new state
    syncUIToState();
    applyState();

    // Brief visual feedback on clicked button
    btn.style.borderColor = 'var(--accent)';
    btn.style.color = 'var(--accent)';
    setTimeout(() => {
      btn.style.borderColor = '';
      btn.style.color = '';
    }, 600);
  });
});

// ── Sync UI controls to current state ────────────────────────────────────────
// Called after loading a preset so sliders/selects visually match state.

function syncUIToState() {
  const { vbX, vbY, vbW, vbH, align, mos, svgW, svgH } = state;

  sliders.vbX.el.value  = vbX;  sliders.vbX.val.textContent  = vbX;
  sliders.vbY.el.value  = vbY;  sliders.vbY.val.textContent  = vbY;
  sliders.vbW.el.value  = vbW;  sliders.vbW.val.textContent  = vbW;
  sliders.vbH.el.value  = vbH;  sliders.vbH.val.textContent  = vbH;
  sliders.svgW.el.value = svgW; sliders.svgW.val.textContent = svgW;
  sliders.svgH.el.value = svgH; sliders.svgH.val.textContent = svgH;

  selectAlign.value = align;
  selectMos.value   = mos;

  selectMos.disabled    = align === 'none';
  selectMos.style.opacity = align === 'none' ? '0.4' : '1';
}

// ── Init ──────────────────────────────────────────────────────────────────────

// Initialize the demo contract (shell integration)
initDemo();

// Run initial render
syncUIToState();
applyState();
