import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── DOM refs ──────────────────────────────────────────────────────────────────

const motionSvg   = document.getElementById('motion-svg');
const trackPath   = document.getElementById('track-path');
const ridersGroup = document.getElementById('riders-group');
const motionCode  = document.getElementById('motion-code');
const pathDisplay = document.getElementById('path-display');
const speedSlider = document.getElementById('speed');
const speedVal    = document.getElementById('speed-val');
const calcModeSel = document.getElementById('calc-mode');
const rotateBtn   = document.getElementById('rotate-btn');
const drawBtn     = document.getElementById('draw-btn');
const clearDrawBtn = document.getElementById('clear-draw-btn');
const previewPanel = document.getElementById('preview-panel');
const drawHint    = document.getElementById('draw-hint');
const svgWrap     = document.getElementById('svg-wrap');

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  pathD: '',
  riderCount: 1,
  duration: 8,
  calcMode: 'linear',
  autoRotate: true,
  objShape: 'rocket',
  drawMode: false,
  drawPoints: [],
};

// ── Preset paths (viewBox 640x320) ───────────────────────────────────────────

const PRESETS = {
  figure8: 'M320,160 C420,80 520,80 520,160 C520,240 420,240 320,160 C220,80 120,80 120,160 C120,240 220,240 320,160 Z',
  coaster: 'M80,240 C80,240 140,60 200,120 C260,180 300,40 380,80 C460,120 480,200 520,160 C560,120 580,200 560,240 L80,240 Z',
  spiral:  buildSpiral(),
  orbit:   'M320,160 m-200,0 a200,80 0 1,0 400,0 a200,80 0 1,0 -400,0',
};

function buildSpiral() {
  const pts = [];
  const cx = 320, cy = 160;
  for (let i = 0; i <= 720; i += 15) {
    const angle = (i * Math.PI) / 180;
    const r = 10 + (i / 720) * 130;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    pts.push(i === 0 ? `M${x.toFixed(1)},${y.toFixed(1)}` : `L${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

// ── Shape builders ────────────────────────────────────────────────────────────

const NS = 'http://www.w3.org/2000/svg';

function makeRocket() {
  // Rocket facing right (positive x = forward)
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('transform', 'translate(-14,-10)');
  // Body
  const body = document.createElementNS(NS, 'ellipse');
  body.setAttribute('cx', '14'); body.setAttribute('cy', '10');
  body.setAttribute('rx', '14'); body.setAttribute('ry', '7');
  body.setAttribute('fill', '#00d4ff');
  // Nose
  const nose = document.createElementNS(NS, 'path');
  nose.setAttribute('d', 'M28,10 L38,10');
  nose.setAttribute('stroke', '#fff'); nose.setAttribute('stroke-width', '2');
  // Flame
  const flame = document.createElementNS(NS, 'path');
  flame.setAttribute('d', 'M0,10 L-8,6 L-6,10 L-8,14 Z');
  flame.setAttribute('fill', '#ff8844');
  // Fin
  const fin = document.createElementNS(NS, 'path');
  fin.setAttribute('d', 'M4,10 L0,18 L8,10 Z');
  fin.setAttribute('fill', '#0099bb');
  g.appendChild(flame);
  g.appendChild(body);
  g.appendChild(nose);
  g.appendChild(fin);
  return g;
}

function makeCar() {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('transform', 'translate(-18,-8)');
  // Body
  const bod = document.createElementNS(NS, 'rect');
  bod.setAttribute('x', '2'); bod.setAttribute('y', '2');
  bod.setAttribute('width', '32'); bod.setAttribute('height', '12');
  bod.setAttribute('rx', '4'); bod.setAttribute('fill', '#ff4477');
  // Roof
  const roof = document.createElementNS(NS, 'rect');
  roof.setAttribute('x', '8'); roof.setAttribute('y', '-4');
  roof.setAttribute('width', '20'); roof.setAttribute('height', '8');
  roof.setAttribute('rx', '3'); roof.setAttribute('fill', '#cc2255');
  // Wheels
  for (const [cx] of [[8], [28]]) {
    const w = document.createElementNS(NS, 'circle');
    w.setAttribute('cx', cx); w.setAttribute('cy', '15');
    w.setAttribute('r', '5'); w.setAttribute('fill', '#333');
    const wr = document.createElementNS(NS, 'circle');
    wr.setAttribute('cx', cx); wr.setAttribute('cy', '15');
    wr.setAttribute('r', '2.5'); wr.setAttribute('fill', '#aaa');
    g.appendChild(w); g.appendChild(wr);
  }
  g.appendChild(bod); g.appendChild(roof);
  return g;
}

function makeBall() {
  const g = document.createElementNS(NS, 'g');
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('r', '12'); c.setAttribute('fill', '#44ff88');
  const shine = document.createElementNS(NS, 'circle');
  shine.setAttribute('cx', '-4'); shine.setAttribute('cy', '-4');
  shine.setAttribute('r', '4'); shine.setAttribute('fill', 'rgba(255,255,255,0.4)');
  g.appendChild(c); g.appendChild(shine);
  return g;
}

function makeArrow() {
  const g = document.createElementNS(NS, 'g');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', 'M-14,0 L6,0 M6,0 L0,-6 M6,0 L0,6');
  p.setAttribute('stroke', '#f6c90e'); p.setAttribute('stroke-width', '3');
  p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round');
  g.appendChild(p);
  return g;
}

function makeShape(type) {
  switch (type) {
    case 'rocket': return makeRocket();
    case 'car':    return makeCar();
    case 'ball':   return makeBall();
    case 'arrow':  return makeArrow();
    default:       return makeRocket();
  }
}

// Rider colors
const RIDER_COLORS = ['#00d4ff', '#ff4477', '#44ff88', '#f6c90e'];

// ── Build / rebuild riders ────────────────────────────────────────────────────

function buildRiders() {
  ridersGroup.innerHTML = '';

  if (!state.pathD) return;

  for (let i = 0; i < state.riderCount; i++) {
    const riderG = document.createElementNS(NS, 'g');

    const shape = makeShape(state.objShape);
    // Tint by CSS filter for extra riders
    if (i > 0) {
      riderG.style.filter = `hue-rotate(${i * 90}deg)`;
    }
    riderG.appendChild(shape);

    // offset: distribute riders evenly around the path
    const offset = i / state.riderCount;
    const keyPoints = `${offset};${Math.min(offset + 1, 1)};${offset}`.replace(/(\d+\.\d{3})\d*/g, '$1');

    const anim = document.createElementNS(NS, 'animateMotion');
    anim.setAttribute('dur', `${state.duration}s`);
    anim.setAttribute('repeatCount', 'indefinite');
    anim.setAttribute('rotate', state.autoRotate ? 'auto' : '0');

    const calcModeVal = state.calcMode === 'spline' ? 'spline' : state.calcMode;
    anim.setAttribute('calcMode', calcModeVal);

    if (state.calcMode === 'spline') {
      anim.setAttribute('keySplines', '0.42 0 0.58 1');
    }

    if (state.riderCount > 1) {
      // Use keyPoints/keyTimes to offset each rider
      const start = (i / state.riderCount).toFixed(3);
      const end   = ((i / state.riderCount) + 1).toFixed(3);
      anim.setAttribute('keyPoints', `${start};1;0;${start}`);
      anim.setAttribute('keyTimes',  '0;0.5;0.5;1');
      anim.setAttribute('calcMode', 'linear');
    }

    // Use mpath referencing the track
    const mpath = document.createElementNS(NS, 'mpath');
    mpath.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#track-path');
    anim.appendChild(mpath);
    riderG.appendChild(anim);
    ridersGroup.appendChild(riderG);
  }

  updateCode();
}

// ── Code display ──────────────────────────────────────────────────────────────

function hl(tag, attrs, selfClose = true, indent = '') {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) => `<span class="tok-attr">${k}</span><span class="tok-punct">=</span><span class="tok-val">"${v}"</span>`)
    .join(`\n${indent}  `);
  const close = selfClose ? '/>' : '>';
  return `<span class="tok-punct">&lt;</span><span class="tok-tag">${tag}</span>\n${indent}  ${attrStr}<span class="tok-punct">${close}</span>`;
}

function updateCode() {
  if (!state.pathD) {
    motionCode.innerHTML = '<span class="tok-cmt"><!-- No path defined yet --></span>';
    return;
  }

  const shortPath = state.pathD.length > 60
    ? state.pathD.slice(0, 57) + '...'
    : state.pathD;

  const pathTag = hl('path', { id: 'track', fill: 'none', stroke: '...', d: shortPath });
  const animTag = hl('animateMotion', {
    dur: `${state.duration}s`,
    repeatCount: 'indefinite',
    rotate: state.autoRotate ? 'auto' : '0',
    calcMode: state.calcMode,
  }, false, '  ');

  const mpathTag = `  <span class="tok-punct">&lt;</span><span class="tok-tag">mpath</span> <span class="tok-attr">href</span><span class="tok-punct">=</span><span class="tok-val">"#track"</span><span class="tok-punct">/&gt;</span>`;

  motionCode.innerHTML =
    `<span class="tok-cmt">&lt;!-- The track --&gt;</span>\n${pathTag}\n\n` +
    `<span class="tok-cmt">&lt;!-- The rider --&gt;</span>\n` +
    `<span class="tok-punct">&lt;</span><span class="tok-tag">g</span><span class="tok-punct">&gt;</span>\n` +
    `  <span class="tok-cmt">&lt;!-- ...shape... --&gt;</span>\n` +
    `  ${animTag}\n` +
    `${mpathTag}\n` +
    `  <span class="tok-punct">&lt;/</span><span class="tok-tag">animateMotion</span><span class="tok-punct">&gt;</span>\n` +
    `<span class="tok-punct">&lt;/</span><span class="tok-tag">g</span><span class="tok-punct">&gt;</span>`;
}

// ── Apply path ────────────────────────────────────────────────────────────────

function setPath(d) {
  state.pathD = d;
  trackPath.setAttribute('d', d);
  pathDisplay.textContent = d.length > 80 ? d.slice(0, 77) + '...' : d;
  buildRiders();
}

// ── Draw mode ─────────────────────────────────────────────────────────────────

let drawPoints = [];
let drawPolyline = null;

function getSvgPoint(e) {
  const rect = motionSvg.getBoundingClientRect();
  const scaleX = 640 / rect.width;
  const scaleY = 320 / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY,
  };
}

function buildDrawnPath() {
  if (drawPoints.length < 2) return '';
  const first = drawPoints[0];
  const pts = drawPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  return pts.join(' ');
}

function updateDrawPolyline() {
  if (!drawPolyline) {
    drawPolyline = document.createElementNS(NS, 'polyline');
    drawPolyline.setAttribute('fill', 'none');
    drawPolyline.setAttribute('stroke', 'rgba(0,212,255,0.6)');
    drawPolyline.setAttribute('stroke-width', '2');
    motionSvg.appendChild(drawPolyline);
  }
  const pts = drawPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  drawPolyline.setAttribute('points', pts);
}

function enterDrawMode() {
  state.drawMode = true;
  drawPoints = [];
  if (drawPolyline) { drawPolyline.remove(); drawPolyline = null; }
  ridersGroup.innerHTML = '';
  trackPath.setAttribute('d', '');
  previewPanel.classList.add('draw-mode');
  drawBtn.classList.add('active');
  clearDrawBtn.style.display = 'inline-block';
}

function exitDrawMode() {
  state.drawMode = false;
  previewPanel.classList.remove('draw-mode');
  drawBtn.classList.remove('active');
  clearDrawBtn.style.display = 'none';

  if (drawPoints.length >= 2) {
    const d = buildDrawnPath();
    if (drawPolyline) { drawPolyline.remove(); drawPolyline = null; }
    setPath(d);
  }
}

svgWrap.addEventListener('click', (e) => {
  if (!state.drawMode) return;
  const pt = getSvgPoint(e);
  drawPoints.push(pt);

  // Add a dot marker
  const dot = document.createElementNS(NS, 'circle');
  dot.setAttribute('cx', pt.x.toFixed(1));
  dot.setAttribute('cy', pt.y.toFixed(1));
  dot.setAttribute('r', '3');
  dot.setAttribute('fill', 'rgba(0,212,255,0.8)');
  dot.classList.add('draw-dot');
  motionSvg.appendChild(dot);

  updateDrawPolyline();
});

svgWrap.addEventListener('dblclick', (e) => {
  if (!state.drawMode) return;
  e.preventDefault();
  // Remove the last point that was added by the click event preceding dblclick
  drawPoints.pop();
  const dots = motionSvg.querySelectorAll('.draw-dot');
  if (dots.length) dots[dots.length - 1].remove();
  updateDrawPolyline();
  exitDrawMode();
});

drawBtn.addEventListener('click', () => {
  if (state.drawMode) {
    exitDrawMode();
  } else {
    enterDrawMode();
  }
});

clearDrawBtn.addEventListener('click', () => {
  drawPoints = [];
  if (drawPolyline) { drawPolyline.remove(); drawPolyline = null; }
  motionSvg.querySelectorAll('.draw-dot').forEach((d) => d.remove());
  state.pathD = '';
  trackPath.setAttribute('d', '');
  ridersGroup.innerHTML = '';
  pathDisplay.textContent = '';
  motionCode.innerHTML = '<span class="tok-cmt"><!-- No path defined yet --></span>';
});

// ── Controls ──────────────────────────────────────────────────────────────────

speedSlider.addEventListener('input', (e) => {
  state.duration = Number(e.target.value);
  speedVal.textContent = `${state.duration}s`;
  buildRiders();
});

calcModeSel.addEventListener('change', (e) => {
  state.calcMode = e.target.value;
  buildRiders();
});

rotateBtn.addEventListener('click', () => {
  state.autoRotate = !state.autoRotate;
  rotateBtn.textContent = state.autoRotate ? 'On' : 'Off';
  rotateBtn.classList.toggle('on', state.autoRotate);
  buildRiders();
});

document.querySelectorAll('.count-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    state.riderCount = Number(chip.dataset.count);
    document.querySelectorAll('.count-chip').forEach((c) => c.classList.toggle('active', c === chip));
    buildRiders();
  });
});

document.getElementById('obj-shape').addEventListener('change', (e) => {
  state.objShape = e.target.value;
  buildRiders();
});

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.drawMode) exitDrawMode();
    const d = PRESETS[btn.dataset.preset];
    if (!d) return;
    // Clear draw dots
    motionSvg.querySelectorAll('.draw-dot').forEach((d) => d.remove());
    if (drawPolyline) { drawPolyline.remove(); drawPolyline = null; }
    setPath(d);
    document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

// ── Init ──────────────────────────────────────────────────────────────────────

setPath(PRESETS.figure8);
