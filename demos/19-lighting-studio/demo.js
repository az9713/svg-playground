/**
 * Lighting Studio — demo.js
 *
 * 3D bump-map lighting using feDiffuseLighting + feSpecularLighting with a
 * feTurbulence height field. Mouse position controls the light source x,y.
 * Supports fePointLight, feDistantLight, and feSpotLight.
 */

import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── State ──────────────────────────────────────────────────────────────────────

const state = {
  lightType:    'point',
  lightX:       300,
  lightY:       190,
  lightZ:       180,
  azimuth:      45,
  elevation:    45,
  limitingCone: 25,
  surfaceScale: 8,
  bumpFreq:     0.04,
  bumpSeed:     8,
  diffuseK:     1.2,
  specularK:    1.0,
  specularExp:  40,
};

// Material presets
const MATERIALS = {
  metal: {
    surfaceScale: 12,
    bumpFreq:     0.055,
    bumpSeed:     3,
    diffuseK:     0.6,
    specularK:    2.5,
    specularExp:  80,
    color:        '#445566',
    lightType:    'point',
  },
  plastic: {
    surfaceScale: 6,
    bumpFreq:     0.03,
    bumpSeed:     14,
    diffuseK:     1.0,
    specularK:    1.8,
    specularExp:  60,
    color:        '#2a4a3a',
    lightType:    'point',
  },
  stone: {
    surfaceScale: 18,
    bumpFreq:     0.07,
    bumpSeed:     27,
    diffuseK:     1.5,
    specularK:    0.3,
    specularExp:  8,
    color:        '#4a4a3a',
    lightType:    'point',
  },
  water: {
    surfaceScale: 4,
    bumpFreq:     0.015,
    bumpSeed:     5,
    diffuseK:     0.8,
    specularK:    2.8,
    specularExp:  110,
    color:        '#0a2a4a',
    lightType:    'point',
  },
};

// ── DOM refs ───────────────────────────────────────────────────────────────────

const stageSvg       = document.getElementById('stage-svg');
const svgWrap        = document.getElementById('svg-wrap');
const lightIndicator = document.getElementById('light-indicator');
const lightDot       = document.getElementById('light-dot');
const lightCode      = document.getElementById('light-code');

// Filter primitives
const bumpTurb    = document.getElementById('bump-turb');
const feDiffuse   = document.getElementById('fe-diffuse');
const feSpecular  = document.getElementById('fe-specular');
const litRect     = document.getElementById('lit-rect');
const filter      = document.getElementById('lighting-filter');

// Position display
const posX = document.getElementById('pos-x');
const posY = document.getElementById('pos-y');
const posZ = document.getElementById('pos-z');

// ── SVG coordinate mapping ─────────────────────────────────────────────────────

// The SVG viewBox is 600x380. Map mouse position within the rendered element
// to SVG coordinate space.

function clientToSvgCoords(clientX, clientY) {
  const rect = svgWrap.getBoundingClientRect();
  const relX = (clientX - rect.left) / rect.width;
  const relY = (clientY - rect.top)  / rect.height;
  return {
    x: Math.round(relX * 600),
    y: Math.round(relY * 380),
  };
}

// ── Update filter primitives ───────────────────────────────────────────────────

const NS = 'http://www.w3.org/2000/svg';

function rebuildLightElements() {
  const { lightType, lightX, lightY, lightZ, azimuth, elevation, limitingCone } = state;

  // Remove existing light child elements from both lighting primitives
  [feDiffuse, feSpecular].forEach(lighting => {
    while (lighting.firstChild) lighting.removeChild(lighting.firstChild);

    let lightEl;
    if (lightType === 'point') {
      lightEl = document.createElementNS(NS, 'fePointLight');
      lightEl.setAttribute('x', String(lightX));
      lightEl.setAttribute('y', String(lightY));
      lightEl.setAttribute('z', String(lightZ));
    } else if (lightType === 'distant') {
      lightEl = document.createElementNS(NS, 'feDistantLight');
      lightEl.setAttribute('azimuth',   String(azimuth));
      lightEl.setAttribute('elevation', String(elevation));
    } else {
      // spot
      lightEl = document.createElementNS(NS, 'feSpotLight');
      lightEl.setAttribute('x', String(lightX));
      lightEl.setAttribute('y', String(lightY));
      lightEl.setAttribute('z', String(lightZ));
      // Spot points at centre of the surface
      lightEl.setAttribute('pointsAtX', '300');
      lightEl.setAttribute('pointsAtY', '190');
      lightEl.setAttribute('pointsAtZ', '0');
      lightEl.setAttribute('limitingConeAngle', String(limitingCone));
    }
    lighting.appendChild(lightEl);
  });
}

function applyState() {
  const { surfaceScale, bumpFreq, bumpSeed, diffuseK, specularK, specularExp } = state;

  // Bump map parameters
  bumpTurb.setAttribute('baseFrequency', `${bumpFreq} ${bumpFreq}`);
  bumpTurb.setAttribute('seed', String(bumpSeed));

  // Lighting primitives shared params
  feDiffuse.setAttribute('surfaceScale',    String(surfaceScale));
  feDiffuse.setAttribute('diffuseConstant', String(diffuseK));
  feSpecular.setAttribute('surfaceScale',    String(surfaceScale));
  feSpecular.setAttribute('specularConstant', String(specularK));
  feSpecular.setAttribute('specularExponent', String(specularExp));

  // Rebuild light child elements
  rebuildLightElements();

  // Move visual indicator (only meaningful for point/spot)
  const showIndicator = state.lightType !== 'distant';
  lightIndicator.setAttribute('cx', String(state.lightX));
  lightIndicator.setAttribute('cy', String(state.lightY));
  lightDot.setAttribute('cx', String(state.lightX));
  lightDot.setAttribute('cy', String(state.lightY));
  lightIndicator.setAttribute('opacity', showIndicator ? '1' : '0');
  lightDot.setAttribute('opacity', showIndicator ? '1' : '0');

  // Update position display
  posX.textContent = state.lightX;
  posY.textContent = state.lightY;
  posZ.textContent = state.lightType === 'distant'
    ? `az:${state.azimuth} el:${state.elevation}`
    : state.lightZ;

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

function fmtAttr(name, val) { return `${a(name)}${p('=')}${v(val)}`; }

function lightElementCode() {
  const { lightType, lightX, lightY, lightZ, azimuth, elevation, limitingCone } = state;
  if (lightType === 'point') {
    return [
      `    ${h('fePointLight')}`,
      `      ${fmtAttr('x', lightX)} ${fmtAttr('y', lightY)} ${fmtAttr('z', lightZ)}${p('/>')}`,
    ];
  } else if (lightType === 'distant') {
    return [
      `    ${h('feDistantLight')}`,
      `      ${fmtAttr('azimuth', azimuth)} ${fmtAttr('elevation', elevation)}${p('/>')}`,
    ];
  } else {
    return [
      `    ${h('feSpotLight')}`,
      `      ${fmtAttr('x', lightX)} ${fmtAttr('y', lightY)} ${fmtAttr('z', lightZ)}`,
      `      ${fmtAttr('pointsAtX', 300)} ${fmtAttr('pointsAtY', 190)} ${fmtAttr('pointsAtZ', 0)}`,
      `      ${fmtAttr('limitingConeAngle', limitingCone)}${p('/>')}`,
    ];
  }
}

function updateCode() {
  const { surfaceScale, diffuseK, specularK, specularExp } = state;
  const lightLines = lightElementCode();

  const lines = [
    `${h('filter')} ${fmtAttr('id', 'lighting-filter')}${p('>')}\n`,
    `  ${c('&lt;!-- 1: feTurbulence creates the height/bump field --&gt;')}`,
    `  ${h('feTurbulence')} ${fmtAttr('type', 'fractalNoise')}`,
    `    ${fmtAttr('baseFrequency', state.bumpFreq.toFixed(3))}`,
    `    ${fmtAttr('numOctaves', 5)} ${fmtAttr('seed', state.bumpSeed)}`,
    `    ${fmtAttr('result', 'bumpMap')}${p('/>')}`,
    ``,
    `  ${c('&lt;!-- 2: feDiffuseLighting simulates Lambertian shading --&gt;')}`,
    `  ${h('feDiffuseLighting')} ${fmtAttr('in', 'bumpMap')}`,
    `    ${fmtAttr('surfaceScale', surfaceScale)}`,
    `    ${fmtAttr('diffuseConstant', diffuseK.toFixed(2))}`,
    `    ${fmtAttr('result', 'diffuseLight')}${p('>')}`,
    ...lightLines,
    `  ${h('/feDiffuseLighting')}${p('>')}`,
    ``,
    `  ${c('&lt;!-- 3: feSpecularLighting adds Phong specular highlights --&gt;')}`,
    `  ${h('feSpecularLighting')} ${fmtAttr('in', 'bumpMap')}`,
    `    ${fmtAttr('surfaceScale', surfaceScale)}`,
    `    ${fmtAttr('specularConstant', specularK.toFixed(2))}`,
    `    ${fmtAttr('specularExponent', specularExp)}`,
    `    ${fmtAttr('result', 'specularLight')}${p('>')}`,
    ...lightLines,
    `  ${h('/feSpecularLighting')}${p('>')}`,
    ``,
    `  ${c('&lt;!-- 4+5: feComposite blends lighting with source --&gt;')}`,
    `  ${h('feComposite')} ${fmtAttr('in', 'diffuseLight')} ${fmtAttr('in2', 'SourceGraphic')}`,
    `    ${fmtAttr('operator', 'arithmetic')} ${fmtAttr('k1', 1)} ${fmtAttr('k2', 0)} ${fmtAttr('k3', 0)} ${fmtAttr('k4', 0)}`,
    `    ${fmtAttr('result', 'litSurface')}${p('/>')}`,
    `  ${h('feComposite')} ${fmtAttr('in', 'specularLight')} ${fmtAttr('in2', 'litSurface')}`,
    `    ${fmtAttr('operator', 'arithmetic')} ${fmtAttr('k1', 0)} ${fmtAttr('k2', 1)} ${fmtAttr('k3', 1)} ${fmtAttr('k4', 0)}${p('/>')}`,
    ``,
    `${h('/filter')}${p('>')}`,
  ];

  lightCode.innerHTML = lines.join('\n');
}

// ── Mouse / touch tracking ─────────────────────────────────────────────────────

let isHovering = false;

svgWrap.addEventListener('mouseenter', () => { isHovering = true; });
svgWrap.addEventListener('mouseleave', () => { isHovering = false; });

svgWrap.addEventListener('mousemove', (e) => {
  if (state.lightType === 'distant') return;
  const { x, y } = clientToSvgCoords(e.clientX, e.clientY);
  state.lightX = Math.max(0, Math.min(600, x));
  state.lightY = Math.max(0, Math.min(380, y));
  applyState();
});

svgWrap.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (state.lightType === 'distant') return;
  const touch = e.touches[0];
  const { x, y } = clientToSvgCoords(touch.clientX, touch.clientY);
  state.lightX = Math.max(0, Math.min(600, x));
  state.lightY = Math.max(0, Math.min(380, y));
  applyState();
}, { passive: false });

// ── Light type toggle ──────────────────────────────────────────────────────────

const LIGHT_DESCRIPTIONS = {
  point:   'Point light: radiates in all directions from a 3D position. Mouse controls x,y.',
  distant: 'Distant light: parallel rays from infinity (like the sun). Controlled by azimuth and elevation angles.',
  spot:    'Spot light: a cone of light from a 3D position aimed at the surface centre. Mouse controls position.',
};

function setLightType(type) {
  state.lightType = type;

  document.querySelectorAll('.toggle-btn[data-light]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.light === type);
  });

  document.getElementById('light-desc').textContent = LIGHT_DESCRIPTIONS[type] || '';

  const distantSection = document.getElementById('distant-section');
  const spotSection    = document.getElementById('spot-section');
  const zSection       = document.getElementById('z-section');

  distantSection.classList.toggle('visible', type === 'distant');
  spotSection.classList.toggle('visible',    type === 'spot');
  zSection.style.display = type === 'distant' ? 'none' : '';

  applyState();
}

document.querySelectorAll('.toggle-btn[data-light]').forEach(btn => {
  btn.addEventListener('click', () => setLightType(btn.dataset.light));
});

// ── Control wiring ─────────────────────────────────────────────────────────────

function wireSlider(id, stateKey, parseAs, valId, precision, suffix) {
  const input = document.getElementById(id);
  const valEl = document.getElementById(valId);
  input.addEventListener('input', () => {
    const raw = parseAs === 'float' ? parseFloat(input.value) : parseInt(input.value, 10);
    state[stateKey] = raw;
    valEl.innerHTML = precision !== undefined
      ? raw.toFixed(precision) + (suffix || '')
      : raw + (suffix || '');
    applyState();
  });
}

wireSlider('light-z',      'lightZ',       'int',   'light-z-val',       undefined, '');
wireSlider('azimuth',      'azimuth',      'int',   'azimuth-val',       undefined, '&deg;');
wireSlider('elevation',    'elevation',    'int',   'elevation-val',     undefined, '&deg;');
wireSlider('limiting-cone','limitingCone', 'int',   'limiting-cone-val', undefined, '&deg;');
wireSlider('surface-scale','surfaceScale', 'float', 'surface-scale-val', 1, '');
wireSlider('bump-freq',    'bumpFreq',     'float', 'bump-freq-val',     3, '');
wireSlider('bump-seed',    'bumpSeed',     'int',   'bump-seed-val',     undefined, '');
wireSlider('diffuse-k',    'diffuseK',     'float', 'diffuse-k-val',     2, '');
wireSlider('specular-k',   'specularK',    'float', 'specular-k-val',    2, '');
wireSlider('specular-exp', 'specularExp',  'int',   'specular-exp-val',  undefined, '');

// ── Material presets ───────────────────────────────────────────────────────────

function applyMaterial(name) {
  const mat = MATERIALS[name];
  if (!mat) return;

  Object.assign(state, {
    surfaceScale: mat.surfaceScale,
    bumpFreq:     mat.bumpFreq,
    bumpSeed:     mat.bumpSeed,
    diffuseK:     mat.diffuseK,
    specularK:    mat.specularK,
    specularExp:  mat.specularExp,
    lightType:    mat.lightType,
  });

  // Update surface rect colour
  litRect.setAttribute('fill', mat.color);

  // Sync slider displays
  const syncVal = (id, key, precision) => {
    const input = document.getElementById(id);
    const valEl = document.getElementById(`${id}-val`);
    if (!input || !valEl) return;
    input.value = state[key];
    valEl.textContent = precision !== undefined
      ? Number(state[key]).toFixed(precision)
      : state[key];
  };

  syncVal('surface-scale', 'surfaceScale', 1);
  syncVal('bump-freq',     'bumpFreq',     3);
  syncVal('bump-seed',     'bumpSeed');
  syncVal('diffuse-k',     'diffuseK',     2);
  syncVal('specular-k',    'specularK',    2);
  syncVal('specular-exp',  'specularExp');

  document.querySelectorAll('.preset-btn[data-material]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.material === name);
  });

  setLightType(state.lightType);
}

document.querySelectorAll('.preset-btn[data-material]').forEach(btn => {
  btn.addEventListener('click', () => applyMaterial(btn.dataset.material));
});

// ── Initial render ─────────────────────────────────────────────────────────────

applyState();
