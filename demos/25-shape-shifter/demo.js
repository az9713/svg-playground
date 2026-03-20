import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Shape definitions (normalized to N_POINTS points each) ────────────────────
// All shapes are defined as arrays of [x, y] in a 200x200 bounding box,
// centered at (0,0). They will be translated to (180, 140) in the SVG.

const N_POINTS = 64; // All shapes normalized to this many points

function circlePoints(n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    pts.push([Math.cos(angle) * 100, Math.sin(angle) * 100]);
  }
  return pts;
}

function starPoints(n, outerR = 100, innerR = 42, spikes = 5) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    // Map index to star shape
    const spikeAngle = (2 * Math.PI * i * spikes) / n - Math.PI / 2;
    const frac = (i % (n / spikes)) / (n / spikes);
    const r = frac < 0.5
      ? outerR + (innerR - outerR) * (frac * 2)
      : innerR + (outerR - innerR) * ((frac - 0.5) * 2);
    pts.push([Math.cos(spikeAngle) * r, Math.sin(spikeAngle) * r]);
  }
  return pts;
}

function heartPoints(n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    // Heart curve parametric equations
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([x * 5.8, y * 5.8]);
  }
  return pts;
}

function arrowPoints(n) {
  // Arrow pointing right
  const template = [
    [0, -40], [60, -40], [60, -80], [100, 0], [60, 80], [60, 40], [0, 40],
  ];
  return resamplePolygon(template, n);
}

function catPoints(n) {
  // Simple cat silhouette (stylized)
  const template = [
    [0, -95],   // top center
    [-10, -90],
    [-35, -95], // left ear outer
    [-45, -75], // left ear inner
    [-60, -65], // left cheek
    [-80, -30],
    [-85, 10],
    [-75, 40],
    [-50, 60],
    [-20, 75],
    [0, 78],
    [20, 75],
    [50, 60],
    [75, 40],
    [85, 10],
    [80, -30],
    [60, -65],  // right cheek
    [45, -75],  // right ear inner
    [35, -95],  // right ear outer
    [10, -90],
  ];
  return resamplePolygon(template, n);
}

function lightningPoints(n) {
  const template = [
    [20, -100],
    [-10, -10],
    [30, -10],
    [-20, 100],
    [10, 20],
    [-30, 20],
    [20, -100],
  ];
  return resamplePolygon(template, n);
}

// Resample a polygon to N evenly-spaced points
function resamplePolygon(pts, n) {
  // Close the polygon
  const closed = [...pts, pts[0]];

  // Compute total perimeter
  let totalLen = 0;
  const segments = [];
  for (let i = 0; i < closed.length - 1; i++) {
    const dx = closed[i + 1][0] - closed[i][0];
    const dy = closed[i + 1][1] - closed[i][1];
    const len = Math.sqrt(dx * dx + dy * dy);
    segments.push({ from: closed[i], to: closed[i + 1], len });
    totalLen += len;
  }

  const result = [];
  const stepLen = totalLen / n;
  let accumulated = 0;
  let segIdx = 0;
  let segPos = 0;

  for (let i = 0; i < n; i++) {
    const target = i * stepLen;
    while (segIdx < segments.length - 1 && accumulated + segments[segIdx].len < target) {
      accumulated += segments[segIdx].len;
      segIdx++;
      segPos = 0;
    }
    const seg = segments[segIdx];
    if (!seg) break;
    const t = seg.len > 0 ? (target - accumulated) / seg.len : 0;
    result.push([
      seg.from[0] + (seg.to[0] - seg.from[0]) * t,
      seg.from[1] + (seg.to[1] - seg.from[1]) * t,
    ]);
  }
  return result;
}

// ── Shape registry ────────────────────────────────────────────────────────────

const SHAPES = {
  circle:    { label: 'Circle',    pts: () => circlePoints(N_POINTS) },
  star:      { label: 'Star',      pts: () => starPoints(N_POINTS) },
  heart:     { label: 'Heart',     pts: () => heartPoints(N_POINTS) },
  arrow:     { label: 'Arrow',     pts: () => arrowPoints(N_POINTS) },
  cat:       { label: 'Cat',       pts: () => catPoints(N_POINTS) },
  lightning: { label: 'Lightning', pts: () => lightningPoints(N_POINTS) },
};

const SHAPE_KEYS = Object.keys(SHAPES);

// ── Convert point array to SVG path d string ──────────────────────────────────

const CX = 180, CY = 140; // Center in SVG viewBox

function pointsToPath(pts) {
  if (!pts || pts.length < 2) return '';
  const first = pts[0];
  const parts = [`M${(CX + first[0]).toFixed(2)},${(CY + first[1]).toFixed(2)}`];
  for (let i = 1; i < pts.length; i++) {
    parts.push(`L${(CX + pts[i][0]).toFixed(2)},${(CY + pts[i][1]).toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

// ── Interpolate between two point arrays ──────────────────────────────────────

function interpolatePoints(a, b, t) {
  const result = [];
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    result.push([
      a[i][0] + (b[i][0] - a[i][0]) * t,
      a[i][1] + (b[i][1] - a[i][1]) * t,
    ]);
  }
  return result;
}

// ── Easing functions ──────────────────────────────────────────────────────────

function applyEasing(t, type) {
  switch (type) {
    case 'linear':     return t;
    case 'ease':       return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    case 'ease-in':    return t * t * t;
    case 'ease-out':   return 1 - Math.pow(1 - t, 3);
    case 'ease-in-out':return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    case 'bounce': {
      if (t < 1 / 2.75) return 7.5625 * t * t;
      if (t < 2 / 2.75) { t -= 1.5 / 2.75; return 7.5625 * t * t + 0.75; }
      if (t < 2.5 / 2.75) { t -= 2.25 / 2.75; return 7.5625 * t * t + 0.9375; }
      t -= 2.625 / 2.75; return 7.5625 * t * t + 0.984375;
    }
    default: return t;
  }
}

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  fromShape: 'circle',
  toShape:   'star',
  duration:  2.0,
  easing:    'ease',
  playing:   true,
  reversed:  false,
  mode:      'js',   // 'js' | 'smil'
  fillStyle: 'gradient',
  strokeWidth: 0,
  frameCount: 7,
  progress:  0,      // 0..1
};

// ── DOM refs ──────────────────────────────────────────────────────────────────

const morphPath    = document.getElementById('morph-path');
const morphSvg     = document.getElementById('morph-svg');
const playBtn      = document.getElementById('play-btn');
const reverseBtn   = document.getElementById('reverse-btn');
const swapBtn      = document.getElementById('swap-btn');
const speedSlider  = document.getElementById('speed');
const speedVal     = document.getElementById('speed-val');
const easingSel    = document.getElementById('easing');
const modeJsBtn    = document.getElementById('mode-js');
const modeSmilBtn  = document.getElementById('mode-smil');
const fillSel      = document.getElementById('fill-style');
const strokeSlider = document.getElementById('stroke-width');
const strokeVal    = document.getElementById('stroke-val');
const frameCountSlider = document.getElementById('frame-count');
const frameCountVal    = document.getElementById('frame-count-val');
const scrubSlider  = document.getElementById('scrub');
const scrubVal     = document.getElementById('scrub-val');
const framesRow    = document.getElementById('frames-row');
const morphCode    = document.getElementById('morph-code');
const fromChips    = document.getElementById('from-chips');
const toChips      = document.getElementById('to-chips');

// ── Build shape chips ─────────────────────────────────────────────────────────

function buildChips() {
  fromChips.innerHTML = '';
  toChips.innerHTML   = '';

  for (const key of SHAPE_KEYS) {
    const label = SHAPES[key].label;

    const fc = document.createElement('button');
    fc.className = 'shape-chip from' + (key === state.fromShape ? ' active' : '');
    fc.dataset.shape = key;
    fc.innerHTML = `<span class="chip-dot"></span>${label}`;
    fc.addEventListener('click', () => {
      if (state.mode === 'smil') switchToJs();
      state.fromShape = key;
      refreshFromChips();
      rebuildFrames();
      updateCode();
    });
    fromChips.appendChild(fc);

    const tc = document.createElement('button');
    tc.className = 'shape-chip to' + (key === state.toShape ? ' active' : '');
    tc.dataset.shape = key;
    tc.innerHTML = `<span class="chip-dot"></span>${label}`;
    tc.addEventListener('click', () => {
      if (state.mode === 'smil') switchToJs();
      state.toShape = key;
      refreshToChips();
      rebuildFrames();
      updateCode();
    });
    toChips.appendChild(tc);
  }
}

function refreshFromChips() {
  fromChips.querySelectorAll('.shape-chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.shape === state.fromShape);
  });
}

function refreshToChips() {
  toChips.querySelectorAll('.shape-chip').forEach((c) => {
    c.classList.toggle('active', c.dataset.shape === state.toShape);
  });
}

// ── Animation loop (JS mode) ──────────────────────────────────────────────────

let animId = null;
let lastTime = null;
let animProgress = 0; // 0..1, then 1..0 for ping-pong

function tick(ts) {
  if (!state.playing || state.mode !== 'js') return;

  if (lastTime === null) lastTime = ts;
  const dt = (ts - lastTime) / 1000;
  lastTime = ts;

  const speed = 1 / state.duration;
  if (state.reversed) {
    animProgress -= dt * speed;
    if (animProgress <= 0) { animProgress = 0; state.reversed = false; }
  } else {
    animProgress += dt * speed;
    if (animProgress >= 1) { animProgress = 1; state.reversed = true; }
  }

  state.progress = animProgress;
  renderProgress(state.progress);

  // Keep scrub slider in sync
  scrubSlider.value = Math.round(state.progress * 100);
  scrubVal.textContent = `${Math.round(state.progress * 100)}%`;

  animId = requestAnimationFrame(tick);
}

function startAnim() {
  if (animId) cancelAnimationFrame(animId);
  lastTime = null;
  animId = requestAnimationFrame(tick);
}

function stopAnim() {
  if (animId) cancelAnimationFrame(animId);
  animId = null;
  lastTime = null;
}

function renderProgress(t) {
  const easedT = applyEasing(t, state.easing);
  const fromPts = SHAPES[state.fromShape].pts();
  const toPts   = SHAPES[state.toShape].pts();
  const interp  = interpolatePoints(fromPts, toPts, easedT);
  morphPath.setAttribute('d', pointsToPath(interp));
  applyFill();
}

// ── SMIL mode ─────────────────────────────────────────────────────────────────

function buildSmilAnimation() {
  // Remove existing animate elements
  morphPath.querySelectorAll('animate').forEach((a) => a.remove());

  const fromPts = SHAPES[state.fromShape].pts();
  const toPts   = SHAPES[state.toShape].pts();

  const fromD = pointsToPath(fromPts);
  const toD   = pointsToPath(toPts);

  const anim = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
  anim.setAttribute('attributeName', 'd');
  anim.setAttribute('values', `${fromD};${toD};${fromD}`);
  anim.setAttribute('dur', `${state.duration * 2}s`);
  anim.setAttribute('repeatCount', 'indefinite');

  // Map easing to calcMode / keySplines
  if (state.easing === 'linear') {
    anim.setAttribute('calcMode', 'linear');
  } else {
    anim.setAttribute('calcMode', 'spline');
    const spline = easingToSpline(state.easing);
    anim.setAttribute('keySplines', `${spline};${spline}`);
    anim.setAttribute('keyTimes', '0;0.5;1');
  }

  morphPath.setAttribute('d', fromD);
  morphPath.appendChild(anim);
  applyFill();
  updateCode();
}

function easingToSpline(easing) {
  const map = {
    'ease':        '0.25 0.1 0.25 1',
    'ease-in':     '0.42 0 1 1',
    'ease-out':    '0 0 0.58 1',
    'ease-in-out': '0.42 0 0.58 1',
    'bounce':      '0.36 0.07 0.19 0.97',
  };
  return map[easing] || '0.25 0.1 0.25 1';
}

function switchToSmil() {
  stopAnim();
  state.mode = 'smil';
  modeJsBtn.classList.remove('active');
  modeSmilBtn.classList.add('active');
  buildSmilAnimation();
}

function switchToJs() {
  // Remove smil animate
  morphPath.querySelectorAll('animate').forEach((a) => a.remove());
  state.mode = 'js';
  modeJsBtn.classList.add('active');
  modeSmilBtn.classList.remove('active');
  if (state.playing) startAnim();
  updateCode();
}

// ── Fill / stroke ─────────────────────────────────────────────────────────────

function applyFill() {
  const fromColor = '#00d4ff';
  const toColor   = '#ff4477';

  switch (state.fillStyle) {
    case 'gradient':
      morphPath.setAttribute('fill', 'url(#morph-grad)');
      break;
    case 'solid-from':
      morphPath.setAttribute('fill', fromColor);
      break;
    case 'solid-to':
      morphPath.setAttribute('fill', toColor);
      break;
  }

  if (state.strokeWidth > 0) {
    morphPath.setAttribute('stroke', '#ffffff');
    morphPath.setAttribute('stroke-width', state.strokeWidth);
  } else {
    morphPath.setAttribute('stroke', 'none');
    morphPath.setAttribute('stroke-width', '0');
  }
}

// ── Intermediate frames ───────────────────────────────────────────────────────

function rebuildFrames() {
  framesRow.innerHTML = '';
  const fromPts = SHAPES[state.fromShape].pts();
  const toPts   = SHAPES[state.toShape].pts();

  for (let i = 0; i < state.frameCount; i++) {
    const t = i / (state.frameCount - 1);
    const interp = interpolatePoints(fromPts, toPts, t);
    const d = pointsToPath(interp);

    const thumb = document.createElement('div');
    thumb.className = 'frame-thumb';
    thumb.title = `t = ${t.toFixed(2)}`;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '80 40 200 200');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '360'); bg.setAttribute('height', '280');
    bg.setAttribute('fill', '#0d0d1a');
    svg.appendChild(bg);

    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    const hue = Math.round(t * 200);
    p.setAttribute('fill', `hsl(${hue}, 80%, 60%)`);
    svg.appendChild(p);

    thumb.appendChild(svg);

    // Click to scrub to this frame
    thumb.addEventListener('click', () => {
      if (state.mode === 'smil') switchToJs();
      state.playing = false;
      stopAnim();
      playBtn.textContent = 'Play';
      animProgress = t;
      state.progress = t;
      renderProgress(t);
      scrubSlider.value = Math.round(t * 100);
      scrubVal.textContent = `${Math.round(t * 100)}%`;
    });

    framesRow.appendChild(thumb);
  }
}

// ── Code display ──────────────────────────────────────────────────────────────

function updateCode() {
  const fromPts = SHAPES[state.fromShape].pts();
  const toPts   = SHAPES[state.toShape].pts();
  const fromD   = pointsToPath(fromPts);
  const toD     = pointsToPath(toPts);

  const shortFrom = fromD.length > 50 ? fromD.slice(0, 47) + '...' : fromD;
  const shortTo   = toD.length > 50   ? toD.slice(0, 47)   + '...' : toD;

  const tok = (type, text) => `<span class="tok-${type}">${text}</span>`;
  const p = tok('punct');

  if (state.mode === 'smil') {
    const spline = state.easing !== 'linear' ? easingToSpline(state.easing) : null;
    const calcMode = state.easing === 'linear' ? 'linear' : 'spline';

    morphCode.innerHTML =
      `${p('&lt;')}<span class="tok-tag">path</span> <span class="tok-attr">id</span>${p('=')}<span class="tok-val">"morph-path"</span>\n` +
      `      <span class="tok-attr">fill</span>${p('=')}<span class="tok-val">"..."</span>${p('&gt;')}\n\n` +
      `  ${p('&lt;')}<span class="tok-tag">animate</span>\n` +
      `    <span class="tok-attr">attributeName</span>${p('=')}<span class="tok-val">"d"</span>\n` +
      `    <span class="tok-attr">values</span>${p('=')}<span class="tok-val">"${shortFrom};\n             ${shortTo};\n             ${shortFrom}"</span>\n` +
      `    <span class="tok-attr">dur</span>${p('=')}<span class="tok-val">"${state.duration * 2}s"</span>\n` +
      `    <span class="tok-attr">repeatCount</span>${p('=')}<span class="tok-val">"indefinite"</span>\n` +
      `    <span class="tok-attr">calcMode</span>${p('=')}<span class="tok-val">"${calcMode}"</span>\n` +
      (spline ? `    <span class="tok-attr">keySplines</span>${p('=')}<span class="tok-val">"${spline};${spline}"</span>\n    <span class="tok-attr">keyTimes</span>${p('=')}<span class="tok-val">"0;0.5;1"</span>\n` : '') +
      `  ${p('/&gt;')}\n\n${p('&lt;/')}<span class="tok-tag">path</span>${p('&gt;')}`;
  } else {
    morphCode.innerHTML =
      `<span class="tok-cmt">// JS interpolation at t=${state.progress.toFixed(2)}</span>\n\n` +
      `<span class="tok-tag">function</span> <span class="tok-attr">interpolateShapes</span>(fromPts, toPts, t) {\n` +
      `  <span class="tok-tag">return</span> fromPts.<span class="tok-attr">map</span>((pt, i) => [\n` +
      `    pt[0] + (toPts[i][0] - pt[0]) * t,\n` +
      `    pt[1] + (toPts[i][1] - pt[1]) * t,\n` +
      `  ]);\n}\n\n` +
      `<span class="tok-cmt">// From: ${state.fromShape} → To: ${state.toShape}</span>\n` +
      `<span class="tok-cmt">// Easing: ${state.easing}, Duration: ${state.duration}s</span>`;
  }
}

// ── Event listeners ───────────────────────────────────────────────────────────

playBtn.addEventListener('click', () => {
  if (state.mode === 'smil') switchToJs();
  state.playing = !state.playing;
  playBtn.textContent = state.playing ? 'Pause' : 'Play';
  if (state.playing) {
    startAnim();
  } else {
    stopAnim();
  }
});

reverseBtn.addEventListener('click', () => {
  if (state.mode === 'smil') switchToJs();
  state.reversed = !state.reversed;
  reverseBtn.classList.toggle('active', state.reversed);
});

swapBtn.addEventListener('click', () => {
  if (state.mode === 'smil') switchToJs();
  [state.fromShape, state.toShape] = [state.toShape, state.fromShape];
  refreshFromChips();
  refreshToChips();
  rebuildFrames();
  updateCode();
});

speedSlider.addEventListener('input', (e) => {
  state.duration = Number(e.target.value) / 10;
  speedVal.textContent = `${state.duration.toFixed(1)}s`;
  if (state.mode === 'smil') {
    buildSmilAnimation();
  }
});

easingSel.addEventListener('change', (e) => {
  state.easing = e.target.value;
  if (state.mode === 'smil') buildSmilAnimation();
});

modeJsBtn.addEventListener('click', () => {
  if (state.mode !== 'js') switchToJs();
});

modeSmilBtn.addEventListener('click', () => {
  if (state.mode !== 'smil') {
    state.playing = false;
    playBtn.textContent = 'Play';
    switchToSmil();
  }
});

fillSel.addEventListener('change', (e) => {
  state.fillStyle = e.target.value;
  applyFill();
});

strokeSlider.addEventListener('input', (e) => {
  state.strokeWidth = Number(e.target.value);
  strokeVal.textContent = state.strokeWidth;
  applyFill();
});

frameCountSlider.addEventListener('input', (e) => {
  state.frameCount = Number(e.target.value);
  frameCountVal.textContent = state.frameCount;
  rebuildFrames();
});

scrubSlider.addEventListener('input', (e) => {
  if (state.mode === 'smil') switchToJs();
  if (state.playing) {
    state.playing = false;
    stopAnim();
    playBtn.textContent = 'Play';
  }
  const t = Number(e.target.value) / 100;
  animProgress = t;
  state.progress = t;
  scrubVal.textContent = `${Math.round(t * 100)}%`;
  renderProgress(t);
});

// ── Init ──────────────────────────────────────────────────────────────────────

buildChips();
rebuildFrames();
renderProgress(0);
updateCode();
startAnim();
