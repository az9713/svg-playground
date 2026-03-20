import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ---------------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------------
const mainSvg          = document.getElementById('main-svg');
const maskedScene      = document.getElementById('masked-scene');
const maskEl           = document.getElementById('scene-mask');
const maskPreviewSvg   = document.getElementById('mask-preview-svg');
const maskPreviewCont  = document.getElementById('mask-preview-container');
const explainBox       = document.getElementById('explain-box');
const attrBox          = document.getElementById('attr-box');

const btnMaskOn        = document.getElementById('btn-mask-on');
const btnMaskOff       = document.getElementById('btn-mask-off');
const btnShowMask      = document.getElementById('btn-show-mask');
const btnTrackMouse    = document.getElementById('btn-track-mouse');

const ctrlX            = document.getElementById('ctrl-x');
const ctrlY            = document.getElementById('ctrl-y');
const ctrlSize         = document.getElementById('ctrl-size');
const ctrlSoft         = document.getElementById('ctrl-soft');

const valX             = document.getElementById('val-x');
const valY             = document.getElementById('val-y');
const valSize          = document.getElementById('val-size');
const valSoft          = document.getElementById('val-soft');

const shapeBtns        = document.querySelectorAll('[data-shape]');

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const SVG_NS = 'http://www.w3.org/2000/svg';

let state = {
  shape: 'vignette',
  x: 240,
  y: 160,
  size: 140,
  soft: 20,
  maskOn: true,
  showMask: false,
  trackMouse: false,
};

// ---------------------------------------------------------------------------
// Mask shape descriptions
// ---------------------------------------------------------------------------
const SHAPES = {
  vignette: {
    label: 'Circle Vignette',
    explain: '<strong>Circle Vignette</strong> — A radial gradient mask: white at center, black at edges. The scene is fully visible in the center and fades to invisible at the perimeter.',
  },
  'h-fade': {
    label: 'Horizontal Fade',
    explain: '<strong>Horizontal Fade</strong> — A linear gradient mask that fades left-to-right. Black on the left (hidden), white on the right (visible), with a soft gradient transition.',
  },
  spotlight: {
    label: 'Spotlight',
    explain: '<strong>Spotlight</strong> — A sharp-edged radial gradient with a blurred filter applied directly to the mask shape. Creates a hard spotlight reveal effect.',
  },
  'text-mask': {
    label: 'Text Mask',
    explain: '<strong>Text Mask</strong> — White text painted into the mask. Only the pixels under the text letters are visible — the text reveals the colorful scene beneath.',
  },
};

// ---------------------------------------------------------------------------
// Build mask content based on current state
// ---------------------------------------------------------------------------
function buildMaskContent() {
  const { shape, x, y, size, soft } = state;
  const svgDefs = mainSvg.querySelector('defs');

  // Remove old mask gradients we may have added
  svgDefs.querySelectorAll('.mask-grad').forEach(el => el.remove());
  // Clear mask
  while (maskEl.firstChild) maskEl.removeChild(maskEl.firstChild);

  if (shape === 'vignette') {
    // Radial gradient: white center → black edge
    const rg = document.createElementNS(SVG_NS, 'radialGradient');
    rg.id = 'mask-rg';
    rg.classList.add('mask-grad');
    rg.setAttribute('cx', `${(x / 480 * 100).toFixed(1)}%`);
    rg.setAttribute('cy', `${(y / 320 * 100).toFixed(1)}%`);
    rg.setAttribute('r', `${(size / 480 * 100).toFixed(1)}%`);
    rg.setAttribute('gradientUnits', 'userSpaceOnUse');
    rg.setAttribute('cx', String(x));
    rg.setAttribute('cy', String(y));
    rg.setAttribute('r', String(size));
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', 'white');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', `${Math.max(0, 100 - soft / 60 * 80).toFixed(0)}%`);
    s2.setAttribute('stop-color', 'white');
    const s3 = document.createElementNS(SVG_NS, 'stop');
    s3.setAttribute('offset', '100%');
    s3.setAttribute('stop-color', 'black');
    rg.appendChild(s1);
    rg.appendChild(s2);
    rg.appendChild(s3);
    svgDefs.appendChild(rg);

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '480');
    bg.setAttribute('height', '320');
    bg.setAttribute('fill', 'black');
    maskEl.appendChild(bg);

    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', String(x));
    circle.setAttribute('cy', String(y));
    circle.setAttribute('r', String(size));
    circle.setAttribute('fill', 'url(#mask-rg)');
    maskEl.appendChild(circle);

    attrBox.textContent = `<mask id="scene-mask" maskUnits="userSpaceOnUse">\n  <rect width="480" height="320" fill="black"/>\n  <circle cx="${x}" cy="${y}" r="${size}"\n    fill="url(#radialGradient-white-black)"/>\n</mask>`;

  } else if (shape === 'h-fade') {
    const lg = document.createElementNS(SVG_NS, 'linearGradient');
    lg.id = 'mask-lg';
    lg.classList.add('mask-grad');
    // Fade starts at x-size, ends at x+size
    const fadeStart = Math.max(0, x - size);
    const fadeEnd   = Math.min(480, x + size);
    lg.setAttribute('x1', String(fadeStart));
    lg.setAttribute('y1', '0');
    lg.setAttribute('x2', String(fadeEnd));
    lg.setAttribute('y2', '0');
    lg.setAttribute('gradientUnits', 'userSpaceOnUse');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', 'black');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    // Softness determines how sharp the transition is
    const midPct = Math.max(5, 50 - soft / 60 * 45);
    s2.setAttribute('offset', `${midPct.toFixed(0)}%`);
    s2.setAttribute('stop-color', '#888');
    const s3 = document.createElementNS(SVG_NS, 'stop');
    s3.setAttribute('offset', '100%');
    s3.setAttribute('stop-color', 'white');
    lg.appendChild(s1);
    lg.appendChild(s2);
    lg.appendChild(s3);
    svgDefs.appendChild(lg);

    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('width', '480');
    rect.setAttribute('height', '320');
    rect.setAttribute('fill', 'url(#mask-lg)');
    maskEl.appendChild(rect);

    attrBox.textContent = `<mask id="scene-mask" maskUnits="userSpaceOnUse">\n  <rect width="480" height="320"\n    fill="url(#linearGradient-h-fade)"/>\n</mask>\n<!-- black=hidden, white=visible -->`;

  } else if (shape === 'spotlight') {
    // A blurred white circle on black background
    const filtId = 'mask-blur-filter';
    let filt = svgDefs.querySelector(`#${filtId}`);
    if (!filt) {
      filt = document.createElementNS(SVG_NS, 'filter');
      filt.id = filtId;
      filt.classList.add('mask-grad');
      const blur = document.createElementNS(SVG_NS, 'feGaussianBlur');
      blur.id = 'mask-blur-primitive';
      blur.setAttribute('in', 'SourceGraphic');
      blur.setAttribute('stdDeviation', String(soft));
      filt.appendChild(blur);
      svgDefs.appendChild(filt);
    } else {
      const blurPrim = filt.querySelector('feGaussianBlur');
      if (blurPrim) blurPrim.setAttribute('stdDeviation', String(soft));
    }

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '480');
    bg.setAttribute('height', '320');
    bg.setAttribute('fill', 'black');
    maskEl.appendChild(bg);

    const spot = document.createElementNS(SVG_NS, 'circle');
    spot.setAttribute('cx', String(x));
    spot.setAttribute('cy', String(y));
    spot.setAttribute('r', String(size));
    spot.setAttribute('fill', 'white');
    spot.setAttribute('filter', `url(#${filtId})`);
    maskEl.appendChild(spot);

    attrBox.textContent = `<mask id="scene-mask" maskUnits="userSpaceOnUse">\n  <rect width="480" height="320" fill="black"/>\n  <circle cx="${x}" cy="${y}" r="${size}"\n    fill="white"\n    filter="url(#blur-soft)"/>\n</mask>`;

  } else if (shape === 'text-mask') {
    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', '480');
    bg.setAttribute('height', '320');
    bg.setAttribute('fill', 'black');
    maskEl.appendChild(bg);

    // White text acts as mask — only text area is visible
    // Apply soft blur to soften text edges
    const filtId2 = 'mask-text-blur';
    let filt2 = svgDefs.querySelector(`#${filtId2}`);
    if (!filt2) {
      filt2 = document.createElementNS(SVG_NS, 'filter');
      filt2.id = filtId2;
      filt2.classList.add('mask-grad');
      const blur2 = document.createElementNS(SVG_NS, 'feGaussianBlur');
      blur2.setAttribute('in', 'SourceGraphic');
      blur2.setAttribute('stdDeviation', String(soft * 0.3));
      filt2.appendChild(blur2);
      svgDefs.appendChild(filt2);
    } else {
      const bp = filt2.querySelector('feGaussianBlur');
      if (bp) bp.setAttribute('stdDeviation', String(soft * 0.3));
    }

    const fontSize = Math.max(24, Math.min(size / 3, 80));
    const textG = document.createElementNS(SVG_NS, 'g');
    textG.setAttribute('filter', `url(#${filtId2})`);

    const line1 = document.createElementNS(SVG_NS, 'text');
    line1.setAttribute('x', String(x));
    line1.setAttribute('y', String(Math.max(60, y - fontSize * 0.3)));
    line1.setAttribute('text-anchor', 'middle');
    line1.setAttribute('dominant-baseline', 'middle');
    line1.setAttribute('font-size', String(fontSize));
    line1.setAttribute('font-weight', '900');
    line1.setAttribute('fill', 'white');
    line1.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
    line1.textContent = 'SVG';

    const line2 = document.createElementNS(SVG_NS, 'text');
    line2.setAttribute('x', String(x));
    line2.setAttribute('y', String(Math.min(280, y + fontSize * 1.2)));
    line2.setAttribute('text-anchor', 'middle');
    line2.setAttribute('dominant-baseline', 'middle');
    line2.setAttribute('font-size', String(fontSize * 0.75));
    line2.setAttribute('font-weight', '700');
    line2.setAttribute('fill', 'white');
    line2.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
    line2.setAttribute('letter-spacing', '0.2em');
    line2.textContent = 'MASKS';

    textG.appendChild(line1);
    textG.appendChild(line2);
    maskEl.appendChild(textG);

    attrBox.textContent = `<mask id="scene-mask" maskUnits="userSpaceOnUse">\n  <rect width="480" height="320" fill="black"/>\n  <!-- White text = visible area -->\n  <text fill="white" font-weight="900">\n    SVG MASKS\n  </text>\n</mask>`;
  }

  // Update mask preview
  updateMaskPreview();
}

// ---------------------------------------------------------------------------
// Mirror mask shapes into the preview SVG (colored for visibility)
// ---------------------------------------------------------------------------
function updateMaskPreview() {
  // Clear preview content (keep background rect)
  while (maskPreviewSvg.lastChild) maskPreviewSvg.removeChild(maskPreviewSvg.lastChild);

  const bg = document.createElementNS(SVG_NS, 'rect');
  bg.setAttribute('width', '480');
  bg.setAttribute('height', '320');
  bg.setAttribute('fill', '#111');
  maskPreviewSvg.appendChild(bg);

  // Clone mask children and render them as actual colors
  const { shape, x, y, size, soft } = state;
  const colors = { white: '#fff', black: '#111', gray: '#888' };

  if (shape === 'vignette') {
    // Draw a fake radial gradient representation
    const steps = 8;
    for (let i = steps; i >= 0; i--) {
      const r = (size / steps) * i;
      const t = i / steps;
      const gray = Math.round(255 * (1 - t));
      const hex = gray.toString(16).padStart(2, '0');
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', String(x));
      c.setAttribute('cy', String(y));
      c.setAttribute('r', String(r));
      c.setAttribute('fill', `#${hex}${hex}${hex}`);
      maskPreviewSvg.appendChild(c);
    }
  } else if (shape === 'h-fade') {
    const steps = 48;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const gray = Math.round(255 * t);
      const hex = gray.toString(16).padStart(2, '0');
      const sliceW = 480 / steps;
      const r2 = document.createElementNS(SVG_NS, 'rect');
      r2.setAttribute('x', String(i * sliceW));
      r2.setAttribute('y', '0');
      r2.setAttribute('width', String(sliceW + 1));
      r2.setAttribute('height', '320');
      r2.setAttribute('fill', `#${hex}${hex}${hex}`);
      maskPreviewSvg.appendChild(r2);
    }
  } else if (shape === 'spotlight') {
    // Dark background with bright blurred circle
    const spotBg = document.createElementNS(SVG_NS, 'rect');
    spotBg.setAttribute('width', '480');
    spotBg.setAttribute('height', '320');
    spotBg.setAttribute('fill', '#111');
    maskPreviewSvg.appendChild(spotBg);
    const spotC = document.createElementNS(SVG_NS, 'circle');
    spotC.setAttribute('cx', String(x));
    spotC.setAttribute('cy', String(y));
    spotC.setAttribute('r', String(size));
    spotC.setAttribute('fill', 'white');
    spotC.setAttribute('opacity', '0.9');
    // Use CSS filter for preview
    spotC.style.filter = `blur(${soft * 0.5}px)`;
    maskPreviewSvg.appendChild(spotC);
  } else if (shape === 'text-mask') {
    const textBg = document.createElementNS(SVG_NS, 'rect');
    textBg.setAttribute('width', '480');
    textBg.setAttribute('height', '320');
    textBg.setAttribute('fill', '#111');
    maskPreviewSvg.appendChild(textBg);
    const fontSize = Math.max(24, Math.min(size / 3, 80));
    const t1 = document.createElementNS(SVG_NS, 'text');
    t1.setAttribute('x', String(x));
    t1.setAttribute('y', String(Math.max(60, y - fontSize * 0.3)));
    t1.setAttribute('text-anchor', 'middle');
    t1.setAttribute('dominant-baseline', 'middle');
    t1.setAttribute('font-size', String(fontSize));
    t1.setAttribute('font-weight', '900');
    t1.setAttribute('fill', 'white');
    t1.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
    t1.textContent = 'SVG';
    const t2 = document.createElementNS(SVG_NS, 'text');
    t2.setAttribute('x', String(x));
    t2.setAttribute('y', String(Math.min(280, y + fontSize * 1.2)));
    t2.setAttribute('text-anchor', 'middle');
    t2.setAttribute('dominant-baseline', 'middle');
    t2.setAttribute('font-size', String(fontSize * 0.75));
    t2.setAttribute('font-weight', '700');
    t2.setAttribute('fill', 'white');
    t2.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
    t2.setAttribute('letter-spacing', '0.2em');
    t2.textContent = 'MASKS';
    maskPreviewSvg.appendChild(t1);
    maskPreviewSvg.appendChild(t2);
  }

  // Label
  const label = document.createElementNS(SVG_NS, 'text');
  label.setAttribute('x', '8');
  label.setAttribute('y', '14');
  label.setAttribute('font-size', '10');
  label.setAttribute('fill', '#666');
  label.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
  label.textContent = 'white = visible  |  black = hidden';
  maskPreviewSvg.appendChild(label);
}

// ---------------------------------------------------------------------------
// Apply state to DOM
// ---------------------------------------------------------------------------
function applyState() {
  valX.textContent    = String(state.x);
  valY.textContent    = String(state.y);
  valSize.textContent = String(state.size);
  valSoft.textContent = String(state.soft);

  ctrlX.value    = String(state.x);
  ctrlY.value    = String(state.y);
  ctrlSize.value = String(state.size);
  ctrlSoft.value = String(state.soft);

  maskedScene.setAttribute('mask', state.maskOn ? 'url(#scene-mask)' : 'none');

  maskPreviewCont.style.display = state.showMask ? 'block' : 'none';

  explainBox.innerHTML = SHAPES[state.shape].explain;

  buildMaskContent();
}

// ---------------------------------------------------------------------------
// Event: shape selector
// ---------------------------------------------------------------------------
shapeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    shapeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.shape = btn.dataset.shape;
    applyState();
  });
});

// ---------------------------------------------------------------------------
// Event: sliders
// ---------------------------------------------------------------------------
ctrlX.addEventListener('input', () => { state.x = parseInt(ctrlX.value, 10); applyState(); });
ctrlY.addEventListener('input', () => { state.y = parseInt(ctrlY.value, 10); applyState(); });
ctrlSize.addEventListener('input', () => { state.size = parseInt(ctrlSize.value, 10); applyState(); });
ctrlSoft.addEventListener('input', () => { state.soft = parseInt(ctrlSoft.value, 10); applyState(); });

// ---------------------------------------------------------------------------
// Event: toggle buttons
// ---------------------------------------------------------------------------
btnMaskOn.addEventListener('click', () => {
  state.maskOn = true;
  btnMaskOn.classList.add('active');
  btnMaskOff.classList.remove('active');
  applyState();
});

btnMaskOff.addEventListener('click', () => {
  state.maskOn = false;
  btnMaskOff.classList.add('active');
  btnMaskOn.classList.remove('active');
  applyState();
});

btnShowMask.addEventListener('click', () => {
  state.showMask = !state.showMask;
  btnShowMask.classList.toggle('active', state.showMask);
  applyState();
});

// ---------------------------------------------------------------------------
// Mouse tracking
// ---------------------------------------------------------------------------
let trackingActive = false;

btnTrackMouse.addEventListener('click', () => {
  trackingActive = !trackingActive;
  state.trackMouse = trackingActive;
  btnTrackMouse.classList.toggle('active', trackingActive);
});

mainSvg.addEventListener('mousemove', (e) => {
  if (!trackingActive) return;
  const rect = mainSvg.getBoundingClientRect();
  const svgW = 480;
  const svgH = 320;
  state.x = Math.round(((e.clientX - rect.left) / rect.width) * svgW);
  state.y = Math.round(((e.clientY - rect.top)  / rect.height) * svgH);
  state.x = Math.max(0, Math.min(480, state.x));
  state.y = Math.max(0, Math.min(320, state.y));
  applyState();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
applyState();
