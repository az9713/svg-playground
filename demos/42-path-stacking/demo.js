import { initDemo } from '../../shared/demo-contract.js';

// ─── Scene Layer Definitions ──────────────────────────────────────────────
// Each layer is a path (or rect) painted back-to-front over a 700×400 canvas.
// The scene: mountain lake at dusk — sky, clouds, distant mountains,
// near peaks, treeline, lake water, reflections, foreground grass, shadows.

const SCENE_LAYERS = [
  {
    id: 'sky-gradient',
    label: 'Sky gradient',
    group: 'Sky',
    fill: 'url(#gSky)',
    opacity: 1,
    d: 'M0,0 H700 V400 H0 Z',
    grad: {
      type: 'linear', id: 'gSky',
      x1: 0, y1: 0, x2: 0, y2: 400,
      stops: [['0%','#0b1e3d'],['40%','#1a3a6e'],['70%','#c26b20'],['100%','#e88030']],
    },
  },
  {
    id: 'sky-upper-dark',
    label: 'Sky upper deepening',
    group: 'Sky',
    fill: 'url(#gSkyTop)',
    opacity: 1,
    d: 'M0,0 H700 V160 H0 Z',
    grad: {
      type: 'linear', id: 'gSkyTop',
      x1: 0, y1: 0, x2: 0, y2: 160,
      stops: [['0%','rgba(2,5,18,0.7)'],['100%','rgba(2,5,18,0)']],
    },
  },
  {
    id: 'sky-glow-sun',
    label: 'Sunset glow (radial)',
    group: 'Sky',
    fill: 'url(#gSun)',
    opacity: 1,
    d: 'M0,200 H700 V400 H0 Z',
    grad: {
      type: 'radial', id: 'gSun',
      cx: 480, cy: 260, r: 220,
      stops: [['0%','rgba(255,180,40,0.6)'],['60%','rgba(220,80,10,0.25)'],['100%','rgba(220,80,10,0)']],
    },
  },
  {
    id: 'cloud-far-left',
    label: 'Distant clouds (left)',
    group: 'Sky',
    fill: 'url(#gCloudL)',
    opacity: 0.7,
    d: 'M0,80 C40,60 90,55 130,70 C160,80 185,75 210,82 C230,88 245,98 210,108 C185,115 155,112 130,106 C100,100 70,110 40,105 C15,100 -5,95 0,80 Z',
    grad: {
      type: 'linear', id: 'gCloudL',
      x1: 0, y1: 55, x2: 0, y2: 115,
      stops: [['0%','rgba(255,220,180,0.9)'],['100%','rgba(200,160,100,0.4)']],
    },
  },
  {
    id: 'cloud-right',
    label: 'Clouds (right)',
    group: 'Sky',
    fill: 'url(#gCloudR)',
    opacity: 0.65,
    d: 'M420,55 C455,40 510,38 545,52 C575,63 600,58 625,66 C648,73 665,82 650,92 C630,104 595,100 565,96 C535,92 505,100 475,96 C448,93 420,85 420,75 Z',
    grad: {
      type: 'linear', id: 'gCloudR',
      x1: 420, y1: 38, x2: 420, y2: 104,
      stops: [['0%','rgba(255,200,140,0.85)'],['100%','rgba(200,130,60,0.35)']],
    },
  },
  {
    id: 'mountain-far',
    label: 'Distant mountains',
    group: 'Mountains',
    fill: 'url(#gMtnFar)',
    opacity: 1,
    d: 'M0,200 L60,140 L120,170 L180,120 L250,155 L310,105 L370,140 L430,95 L490,130 L550,110 L610,145 L660,120 L700,140 L700,280 L0,280 Z',
    grad: {
      type: 'linear', id: 'gMtnFar',
      x1: 0, y1: 95, x2: 0, y2: 280,
      stops: [['0%','#4a607a'],['40%','#3a5068'],['100%','#2a3a50']],
    },
  },
  {
    id: 'mountain-far-shadow',
    label: 'Distant mountain shadows',
    group: 'Mountains',
    fill: 'url(#gMtnFarShadow)',
    opacity: 1,
    d: 'M310,105 L370,140 L430,95 L490,130 L550,110 L610,145 L700,140 L700,280 L310,280 Z',
    grad: {
      type: 'linear', id: 'gMtnFarShadow',
      x1: 700, y1: 105, x2: 310, y2: 105,
      stops: [['0%','rgba(10,18,30,0.55)'],['100%','rgba(10,18,30,0)']],
    },
  },
  {
    id: 'mountain-snow-far',
    label: 'Snow caps (distant)',
    group: 'Mountains',
    fill: 'url(#gSnowFar)',
    opacity: 0.9,
    d: 'M178,120 L195,138 L212,122 L230,134 L248,121 L265,130 L250,155 L245,150 L230,140 L215,128 L200,144 L185,132 L170,148 Z M308,105 L324,120 L340,108 L355,118 L340,128 L325,130 L312,125 Z M428,95 L445,110 L462,97 L476,108 L490,130 L480,122 L465,103 L450,115 L435,105 Z',
    grad: {
      type: 'linear', id: 'gSnowFar',
      x1: 0, y1: 95, x2: 0, y2: 155,
      stops: [['0%','rgba(240,245,255,0.95)'],['100%','rgba(200,215,235,0.4)']],
    },
  },
  {
    id: 'mountain-near',
    label: 'Near mountains',
    group: 'Mountains',
    fill: 'url(#gMtnNear)',
    opacity: 1,
    d: 'M0,260 L80,185 L150,215 L210,175 L270,200 L320,165 L380,195 L440,155 L500,185 L560,170 L620,195 L680,175 L700,185 L700,310 L0,310 Z',
    grad: {
      type: 'linear', id: 'gMtnNear',
      x1: 0, y1: 155, x2: 0, y2: 310,
      stops: [['0%','#2d4a28'],['35%','#1e3518'],['70%','#162810'],['100%','#0e1c0a']],
    },
  },
  {
    id: 'mountain-near-shadow',
    label: 'Near mountain shadow side',
    group: 'Mountains',
    fill: 'url(#gMtnNearShadow)',
    opacity: 1,
    d: 'M440,155 L500,185 L560,170 L620,195 L680,175 L700,185 L700,310 L440,310 Z',
    grad: {
      type: 'linear', id: 'gMtnNearShadow',
      x1: 700, y1: 155, x2: 440, y2: 155,
      stops: [['0%','rgba(0,0,0,0.45)'],['100%','rgba(0,0,0,0)']],
    },
  },
  {
    id: 'treeline-far',
    label: 'Distant treeline',
    group: 'Forest',
    fill: 'url(#gTreeFar)',
    opacity: 1,
    d: 'M0,265 C15,250 25,255 35,248 C45,241 52,245 60,238 C70,231 78,235 88,228 C98,221 108,226 118,219 C128,212 135,217 145,212 C160,205 170,210 182,205 C195,200 205,205 215,200 C225,196 235,200 248,198 C260,195 272,198 285,196 C298,194 310,197 325,195 C340,193 355,196 368,194 C382,192 395,195 408,194 C420,193 432,196 445,195 C458,194 470,198 482,198 C495,198 507,200 520,202 C535,204 545,208 558,212 C572,217 582,222 595,225 C608,228 618,232 628,235 C640,238 655,242 665,246 C677,250 690,255 700,260 L700,285 L0,285 Z',
    grad: {
      type: 'linear', id: 'gTreeFar',
      x1: 0, y1: 195, x2: 0, y2: 285,
      stops: [['0%','#1a3015'],['100%','#0d1e0a']],
    },
  },
  {
    id: 'treeline-near',
    label: 'Near treeline',
    group: 'Forest',
    fill: 'url(#gTreeNear)',
    opacity: 1,
    d: 'M0,295 C8,272 18,268 28,260 C40,252 50,256 62,248 C74,240 84,244 96,236 C108,228 118,232 130,225 C143,217 153,221 165,215 C177,209 188,213 200,207 C212,201 222,205 235,200 C248,195 260,199 272,196 C285,193 297,197 310,195 C323,193 335,198 348,196 C360,194 373,198 385,197 C398,196 410,200 422,200 C435,200 447,203 460,205 C473,207 485,210 498,214 C510,218 522,222 535,227 C548,232 560,238 572,244 C585,250 597,256 610,262 C622,268 635,275 647,280 C660,285 675,290 688,294 L700,297 L700,320 L0,320 Z',
    grad: {
      type: 'linear', id: 'gTreeNear',
      x1: 0, y1: 195, x2: 0, y2: 320,
      stops: [['0%','#0f2210'],['50%','#0a1a08'],['100%','#060e05']],
    },
  },
  {
    id: 'lake-base',
    label: 'Lake water base',
    group: 'Lake',
    fill: 'url(#gLake)',
    opacity: 1,
    d: 'M0,295 C60,280 140,275 210,278 C280,281 350,285 420,282 C490,279 570,275 640,278 C670,280 690,285 700,290 L700,355 C680,360 640,365 590,362 C540,359 480,356 420,356 C360,356 295,358 235,360 C175,362 115,360 60,356 C30,354 12,350 0,348 Z',
    grad: {
      type: 'linear', id: 'gLake',
      x1: 0, y1: 275, x2: 0, y2: 365,
      stops: [['0%','#0d2235'],['40%','#0a1c2c'],['100%','#081520']],
    },
  },
  {
    id: 'lake-sky-reflection',
    label: 'Lake sky reflection',
    group: 'Lake',
    fill: 'url(#gLakeRefl)',
    opacity: 0.7,
    d: 'M0,295 C60,280 140,275 210,278 C280,281 350,285 420,282 C490,279 570,275 640,278 C670,280 690,285 700,290 L700,340 L0,340 Z',
    grad: {
      type: 'linear', id: 'gLakeRefl',
      x1: 0, y1: 275, x2: 0, y2: 340,
      stops: [['0%','rgba(26,58,110,0.7)'],['50%','rgba(194,107,32,0.25)'],['100%','rgba(194,107,32,0)']],
    },
  },
  {
    id: 'lake-sun-streak',
    label: 'Sunset streak on lake',
    group: 'Lake',
    fill: 'url(#gLakeSun)',
    opacity: 0.85,
    d: 'M330,295 C360,293 400,295 430,297 C455,299 470,303 465,308 C460,312 445,312 420,310 C395,308 360,306 335,304 C315,303 305,299 310,296 Z',
    grad: {
      type: 'radial', id: 'gLakeSun',
      cx: 400, cy: 304, r: 80,
      stops: [['0%','rgba(255,190,50,0.9)'],['50%','rgba(255,140,20,0.5)'],['100%','rgba(255,140,20,0)']],
    },
  },
  {
    id: 'lake-ripples',
    label: 'Lake ripple shimmer',
    group: 'Lake',
    fill: 'none',
    stroke: 'rgba(255,255,255,0.08)',
    strokeWidth: 0.5,
    opacity: 1,
    d: 'M50,310 Q175,305 300,310 Q425,315 550,310 Q625,306 680,310 M30,320 Q150,315 280,320 Q400,325 520,320 Q610,316 690,320 M10,330 Q130,325 260,330 Q380,335 500,330 Q595,326 700,330 M0,340 Q120,335 250,340 Q370,345 490,340 Q585,336 700,340',
    isStroke: true,
  },
  {
    id: 'foreground-bank',
    label: 'Foreground bank',
    group: 'Foreground',
    fill: 'url(#gBank)',
    opacity: 1,
    d: 'M0,348 C30,338 80,330 140,328 C200,326 265,328 330,330 C395,332 460,335 525,334 C590,333 640,336 680,338 C700,339 700,360 700,400 L0,400 Z',
    grad: {
      type: 'linear', id: 'gBank',
      x1: 0, y1: 328, x2: 0, y2: 400,
      stops: [['0%','#1a2e0a'],['30%','#142208'],['70%','#0d1806'],['100%','#080e04']],
    },
  },
  {
    id: 'foreground-grass',
    label: 'Grass blades foreground',
    group: 'Foreground',
    fill: 'url(#gGrass)',
    opacity: 1,
    d: 'M0,355 C5,340 8,330 12,335 C15,338 14,348 18,342 C22,335 24,325 28,330 C32,335 31,345 35,340 C39,333 41,323 46,328 C50,333 49,343 54,338 C58,331 61,320 66,325 C70,330 69,342 74,337 C78,330 82,318 88,323 C93,328 91,340 97,335 C102,328 106,316 112,321 C117,326 115,340 121,334 C126,327 130,314 136,320 C141,325 140,340 146,334 C151,327 156,313 162,319 C167,324 166,340 172,334 C177,327 182,312 188,318 C194,324 193,340 199,334 C204,327 210,311 216,318 C222,324 221,341 228,334 C234,327 240,310 246,317 C252,324 251,342 258,334 C264,327 271,309 277,317 C283,324 282,342 289,334 C295,327 302,308 308,316 C314,324 313,343 320,334 C326,326 334,306 340,315 C346,323 345,344 352,334 C358,325 366,304 372,313 C378,322 378,345 385,334 C391,323 400,301 406,311 C412,320 412,345 419,333 C425,321 435,297 441,308 C447,318 447,345 454,332 C460,319 470,293 476,305 C482,316 483,344 490,330 C497,317 507,289 513,301 C519,313 520,343 527,328 C534,313 545,283 552,296 C558,309 559,340 566,325 C573,309 585,278 592,291 C598,304 600,336 607,320 C614,305 626,272 633,286 C640,299 641,333 648,316 C655,300 668,265 675,279 C681,293 682,328 689,312 C695,296 700,268 700,280 L700,400 L0,400 Z',
    grad: {
      type: 'linear', id: 'gGrass',
      x1: 0, y1: 265, x2: 0, y2: 400,
      stops: [['0%','#2a4418'],['40%','#1c3010'],['80%','#101e08'],['100%','#080e04']],
    },
  },
  {
    id: 'foreground-shadow',
    label: 'Foreground shadow',
    group: 'Foreground',
    fill: 'url(#gFgShadow)',
    opacity: 1,
    d: 'M0,370 H700 V400 H0 Z',
    grad: {
      type: 'linear', id: 'gFgShadow',
      x1: 0, y1: 370, x2: 0, y2: 400,
      stops: [['0%','rgba(0,0,0,0)'],['100%','rgba(0,0,0,0.7)']],
    },
  },
  {
    id: 'mountain-reflection',
    label: 'Mountain reflection in lake',
    group: 'Lake',
    fill: 'url(#gMtnRefl)',
    opacity: 0.45,
    d: 'M60,298 C100,310 160,318 220,320 C280,322 340,320 400,318 C460,316 510,314 555,316 C585,317 610,315 630,312 L640,298 C610,302 570,308 530,310 C490,312 440,312 395,312 C350,312 300,310 255,308 C210,306 165,302 120,298 Z',
    grad: {
      type: 'linear', id: 'gMtnRefl',
      x1: 0, y1: 298, x2: 0, y2: 322,
      stops: [['0%','rgba(45,74,40,0.6)'],['100%','rgba(45,74,40,0)']],
    },
  },
  {
    id: 'haze-atmosphere',
    label: 'Atmospheric haze',
    group: 'Atmosphere',
    fill: 'url(#gHaze)',
    opacity: 1,
    d: 'M0,220 H700 V300 H0 Z',
    grad: {
      type: 'linear', id: 'gHaze',
      x1: 0, y1: 220, x2: 0, y2: 300,
      stops: [['0%','rgba(100,130,180,0)'],['50%','rgba(100,130,180,0.12)'],['100%','rgba(100,130,180,0)']],
    },
  },
  {
    id: 'vignette',
    label: 'Vignette overlay',
    group: 'Atmosphere',
    fill: 'url(#gVignette)',
    opacity: 1,
    d: 'M0,0 H700 V400 H0 Z',
    grad: {
      type: 'radial', id: 'gVignette',
      cx: 350, cy: 200, r: 380,
      stops: [['0%','rgba(0,0,0,0)'],['70%','rgba(0,0,0,0)'],['100%','rgba(0,0,0,0.65)']],
    },
  },
];

// ─── State ─────────────────────────────────────────────────────────────────
let buildCount = SCENE_LAYERS.length;
let isolateMode = false;
let animTimer = null;
// Per-layer state: visibility and opacity
const layerState = SCENE_LAYERS.map(() => ({ visible: true, opacity: 1 }));

// ─── DOM ────────────────────────────────────────────────────────────────────
const svg = document.getElementById('scene-svg');
const defsEl = document.getElementById('scene-defs');
const rootEl = document.getElementById('scene-root');
const buildSlider = document.getElementById('build-slider');
const buildLabel = document.getElementById('build-label');
const explorerEl = document.getElementById('layer-explorer');

// ─── Build Gradients ────────────────────────────────────────────────────────
function createGradient(def) {
  const ns = 'http://www.w3.org/2000/svg';
  let g;
  if (def.type === 'radial') {
    g = document.createElementNS(ns, 'radialGradient');
    g.setAttribute('id', def.id);
    g.setAttribute('gradientUnits', 'userSpaceOnUse');
    g.setAttribute('cx', def.cx);
    g.setAttribute('cy', def.cy);
    g.setAttribute('r', def.r);
  } else {
    g = document.createElementNS(ns, 'linearGradient');
    g.setAttribute('id', def.id);
    g.setAttribute('gradientUnits', 'userSpaceOnUse');
    g.setAttribute('x1', def.x1);
    g.setAttribute('y1', def.y1);
    g.setAttribute('x2', def.x2);
    g.setAttribute('y2', def.y2);
  }
  def.stops.forEach(([offset, color]) => {
    const s = document.createElementNS(ns, 'stop');
    s.setAttribute('offset', offset);
    s.setAttribute('stop-color', color);
    g.appendChild(s);
  });
  return g;
}

// ─── Build Scene Elements ──────────────────────────────────────────────────
function buildScene() {
  SCENE_LAYERS.forEach((layer, index) => {
    // Add gradient definition
    if (layer.grad) {
      defsEl.appendChild(createGradient(layer.grad));
    }

    // Create path element
    const ns = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(ns, 'path');
    el.setAttribute('d', layer.d);
    el.setAttribute('data-index', index);

    if (layer.isStroke) {
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke', layer.stroke);
      el.setAttribute('stroke-width', layer.strokeWidth);
    } else {
      el.setAttribute('fill', layer.fill);
    }
    el.setAttribute('opacity', layer.opacity);

    rootEl.appendChild(el);
  });

  buildSlider.max = SCENE_LAYERS.length;
  buildSlider.value = SCENE_LAYERS.length;
  buildLabel.textContent = `${SCENE_LAYERS.length} / ${SCENE_LAYERS.length}`;

  buildExplorer();
  applyLayerStates();
}

// ─── Layer Explorer UI ─────────────────────────────────────────────────────
function buildExplorer() {
  explorerEl.innerHTML = '';
  SCENE_LAYERS.forEach((layer, index) => {
    const row = document.createElement('div');
    row.className = 'layer-row';
    row.dataset.index = index;

    const toggle = document.createElement('div');
    toggle.className = 'layer-toggle on';
    toggle.textContent = '✓';
    toggle.title = 'Toggle visibility';
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      layerState[index].visible = !layerState[index].visible;
      toggle.classList.toggle('on', layerState[index].visible);
      toggle.textContent = layerState[index].visible ? '✓' : '';
      applyLayerStates();
    });

    const lbl = document.createElement('div');
    lbl.className = 'layer-label';
    lbl.textContent = layer.label;

    const opSlider = document.createElement('input');
    opSlider.type = 'range';
    opSlider.className = 'layer-opacity-mini';
    opSlider.min = 0;
    opSlider.max = 1;
    opSlider.step = 0.05;
    opSlider.value = layer.opacity;
    opSlider.title = 'Opacity';
    opSlider.addEventListener('input', () => {
      layerState[index].opacity = parseFloat(opSlider.value);
      opVal.textContent = Math.round(layerState[index].opacity * 100);
      applyLayerStates();
    });

    const opVal = document.createElement('div');
    opVal.className = 'opacity-val';
    opVal.textContent = Math.round(layer.opacity * 100);

    row.appendChild(toggle);
    row.appendChild(lbl);
    row.appendChild(opSlider);
    row.appendChild(opVal);
    explorerEl.appendChild(row);
  });
}

// ─── Apply Visibility / Opacity ───────────────────────────────────────────
function applyLayerStates() {
  const paths = rootEl.querySelectorAll('path[data-index]');
  const rows = explorerEl.querySelectorAll('.layer-row');

  paths.forEach((el) => {
    const i = parseInt(el.getAttribute('data-index'), 10);
    const inBuild = i < buildCount;
    const st = layerState[i];

    if (!inBuild) {
      el.style.display = 'none';
      rows[i] && rows[i].classList.remove('build-active');
    } else {
      el.style.display = st.visible ? '' : 'none';
      el.setAttribute('opacity', st.opacity);
      rows[i] && rows[i].classList.toggle('build-active', i === buildCount - 1);
    }
  });

  // Scroll active row into view
  const activeRow = explorerEl.querySelector('.layer-row.build-active');
  if (activeRow) activeRow.scrollIntoView({ block: 'nearest' });
}

// ─── Build Animation ───────────────────────────────────────────────────────
function animateBuild() {
  const btn = document.getElementById('btn-animate');
  if (animTimer) {
    clearInterval(animTimer);
    animTimer = null;
    btn.textContent = 'Animate';
    return;
  }
  buildCount = 0;
  buildSlider.value = 0;
  buildLabel.textContent = `0 / ${SCENE_LAYERS.length}`;
  applyLayerStates();
  btn.textContent = 'Pause';

  animTimer = setInterval(() => {
    if (buildCount >= SCENE_LAYERS.length) {
      clearInterval(animTimer);
      animTimer = null;
      btn.textContent = 'Animate';
      return;
    }
    buildCount++;
    buildSlider.value = buildCount;
    buildLabel.textContent = `${buildCount} / ${SCENE_LAYERS.length}`;
    applyLayerStates();
  }, 280);
}

// ─── Isolate Mode ─────────────────────────────────────────────────────────
function toggleIsolate() {
  isolateMode = !isolateMode;
  document.getElementById('btn-isolate').classList.toggle('active', isolateMode);

  if (isolateMode) {
    // Show only the build-active layer
    SCENE_LAYERS.forEach((_, i) => {
      layerState[i].visible = (i === buildCount - 1);
    });
  } else {
    SCENE_LAYERS.forEach((_, i) => {
      layerState[i].visible = true;
    });
  }
  // Rebuild explorer toggles
  const toggles = explorerEl.querySelectorAll('.layer-toggle');
  toggles.forEach((t, i) => {
    t.classList.toggle('on', layerState[i].visible);
    t.textContent = layerState[i].visible ? '✓' : '';
  });
  applyLayerStates();
}

// ─── Reset Opacity ────────────────────────────────────────────────────────
function resetOpacity() {
  SCENE_LAYERS.forEach((layer, i) => {
    layerState[i].opacity = layer.opacity;
  });
  const opSliders = explorerEl.querySelectorAll('.layer-opacity-mini');
  const opVals = explorerEl.querySelectorAll('.opacity-val');
  opSliders.forEach((s, i) => {
    s.value = SCENE_LAYERS[i].opacity;
    opVals[i].textContent = Math.round(SCENE_LAYERS[i].opacity * 100);
  });
  applyLayerStates();
}

// ─── Event Listeners ──────────────────────────────────────────────────────
buildSlider.addEventListener('input', () => {
  buildCount = parseInt(buildSlider.value, 10);
  buildLabel.textContent = `${buildCount} / ${SCENE_LAYERS.length}`;
  if (isolateMode) {
    SCENE_LAYERS.forEach((_, i) => { layerState[i].visible = (i === buildCount - 1); });
    const toggles = explorerEl.querySelectorAll('.layer-toggle');
    toggles.forEach((t, i) => {
      t.classList.toggle('on', layerState[i].visible);
      t.textContent = layerState[i].visible ? '✓' : '';
    });
  }
  applyLayerStates();
});

document.getElementById('btn-animate').addEventListener('click', animateBuild);
document.getElementById('btn-show-all').addEventListener('click', () => {
  buildCount = SCENE_LAYERS.length;
  buildSlider.value = buildCount;
  buildLabel.textContent = `${buildCount} / ${SCENE_LAYERS.length}`;
  SCENE_LAYERS.forEach((_, i) => { layerState[i].visible = true; });
  const toggles = explorerEl.querySelectorAll('.layer-toggle');
  toggles.forEach((t) => { t.classList.add('on'); t.textContent = '✓'; });
  applyLayerStates();
});
document.getElementById('btn-isolate').addEventListener('click', toggleIsolate);
document.getElementById('btn-reset-op').addEventListener('click', resetOpacity);

// ─── Boot ──────────────────────────────────────────────────────────────────
buildScene();

initDemo({
  onSkinChange(skin, variables) {},
  onCodeUpdate(code) {},
});
