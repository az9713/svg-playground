import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// ---------------------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------------------
const svgTextEl      = document.getElementById('svg-text');
const rasterImg      = document.getElementById('raster-img');
const fontSizeSlider = document.getElementById('font-size-slider');
const fontSizeVal    = document.getElementById('font-size-val');
const fontFamilySelect = document.getElementById('font-family-select');
const fillColorInput = document.getElementById('fill-color');
const textInputCtrl  = document.getElementById('text-input-ctrl');

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const state = {
  text: 'Try selecting this text!',
  fontSize: 32,
  fontFamily: 'sans-serif',
  fill: '#00d4ff',
};

// ---------------------------------------------------------------------------
// Raster rendering
// Draws the same text onto a hidden <canvas> and exports as a PNG data URL,
// so the raster panel shows an image of text rather than live text.
// ---------------------------------------------------------------------------
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

function renderRaster() {
  const scale = 2; // retina-ish so degradation is less immediately obvious at 1x
  const canvasW = 500;
  const canvasH = 200;
  canvas.width  = canvasW * scale;
  canvas.height = canvasH * scale;
  ctx.scale(scale, scale);

  // Dark background matching the panel
  ctx.fillStyle = '#0d0d1a';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Mimic the SVG text appearance
  ctx.fillStyle = state.fill;
  ctx.font = `${state.fontSize}px ${state.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.text, canvasW / 2, canvasH / 2);

  // Small caption
  ctx.fillStyle = '#555577';
  ctx.font = `11px sans-serif`;
  ctx.fillText('Rasterized — not selectable or searchable', canvasW / 2, canvasH / 2 + 55);

  rasterImg.src = canvas.toDataURL('image/png');
  rasterImg.style.width  = `${canvasW}px`;
  rasterImg.style.height = `${canvasH}px`;

  // Reset transform for next call
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------------------------------------------------------------------------
// SVG update
// ---------------------------------------------------------------------------
function updateSVG() {
  svgTextEl.setAttribute('font-size', state.fontSize);
  svgTextEl.setAttribute('font-family', state.fontFamily);
  svgTextEl.setAttribute('fill', state.fill);
  svgTextEl.textContent = state.text;
}

// ---------------------------------------------------------------------------
// Render both sides
// ---------------------------------------------------------------------------
function render() {
  updateSVG();
  renderRaster();
  notifyShell();
}

// ---------------------------------------------------------------------------
// Shell notification
// ---------------------------------------------------------------------------
function notifyShell() {
  const svg = document.getElementById('main-svg');
  if (!svg) return;
  sendToShell(MSG.SOURCE_RESPONSE, {
    source: new XMLSerializer().serializeToString(svg),
  });
}

// ---------------------------------------------------------------------------
// Event listeners
// ---------------------------------------------------------------------------
fontSizeSlider.addEventListener('input', () => {
  state.fontSize = parseInt(fontSizeSlider.value, 10);
  fontSizeVal.textContent = state.fontSize;
  render();
});

fontFamilySelect.addEventListener('change', () => {
  state.fontFamily = fontFamilySelect.value;
  render();
});

fillColorInput.addEventListener('input', () => {
  state.fill = fillColorInput.value;
  render();
});

textInputCtrl.addEventListener('input', () => {
  // Cap length to keep display tidy
  state.text = textInputCtrl.value.slice(0, 60) || ' ';
  // Adjust font size automatically for very long strings
  if (state.text.length > 30) {
    const adjusted = Math.max(14, Math.round(state.fontSize * 0.85));
    svgTextEl.setAttribute('font-size', adjusted);
  }
  render();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
initDemo({
  onSkinChange(_skin, _variables) {
    // CSS custom properties are applied automatically by initDemo
  },
});

// Initial render
render();
