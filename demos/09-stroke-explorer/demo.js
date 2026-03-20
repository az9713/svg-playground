import { initDemo } from '../../shared/demo-contract.js';

// Initialize shell communication
initDemo({
  onSkinChange(_skin, _variables) {
    // Skin variables are applied automatically by initDemo
  },
});

// ---------------------------------------------------------------------------
// Section 1: Dash Array Lab
// ---------------------------------------------------------------------------

const dashPath     = document.getElementById('dash-path');
const dashLengthEl = document.getElementById('dash-length');
const gapLengthEl  = document.getElementById('gap-length');
const dashOffsetEl = document.getElementById('dash-offset');
const dashLenVal   = document.getElementById('dash-length-val');
const gapLenVal    = document.getElementById('gap-length-val');
const offsetVal    = document.getElementById('dash-offset-val');
const hintDasharray = document.getElementById('hint-dasharray');
const hintOffset    = document.getElementById('hint-offset');
const animateBtn   = document.getElementById('animate-btn');
const drawBtn      = document.getElementById('draw-btn');

// Animation state
let animating = false;
let drawMode  = false;
let animRaf   = null;
let animOffset = 0;

// Total approximate path length for draw effect
const DRAW_PATH_LENGTH = 800;

function applyDashArray() {
  const dash = parseInt(dashLengthEl.value, 10);
  const gap  = parseInt(gapLengthEl.value, 10);
  const offset = parseInt(dashOffsetEl.value, 10);

  dashPath.setAttribute('stroke-dasharray', `${dash} ${gap}`);
  dashPath.setAttribute('stroke-dashoffset', String(offset));

  dashLenVal.textContent = String(dash);
  gapLenVal.textContent  = String(gap);
  offsetVal.textContent  = String(offset);
  hintDasharray.textContent = `${dash} ${gap}`;
  hintOffset.textContent    = String(offset);
}

function stopAnimation() {
  animating = false;
  drawMode  = false;
  if (animRaf) {
    cancelAnimationFrame(animRaf);
    animRaf = null;
  }
  animateBtn.classList.remove('active');
  animateBtn.textContent = 'Animate';
  drawBtn.classList.remove('active');
  drawBtn.textContent = 'Draw effect';
}

function runMarchAnimation() {
  if (!animating) return;
  const dash = parseInt(dashLengthEl.value, 10);
  const gap  = parseInt(gapLengthEl.value, 10);
  const period = dash + gap;

  animOffset = (animOffset - 1.2 + period) % period;
  dashPath.setAttribute('stroke-dashoffset', animOffset.toFixed(1));
  hintOffset.textContent = animOffset.toFixed(1);
  offsetVal.textContent  = animOffset.toFixed(1);

  animRaf = requestAnimationFrame(runMarchAnimation);
}

function runDrawAnimation() {
  if (!drawMode) return;

  // Animate dashoffset from DRAW_PATH_LENGTH down to 0
  animOffset = Math.max(0, animOffset - 4);
  dashPath.setAttribute('stroke-dasharray', `${DRAW_PATH_LENGTH} ${DRAW_PATH_LENGTH}`);
  dashPath.setAttribute('stroke-dashoffset', animOffset.toFixed(1));
  hintDasharray.textContent = `${DRAW_PATH_LENGTH} ${DRAW_PATH_LENGTH}`;
  hintOffset.textContent = animOffset.toFixed(1);
  offsetVal.textContent  = animOffset.toFixed(1);

  if (animOffset > 0) {
    animRaf = requestAnimationFrame(runDrawAnimation);
  } else {
    // Reset to drawn state, loop back after pause
    setTimeout(() => {
      if (drawMode) {
        animOffset = DRAW_PATH_LENGTH;
        animRaf = requestAnimationFrame(runDrawAnimation);
      }
    }, 900);
  }
}

animateBtn.addEventListener('click', () => {
  if (animating) {
    stopAnimation();
    // Restore slider-driven values
    applyDashArray();
    return;
  }
  stopAnimation();
  animating = true;
  animOffset = parseInt(dashOffsetEl.value, 10);
  animateBtn.classList.add('active');
  animateBtn.textContent = 'Stop';
  animRaf = requestAnimationFrame(runMarchAnimation);
});

drawBtn.addEventListener('click', () => {
  if (drawMode) {
    stopAnimation();
    applyDashArray();
    return;
  }
  stopAnimation();
  drawMode = true;
  animOffset = DRAW_PATH_LENGTH;
  drawBtn.classList.add('active');
  drawBtn.textContent = 'Stop';
  animRaf = requestAnimationFrame(runDrawAnimation);
});

dashLengthEl.addEventListener('input', () => {
  if (animating || drawMode) stopAnimation();
  applyDashArray();
});

gapLengthEl.addEventListener('input', () => {
  if (animating || drawMode) stopAnimation();
  applyDashArray();
});

dashOffsetEl.addEventListener('input', () => {
  if (animating || drawMode) stopAnimation();
  applyDashArray();
});

// Init
applyDashArray();

// ---------------------------------------------------------------------------
// Section 2: Linecap Comparison
// ---------------------------------------------------------------------------

const capWidthEl  = document.getElementById('cap-width');
const capWidthVal = document.getElementById('cap-width-val');

const capLines = [
  document.getElementById('cap-butt-line'),
  document.getElementById('cap-round-line'),
  document.getElementById('cap-square-line'),
];

function applyLinecapWidth() {
  const w = parseInt(capWidthEl.value, 10);
  capWidthVal.textContent = String(w);
  capLines.forEach(line => line.setAttribute('stroke-width', String(w)));
}

capWidthEl.addEventListener('input', applyLinecapWidth);
applyLinecapWidth();

// ---------------------------------------------------------------------------
// Section 3: Linejoin Comparison
// ---------------------------------------------------------------------------

const joinWidthEl    = document.getElementById('join-width');
const miterLimitEl   = document.getElementById('miter-limit');
const joinWidthVal   = document.getElementById('join-width-val');
const miterLimitVal  = document.getElementById('miter-limit-val');
const hintMiterlimit = document.getElementById('hint-miterlimit');

const joinPaths = [
  document.getElementById('join-miter-path'),
  document.getElementById('join-round-path'),
  document.getElementById('join-bevel-path'),
];

function applyLinejoin() {
  const w = parseFloat(joinWidthEl.value);
  const m = parseFloat(miterLimitEl.value);

  joinWidthVal.textContent  = String(w);
  miterLimitVal.textContent = m.toFixed(1);
  hintMiterlimit.textContent = m.toFixed(1);

  joinPaths.forEach(path => {
    path.setAttribute('stroke-width', String(w));
  });

  // Only the miter path respects miterlimit
  const miterPath = document.getElementById('join-miter-path');
  miterPath.setAttribute('stroke-miterlimit', m.toFixed(1));
}

joinWidthEl.addEventListener('input', applyLinejoin);
miterLimitEl.addEventListener('input', applyLinejoin);
applyLinejoin();

// ---------------------------------------------------------------------------
// Section 4: Fill Rule
// ---------------------------------------------------------------------------

const fillruleToggle  = document.getElementById('fillrule-toggle');
const hintFillrule    = document.getElementById('hint-fillrule');

// The interactive paths in the demo SVG that we toggle
const demoRectPaths = document.querySelectorAll('#fill-demo-svg path');

// Current state for the star pair
let currentFillRule = 'nonzero';

function applyFillRule(rule) {
  // Update the star SVGs
  const nonzeroPath = document.getElementById('fill-nonzero-path');
  const evenoddPath = document.getElementById('fill-evenodd-path');

  if (nonzeroPath) nonzeroPath.setAttribute('fill-rule', rule);
  if (evenoddPath) evenoddPath.setAttribute('fill-rule', rule);

  // Update demo rect-in-rect paths
  demoRectPaths.forEach(p => p.setAttribute('fill-rule', rule));

  // Update hint
  hintFillrule.textContent = rule;

  // Update button label
  const next = rule === 'nonzero' ? 'evenodd' : 'nonzero';
  fillruleToggle.textContent = `Switch to ${next}`;
  fillruleToggle.dataset.rule = next;

  currentFillRule = rule;
}

fillruleToggle.addEventListener('click', () => {
  const nextRule = fillruleToggle.dataset.rule;
  applyFillRule(nextRule);
});

// Init fill-rule display
applyFillRule('nonzero');
