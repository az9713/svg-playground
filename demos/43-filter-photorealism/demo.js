import { initDemo } from '../../shared/demo-contract.js';

const NS = 'http://www.w3.org/2000/svg';

// ─── Texture Definitions ──────────────────────────────────────────────────
// Each texture has: an SVG filter definition, sliders to control params,
// presets, and a list of named filter primitives for toggle.

const TEXTURES = [
  // ── 1. Water Surface ────────────────────────────────────────────────────
  {
    id: 'water',
    label: 'Water Surface',
    bg: { type: 'linear', stops: [['0%','#0a1628'],['100%','#0d2240']] },
    // Filter primitives in order
    primitives: [
      { key: 'turb',   tag: 'feTurbulence',     label: 'feTurbulence' },
      { key: 'disp',   tag: 'feDisplacementMap', label: 'feDisplacementMap' },
      { key: 'spec',   tag: 'feSpecularLighting',label: 'feSpecularLighting' },
      { key: 'comp',   tag: 'feComposite',       label: 'feComposite (blend)' },
      { key: 'blur',   tag: 'feGaussianBlur',    label: 'feGaussianBlur' },
    ],
    sliders: [
      { key: 'baseFreqX',  label: 'baseFrequency X', param: 'turb', attr: 'baseFrequency', min: 0.002, max: 0.08, step: 0.001, default: 0.012, fmt: v => v.toFixed(3) },
      { key: 'baseFreqY',  label: 'baseFrequency Y', param: 'turb', attr: 'baseFrequency', min: 0.002, max: 0.08, step: 0.001, default: 0.04, fmt: v => v.toFixed(3) },
      { key: 'numOctaves', label: 'numOctaves',       param: 'turb', attr: 'numOctaves',  min: 1, max: 8, step: 1, default: 4, fmt: v => v.toFixed(0) },
      { key: 'dispScale',  label: 'displacement scale', param: 'disp', attr: 'scale',    min: 0, max: 80, step: 1, default: 30, fmt: v => v.toFixed(0) },
      { key: 'specSurface',label: 'surfaceScale',     param: 'spec', attr: 'surfaceScale', min: 1, max: 30, step: 0.5, default: 8, fmt: v => v.toFixed(1) },
      { key: 'specExp',    label: 'specularExponent', param: 'spec', attr: 'specularExponent', min: 4, max: 60, step: 1, default: 25, fmt: v => v.toFixed(0) },
      { key: 'blur',       label: 'blur stdDeviation', param: 'blur', attr: 'stdDeviation', min: 0, max: 2, step: 0.1, default: 0.3, fmt: v => v.toFixed(1) },
    ],
    presets: [
      { label: 'Calm',    vals: { baseFreqX:0.008, baseFreqY:0.025, numOctaves:3, dispScale:12, specSurface:5,  specExp:35, blur:0.2 } },
      { label: 'Choppy',  vals: { baseFreqX:0.022, baseFreqY:0.06,  numOctaves:5, dispScale:50, specSurface:14, specExp:18, blur:0.5 } },
      { label: 'Ocean',   vals: { baseFreqX:0.005, baseFreqY:0.018, numOctaves:6, dispScale:70, specSurface:20, specExp:12, blur:0.8 } },
      { label: 'Pool',    vals: { baseFreqX:0.015, baseFreqY:0.035, numOctaves:2, dispScale:20, specSurface:6,  specExp:45, blur:0.1 } },
    ],
    // Build SVG filter XML dynamically
    buildFilter(params, enabledPrims) {
      const bf = `${params.baseFreqX} ${params.baseFreqY}`;
      const turbOn = enabledPrims.turb !== false;
      const dispOn = enabledPrims.disp !== false;
      const specOn = enabledPrims.spec !== false;
      const compOn = enabledPrims.comp !== false;
      const blurOn = enabledPrims.blur !== false;

      return `
        <filter id="fWater" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="linearRGB">
          ${turbOn ? `<feTurbulence type="turbulence" baseFrequency="${bf}" numOctaves="${params.numOctaves}" seed="5" result="turb"/>` : '<feFlood flood-color="#144" result="turb"/>'}
          ${dispOn ? `<feDisplacementMap in="SourceGraphic" in2="turb" scale="${params.dispScale}" xChannelSelector="R" yChannelSelector="G" result="disp"/>` : '<feComposite in="SourceGraphic" in2="SourceGraphic" result="disp"/>'}
          ${specOn ? `<feSpecularLighting in="turb" surfaceScale="${params.specSurface}" specularConstant="1.2" specularExponent="${params.specExp}" lighting-color="#b0d8ff" result="spec">
            <fePointLight x="200" y="-150" z="200"/>
          </feSpecularLighting>` : '<feFlood flood-color="rgba(0,0,0,0)" result="spec"/>'}
          ${compOn ? `<feComposite in="spec" in2="disp" operator="in" result="lit"/>` : '<feComposite in="disp" in2="disp" result="lit"/>'}
          ${blurOn ? `<feGaussianBlur in="lit" stdDeviation="${params.blur}" result="blurred"/>` : '<feComposite in="lit" in2="lit" result="blurred"/>'}
          <feBlend in="disp" in2="blurred" mode="screen"/>
        </filter>`;
    },
    // The base rect / shape to apply filter to
    buildShape() {
      return `<rect x="0" y="0" width="320" height="180" fill="url(#bgWater)" filter="url(#fWater)"/>
              <line x1="0" y1="90" x2="320" y2="90" stroke="rgba(255,255,255,0.03)" stroke-width="60"/>`;
    },
    buildBgDef() {
      return `<linearGradient id="bgWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a1628"/>
        <stop offset="100%" stop-color="#0d2240"/>
      </linearGradient>`;
    },
  },

  // ── 2. Clouds ────────────────────────────────────────────────────────────
  {
    id: 'clouds',
    label: 'Cloud Texture',
    bg: { type: 'linear', stops: [['0%','#1a2e5a'],['100%','#3a5898']] },
    primitives: [
      { key: 'turb',   tag: 'feTurbulence',  label: 'feTurbulence' },
      { key: 'matrix', tag: 'feColorMatrix', label: 'feColorMatrix' },
      { key: 'blur',   tag: 'feGaussianBlur',label: 'feGaussianBlur' },
      { key: 'comp',   tag: 'feComposite',   label: 'feComposite (clip)' },
      { key: 'merge',  tag: 'feMerge',       label: 'feMerge (sky+cloud)' },
    ],
    sliders: [
      { key: 'baseFreqX',  label: 'baseFrequency X', param: 'turb', attr: 'baseFrequency', min: 0.002, max: 0.04, step: 0.001, default: 0.008, fmt: v => v.toFixed(3) },
      { key: 'baseFreqY',  label: 'baseFrequency Y', param: 'turb', attr: 'baseFrequency', min: 0.002, max: 0.04, step: 0.001, default: 0.006, fmt: v => v.toFixed(3) },
      { key: 'numOctaves', label: 'numOctaves',       param: 'turb', attr: 'numOctaves', min: 1, max: 8, step: 1, default: 5, fmt: v => v.toFixed(0) },
      { key: 'seed',       label: 'seed',             param: 'turb', attr: 'seed', min: 0, max: 50, step: 1, default: 2, fmt: v => v.toFixed(0) },
      { key: 'contrast',   label: 'cloud contrast',   param: 'matrix', attr: 'values', min: 1, max: 8, step: 0.1, default: 3.5, fmt: v => v.toFixed(1) },
      { key: 'blur',       label: 'edge softness',    param: 'blur', attr: 'stdDeviation', min: 0, max: 3, step: 0.1, default: 0.8, fmt: v => v.toFixed(1) },
      { key: 'threshold',  label: 'cloud threshold',  param: 'matrix', attr: 'values', min: -3, max: 3, step: 0.1, default: -0.5, fmt: v => v.toFixed(1) },
    ],
    presets: [
      { label: 'Cumulus',  vals: { baseFreqX:0.008, baseFreqY:0.006, numOctaves:5, seed:2,  contrast:3.5, blur:0.8, threshold:-0.5 } },
      { label: 'Wispy',    vals: { baseFreqX:0.018, baseFreqY:0.012, numOctaves:7, seed:8,  contrast:1.5, blur:2.0, threshold: 0.2 } },
      { label: 'Overcast', vals: { baseFreqX:0.005, baseFreqY:0.004, numOctaves:3, seed:15, contrast:1.2, blur:1.5, threshold:-1.2 } },
      { label: 'Storm',    vals: { baseFreqX:0.012, baseFreqY:0.010, numOctaves:6, seed:22, contrast:5.0, blur:0.3, threshold: 0.8 } },
    ],
    buildFilter(params, enabledPrims) {
      const bf = `${params.baseFreqX} ${params.baseFreqY}`;
      const turbOn = enabledPrims.turb !== false;
      const matrixOn = enabledPrims.matrix !== false;
      const blurOn = enabledPrims.blur !== false;
      const compOn = enabledPrims.comp !== false;
      const mergeOn = enabledPrims.merge !== false;

      // Color matrix: boost whites of fractal noise into clouds
      const c = params.contrast;
      const t = params.threshold;
      const matVal = `${c} 0 0 0 ${t}  ${c} 0 0 0 ${t}  ${c} 0 0 0 ${t}  0 0 0 1 0`;

      return `
        <filter id="fClouds" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
          ${turbOn ? `<feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="${params.numOctaves}" seed="${params.seed}" result="turb"/>` : '<feFlood flood-color="gray" result="turb"/>'}
          ${matrixOn ? `<feColorMatrix in="turb" type="matrix" values="${matVal}" result="cloudMask"/>` : '<feComposite in="turb" in2="turb" result="cloudMask"/>'}
          ${blurOn ? `<feGaussianBlur in="cloudMask" stdDeviation="${params.blur}" result="softCloud"/>` : '<feComposite in="cloudMask" in2="cloudMask" result="softCloud"/>'}
          ${compOn ? `<feComposite in="softCloud" in2="SourceGraphic" operator="atop" result="clipped"/>` : '<feComposite in="softCloud" in2="softCloud" result="clipped"/>'}
          ${mergeOn ? `<feMerge>
            <feMergeNode in="SourceGraphic"/>
            <feMergeNode in="clipped"/>
          </feMerge>` : '<feComposite in="clipped" in2="clipped"/>'}
        </filter>`;
    },
    buildShape() {
      return `<rect x="0" y="0" width="320" height="180" fill="url(#bgClouds)" filter="url(#fClouds)"/>`;
    },
    buildBgDef() {
      return `<linearGradient id="bgClouds" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d1e40"/>
        <stop offset="50%" stop-color="#1e3a70"/>
        <stop offset="100%" stop-color="#3a6090"/>
      </linearGradient>`;
    },
  },

  // ── 3. Metallic Surface ──────────────────────────────────────────────────
  {
    id: 'metal',
    label: 'Metallic Surface',
    bg: { type: 'linear', stops: [['0%','#2a2a2a'],['100%','#1a1a1a']] },
    primitives: [
      { key: 'turb',   tag: 'feTurbulence',     label: 'feTurbulence' },
      { key: 'diff',   tag: 'feDiffuseLighting', label: 'feDiffuseLighting' },
      { key: 'spec',   tag: 'feSpecularLighting',label: 'feSpecularLighting' },
      { key: 'comp1',  tag: 'feComposite',       label: 'feComposite (diff)' },
      { key: 'comp2',  tag: 'feComposite',       label: 'feComposite (spec)' },
    ],
    sliders: [
      { key: 'baseFreqX',   label: 'grain frequency X', param: 'turb', attr: 'baseFrequency', min: 0.01, max: 0.8, step: 0.01, default: 0.18, fmt: v => v.toFixed(2) },
      { key: 'baseFreqY',   label: 'grain frequency Y', param: 'turb', attr: 'baseFrequency', min: 0.01, max: 0.8, step: 0.01, default: 0.06, fmt: v => v.toFixed(2) },
      { key: 'numOctaves',  label: 'numOctaves',        param: 'turb', attr: 'numOctaves', min: 1, max: 6, step: 1, default: 2, fmt: v => v.toFixed(0) },
      { key: 'diffSurface', label: 'diffuse surfaceScale', param: 'diff', attr: 'surfaceScale', min: 1, max: 20, step: 0.5, default: 6, fmt: v => v.toFixed(1) },
      { key: 'diffConst',   label: 'diffuseConstant',   param: 'diff', attr: 'diffuseConstant', min: 0.1, max: 3, step: 0.05, default: 1.2, fmt: v => v.toFixed(2) },
      { key: 'specSurface', label: 'specular surfaceScale', param: 'spec', attr: 'surfaceScale', min: 1, max: 20, step: 0.5, default: 8, fmt: v => v.toFixed(1) },
      { key: 'specExp',     label: 'specularExponent',  param: 'spec', attr: 'specularExponent', min: 5, max: 80, step: 1, default: 40, fmt: v => v.toFixed(0) },
    ],
    presets: [
      { label: 'Brushed',  vals: { baseFreqX:0.18, baseFreqY:0.02, numOctaves:2, diffSurface:6,  diffConst:1.2, specSurface:8,  specExp:40 } },
      { label: 'Chrome',   vals: { baseFreqX:0.05, baseFreqY:0.05, numOctaves:1, diffSurface:10, diffConst:0.8, specSurface:18, specExp:70 } },
      { label: 'Rough',    vals: { baseFreqX:0.40, baseFreqY:0.40, numOctaves:4, diffSurface:12, diffConst:2.0, specSurface:5,  specExp:12 } },
      { label: 'Gold',     vals: { baseFreqX:0.12, baseFreqY:0.04, numOctaves:3, diffSurface:8,  diffConst:1.5, specSurface:12, specExp:55 } },
    ],
    buildFilter(params, enabledPrims) {
      const bf = `${params.baseFreqX} ${params.baseFreqY}`;
      const turbOn  = enabledPrims.turb  !== false;
      const diffOn  = enabledPrims.diff  !== false;
      const specOn  = enabledPrims.spec  !== false;
      const comp1On = enabledPrims.comp1 !== false;
      const comp2On = enabledPrims.comp2 !== false;

      return `
        <filter id="fMetal" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="linearRGB">
          ${turbOn ? `<feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="${params.numOctaves}" seed="7" result="noise"/>` : '<feFlood flood-color="#888" result="noise"/>'}
          ${diffOn ? `<feDiffuseLighting in="noise" surfaceScale="${params.diffSurface}" diffuseConstant="${params.diffConst}" lighting-color="#e0e8f0" result="diffuse">
            <feDistantLight azimuth="45" elevation="35"/>
          </feDiffuseLighting>` : '<feFlood flood-color="#aaa" result="diffuse"/>'}
          ${specOn ? `<feSpecularLighting in="noise" surfaceScale="${params.specSurface}" specularConstant="1.0" specularExponent="${params.specExp}" lighting-color="white" result="specular">
            <feDistantLight azimuth="120" elevation="60"/>
          </feSpecularLighting>` : '<feFlood flood-color="rgba(0,0,0,0)" result="specular"/>'}
          ${comp1On ? `<feComposite in="diffuse" in2="SourceGraphic" operator="in" result="diffClipped"/>` : '<feComposite in="diffuse" in2="diffuse" result="diffClipped"/>'}
          ${comp2On ? `<feComposite in="specular" in2="diffClipped" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="0"/>` : '<feComposite in="diffClipped" in2="diffClipped"/>'}
        </filter>`;
    },
    buildShape() {
      return `<rect x="0" y="0" width="320" height="180" fill="url(#bgMetal)" filter="url(#fMetal)"/>`;
    },
    buildBgDef() {
      return `<linearGradient id="bgMetal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#585858"/>
        <stop offset="100%" stop-color="#282828"/>
      </linearGradient>`;
    },
  },
];

// ─── App State ────────────────────────────────────────────────────────────
let selectedTexture = 0;
const textureParams = TEXTURES.map(tex =>
  Object.fromEntries(tex.sliders.map(s => [s.key, s.default]))
);
const primitiveEnabled = TEXTURES.map(tex =>
  Object.fromEntries(tex.primitives.map(p => [p.key, true]))
);

// ─── SVG rendering ────────────────────────────────────────────────────────
function buildTextureSVG(texIndex) {
  const tex = TEXTURES[texIndex];
  const params = textureParams[texIndex];
  const enabled = primitiveEnabled[texIndex];

  const filterXML = tex.buildFilter(params, enabled);
  const shapeXML = tex.buildShape();
  const bgDefXML = tex.buildBgDef();

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
    <defs>
      ${bgDefXML}
      ${filterXML}
    </defs>
    ${shapeXML}
  </svg>`;
}

function refreshTextureSVG(texIndex) {
  const card = document.querySelector(`.texture-card[data-tex="${texIndex}"] .svg-holder`);
  if (!card) return;
  card.innerHTML = buildTextureSVG(texIndex);
}

// ─── Build Gallery ────────────────────────────────────────────────────────
function buildGallery() {
  const gallery = document.getElementById('texture-gallery');
  gallery.innerHTML = '';

  TEXTURES.forEach((tex, i) => {
    const card = document.createElement('div');
    card.className = 'texture-card' + (i === selectedTexture ? ' selected' : '');
    card.dataset.tex = i;

    const svgHolder = document.createElement('div');
    svgHolder.className = 'svg-holder';
    svgHolder.style.lineHeight = '0';
    svgHolder.innerHTML = buildTextureSVG(i);

    const lbl = document.createElement('div');
    lbl.className = 'texture-card-label';
    lbl.textContent = tex.label;

    card.appendChild(svgHolder);
    card.appendChild(lbl);

    card.addEventListener('click', () => selectTexture(i));
    gallery.appendChild(card);
  });
}

// ─── Select / Activate Texture ────────────────────────────────────────────
function selectTexture(index) {
  selectedTexture = index;

  // Update card selection UI
  document.querySelectorAll('.texture-card').forEach((c, i) => {
    c.classList.toggle('selected', i === index);
  });

  buildControlPanel();
  buildPrimitiveToggles();
  buildRecipeFlow();
}

// ─── Control Panel ────────────────────────────────────────────────────────
function buildControlPanel() {
  const tex = TEXTURES[selectedTexture];
  const params = textureParams[selectedTexture];

  document.getElementById('panel-title').textContent = tex.label + ' Controls';

  // Presets
  const presetRow = document.getElementById('preset-row');
  presetRow.innerHTML = '';
  tex.presets.forEach((preset, pi) => {
    const btn = document.createElement('button');
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      applyPreset(selectedTexture, preset.vals);
      presetRow.querySelectorAll('button').forEach((b, bi) => b.classList.toggle('active', bi === pi));
    });
    presetRow.appendChild(btn);
  });

  // Sliders
  const grid = document.getElementById('sliders-grid');
  grid.innerHTML = '';
  tex.sliders.forEach(slider => {
    const group = document.createElement('div');
    group.className = 'slider-group';

    const labelEl = document.createElement('label');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'param-name';
    nameSpan.textContent = slider.label;

    const valSpan = document.createElement('span');
    valSpan.className = 'param-val';
    valSpan.textContent = slider.fmt(params[slider.key]);

    labelEl.appendChild(nameSpan);
    labelEl.appendChild(valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = slider.min;
    input.max = slider.max;
    input.step = slider.step;
    input.value = params[slider.key];
    input.dataset.key = slider.key;

    input.addEventListener('input', () => {
      const val = parseFloat(input.value);
      textureParams[selectedTexture][slider.key] = val;
      valSpan.textContent = slider.fmt(val);
      refreshTextureSVG(selectedTexture);
      updateRecipeFlow();
    });

    group.appendChild(labelEl);
    group.appendChild(input);
    grid.appendChild(group);
  });
}

function applyPreset(texIndex, vals) {
  const tex = TEXTURES[texIndex];
  Object.assign(textureParams[texIndex], vals);

  // Update slider values and labels
  const inputs = document.querySelectorAll('#sliders-grid input[type="range"]');
  const valSpans = document.querySelectorAll('#sliders-grid .param-val');

  inputs.forEach((input, i) => {
    const key = input.dataset.key;
    if (vals[key] !== undefined) {
      input.value = vals[key];
      valSpans[i].textContent = tex.sliders[i].fmt(vals[key]);
    }
  });

  refreshTextureSVG(texIndex);
}

// ─── Primitive Toggles ────────────────────────────────────────────────────
function buildPrimitiveToggles() {
  const tex = TEXTURES[selectedTexture];
  const enabled = primitiveEnabled[selectedTexture];
  const list = document.getElementById('prim-list');
  list.innerHTML = '';

  tex.primitives.forEach(prim => {
    const chip = document.createElement('div');
    chip.className = 'prim-chip' + (enabled[prim.key] !== false ? ' on' : '');
    chip.textContent = prim.label;
    chip.dataset.key = prim.key;

    chip.addEventListener('click', () => {
      primitiveEnabled[selectedTexture][prim.key] = !primitiveEnabled[selectedTexture][prim.key];
      chip.classList.toggle('on', primitiveEnabled[selectedTexture][prim.key]);
      refreshTextureSVG(selectedTexture);
      updateRecipeFlow();
    });

    list.appendChild(chip);
  });
}

// ─── Recipe Flow Diagram ──────────────────────────────────────────────────
function buildRecipeFlow() {
  const tex = TEXTURES[selectedTexture];
  const enabled = primitiveEnabled[selectedTexture];
  const flow = document.getElementById('recipe-flow');
  flow.innerHTML = '';

  // Source node
  const srcNode = document.createElement('div');
  srcNode.className = 'recipe-node active';
  srcNode.textContent = 'SourceGraphic';
  flow.appendChild(srcNode);

  tex.primitives.forEach((prim, i) => {
    const arrow = document.createElement('div');
    arrow.className = 'recipe-arrow';
    arrow.textContent = '→';

    const node = document.createElement('div');
    node.className = 'recipe-node' + (enabled[prim.key] !== false ? ' active' : ' disabled');
    node.dataset.primKey = prim.key;
    node.textContent = `<${prim.tag}>`;

    flow.appendChild(arrow);
    flow.appendChild(node);
  });

  // Output node
  const outArrow = document.createElement('div');
  outArrow.className = 'recipe-arrow';
  outArrow.textContent = '→';
  const outNode = document.createElement('div');
  outNode.className = 'recipe-node active';
  outNode.textContent = 'output';
  flow.appendChild(outArrow);
  flow.appendChild(outNode);
}

function updateRecipeFlow() {
  const enabled = primitiveEnabled[selectedTexture];
  document.querySelectorAll('#recipe-flow .recipe-node[data-prim-key]').forEach(node => {
    const key = node.dataset.primKey;
    node.classList.toggle('active', enabled[key] !== false);
    node.classList.toggle('disabled', enabled[key] === false);
  });
}

// ─── Init ──────────────────────────────────────────────────────────────────
buildGallery();
buildControlPanel();
buildPrimitiveToggles();
buildRecipeFlow();

initDemo({
  onSkinChange(skin, variables) {},
  onCodeUpdate(code) {},
});
