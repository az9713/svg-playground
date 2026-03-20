import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── DOM refs ──────────────────────────────────────────────────────────────────

const ft           = document.getElementById('ft');
const fdm          = document.getElementById('fdm');
const scaleSlider  = document.getElementById('scale');
const scaleVal     = document.getElementById('scale-val');
const xChanSel     = document.getElementById('x-channel');
const yChanSel     = document.getElementById('y-channel');
const turbTypeSel  = document.getElementById('turb-type');
const freqXSlider  = document.getElementById('freq-x');
const freqXVal     = document.getElementById('freq-x-val');
const freqYSlider  = document.getElementById('freq-y');
const freqYVal     = document.getElementById('freq-y-val');
const octavesSlider = document.getElementById('octaves');
const octavesVal   = document.getElementById('octaves-val');
const seedSlider   = document.getElementById('seed');
const seedVal      = document.getElementById('seed-val');
const animBtn      = document.getElementById('animate-btn');
const animSpeed    = document.getElementById('anim-speed');
const animSpeedVal = document.getElementById('anim-speed-val');
const filterCode   = document.getElementById('filter-code');
const presetBtns   = document.querySelectorAll('.preset-btn');

// ── State ─────────────────────────────────────────────────────────────────────

const state = {
  scale: 30,
  xChannel: 'R',
  yChannel: 'G',
  turbType: 'fractalNoise',
  freqX: 0.015,
  freqY: 0.015,
  octaves: 3,
  seed: 2,
  animating: false,
  animSpeed: 5,
};

let animFrameId = null;
let animSeed = 2;
let animTime = 0;

// ── Presets ───────────────────────────────────────────────────────────────────

const PRESETS = {
  ripple: {
    scale: 30, xChannel: 'R', yChannel: 'G',
    turbType: 'fractalNoise', freqX: 0.015, freqY: 0.015,
    octaves: 3, seed: 2,
  },
  melt: {
    scale: 80, xChannel: 'R', yChannel: 'G',
    turbType: 'fractalNoise', freqX: 0.008, freqY: 0.025,
    octaves: 5, seed: 10,
  },
  glitch: {
    scale: 60, xChannel: 'R', yChannel: 'A',
    turbType: 'turbulence', freqX: 0.065, freqY: 0.004,
    octaves: 1, seed: 42,
  },
  wave: {
    scale: 45, xChannel: 'G', yChannel: 'R',
    turbType: 'fractalNoise', freqX: 0.005, freqY: 0.03,
    octaves: 2, seed: 7,
  },
};

// ── Apply state to SVG filter ─────────────────────────────────────────────────

function applyState() {
  ft.setAttribute('type', state.turbType);
  ft.setAttribute('baseFrequency', `${state.freqX} ${state.freqY}`);
  ft.setAttribute('numOctaves', state.octaves);
  ft.setAttribute('seed', state.seed);

  fdm.setAttribute('scale', state.scale);
  fdm.setAttribute('xChannelSelector', state.xChannel);
  fdm.setAttribute('yChannelSelector', state.yChannel);

  updateUI();
  updateCode();
}

// ── Update UI to reflect state ────────────────────────────────────────────────

function updateUI() {
  scaleSlider.value = state.scale;
  scaleVal.textContent = state.scale;

  xChanSel.value = state.xChannel;
  yChanSel.value = state.yChannel;

  turbTypeSel.value = state.turbType;

  freqXSlider.value = Math.round(state.freqX * 1000);
  freqXVal.textContent = state.freqX.toFixed(3);

  freqYSlider.value = Math.round(state.freqY * 1000);
  freqYVal.textContent = state.freqY.toFixed(3);

  octavesSlider.value = state.octaves;
  octavesVal.textContent = state.octaves;

  seedSlider.value = state.seed;
  seedVal.textContent = state.seed;

  animSpeedVal.textContent = state.animSpeed;
}

// ── Code display ──────────────────────────────────────────────────────────────

function hl(tag, attrs) {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) => `<span class="tok-attr">${k}</span><span class="tok-punct">=</span><span class="tok-val">"${v}"</span>`)
    .join(' ');
  return `<span class="tok-punct">&lt;</span><span class="tok-tag">${tag}</span> ${attrStr}<span class="tok-punct">/&gt;</span>`;
}

function updateCode() {
  const turbLine = hl('feTurbulence', {
    type: state.turbType,
    baseFrequency: `${state.freqX.toFixed(3)} ${state.freqY.toFixed(3)}`,
    numOctaves: state.octaves,
    seed: state.seed,
    result: 'noise',
  });

  const dispLine = hl('feDisplacementMap', {
    in: 'SourceGraphic',
    in2: 'noise',
    scale: state.scale,
    xChannelSelector: state.xChannel,
    yChannelSelector: state.yChannel,
  });

  filterCode.innerHTML =
    `<span class="tok-punct">&lt;</span><span class="tok-tag">filter</span> <span class="tok-attr">id</span><span class="tok-punct">=</span><span class="tok-val">"warp-filter"</span><span class="tok-punct">&gt;</span>\n` +
    `  ${turbLine}\n` +
    `  ${dispLine}\n` +
    `<span class="tok-punct">&lt;/</span><span class="tok-tag">filter</span><span class="tok-punct">&gt;</span>`;
}

// ── Animation loop ────────────────────────────────────────────────────────────

function animate() {
  animTime += state.animSpeed * 0.003;
  // Slowly vary the seed by updating baseFrequency with a slight oscillation
  const freqOscX = state.freqX + Math.sin(animTime) * state.freqX * 0.4;
  const freqOscY = state.freqY + Math.cos(animTime * 0.7) * state.freqY * 0.4;
  ft.setAttribute('baseFrequency', `${Math.max(0.001, freqOscX).toFixed(4)} ${Math.max(0.001, freqOscY).toFixed(4)}`);
  // Also vary seed periodically for more variety
  const seedOsc = Math.round(state.seed + Math.sin(animTime * 0.1) * 20);
  ft.setAttribute('seed', Math.max(0, seedOsc));
  animFrameId = requestAnimationFrame(animate);
}

function startAnimation() {
  if (animFrameId) return;
  animTime = 0;
  animate();
}

function stopAnimation() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
  // Restore state values
  ft.setAttribute('baseFrequency', `${state.freqX} ${state.freqY}`);
  ft.setAttribute('seed', state.seed);
}

// ── Event listeners ───────────────────────────────────────────────────────────

scaleSlider.addEventListener('input', (e) => {
  state.scale = Number(e.target.value);
  scaleVal.textContent = state.scale;
  fdm.setAttribute('scale', state.scale);
  updateCode();
});

xChanSel.addEventListener('change', (e) => {
  state.xChannel = e.target.value;
  fdm.setAttribute('xChannelSelector', state.xChannel);
  updateCode();
});

yChanSel.addEventListener('change', (e) => {
  state.yChannel = e.target.value;
  fdm.setAttribute('yChannelSelector', state.yChannel);
  updateCode();
});

turbTypeSel.addEventListener('change', (e) => {
  state.turbType = e.target.value;
  ft.setAttribute('type', state.turbType);
  updateCode();
});

freqXSlider.addEventListener('input', (e) => {
  state.freqX = Number(e.target.value) / 1000;
  freqXVal.textContent = state.freqX.toFixed(3);
  if (!state.animating) ft.setAttribute('baseFrequency', `${state.freqX} ${state.freqY}`);
  updateCode();
});

freqYSlider.addEventListener('input', (e) => {
  state.freqY = Number(e.target.value) / 1000;
  freqYVal.textContent = state.freqY.toFixed(3);
  if (!state.animating) ft.setAttribute('baseFrequency', `${state.freqX} ${state.freqY}`);
  updateCode();
});

octavesSlider.addEventListener('input', (e) => {
  state.octaves = Number(e.target.value);
  octavesVal.textContent = state.octaves;
  ft.setAttribute('numOctaves', state.octaves);
  updateCode();
});

seedSlider.addEventListener('input', (e) => {
  state.seed = Number(e.target.value);
  seedVal.textContent = state.seed;
  if (!state.animating) ft.setAttribute('seed', state.seed);
  updateCode();
});

animSpeed.addEventListener('input', (e) => {
  state.animSpeed = Number(e.target.value);
  animSpeedVal.textContent = state.animSpeed;
});

animBtn.addEventListener('click', () => {
  state.animating = !state.animating;
  animBtn.textContent = state.animating ? 'On' : 'Off';
  animBtn.classList.toggle('on', state.animating);
  if (state.animating) {
    startAnimation();
  } else {
    stopAnimation();
    updateCode();
  }
});

presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const preset = PRESETS[btn.dataset.preset];
    if (!preset) return;

    // Stop animation before applying preset
    if (state.animating) {
      state.animating = false;
      animBtn.textContent = 'Off';
      animBtn.classList.remove('on');
      stopAnimation();
    }

    Object.assign(state, preset);
    applyState();

    presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
  });
});

// ── Init ──────────────────────────────────────────────────────────────────────

applyState();
