import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// ---------------------------------------------------------------------------
// Path presets — all sized for 800x500 viewBox
// ---------------------------------------------------------------------------
const PRESETS = {
  wave: 'M 20,250 C 120,100 200,400 320,250 C 440,100 520,400 640,250 C 720,150 760,200 780,250',
  circle: 'M 400,80 m -280,0 a 280,280 0 1,1 560,0 a 280,280 0 1,1 -560,0',
  arch: 'M 60,420 Q 400,40 740,420',
  spiral:
    'M 400,250 ' +
    'C 400,200 450,170 490,200 ' +
    'C 540,235 545,305 500,340 ' +
    'C 445,385 370,385 320,340 ' +
    'C 255,285 255,200 310,155 ' +
    'C 375,100 470,100 530,155 ' +
    'C 605,220 610,330 545,390 ' +
    'C 470,460 350,460 270,390 ' +
    'C 175,310 175,175 260,100 ' +
    'C 355,15 500,15 595,100',
  heart:
    'M 400,180 ' +
    'C 400,130 340,80 280,110 ' +
    'C 210,145 210,230 280,290 ' +
    'L 400,410 ' +
    'L 520,290 ' +
    'C 590,230 590,145 520,110 ' +
    'C 460,80 400,130 400,180',
  zigzag:
    'M 40,300 L 160,150 L 280,350 L 400,150 L 520,350 L 640,150 L 760,300',
};

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const state = {
  preset: 'wave',
  text: 'SVG text flowing along a beautiful curve',
  startOffset: 0,
  fontSize: 22,
  fontFamily: 'sans-serif',
  letterSpacing: 0,
  textLength: 0,       // 0 means "auto" (attribute omitted)
  lengthAdjust: 'spacing',
  fill: '#00d4ff',
  stroke: '#000000',
  strokeWidth: 0,
  flowing: false,
};

let flowAnimId = null;
let flowSpeed = 0.18; // percent per frame

// ---------------------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------------------
const svgEl          = document.getElementById('main-svg');
const pathDef        = document.getElementById('text-path');
const guideDisplay   = document.getElementById('guide-path-display');
const demoText       = document.getElementById('demo-text');
const demoTextPath   = document.getElementById('demo-textpath');
const codeOutput     = document.getElementById('code-output');

const offsetSlider        = document.getElementById('offset-slider');
const offsetVal           = document.getElementById('offset-val');
const fontSizeSlider      = document.getElementById('font-size-slider');
const fontSizeVal         = document.getElementById('font-size-val');
const fontFamilySelect    = document.getElementById('font-family-select');
const letterSpacingSlider = document.getElementById('letter-spacing-slider');
const letterSpacingVal    = document.getElementById('letter-spacing-val');
const textLengthSlider    = document.getElementById('text-length-slider');
const textLengthVal       = document.getElementById('text-length-val');
const lengthAdjustSelect  = document.getElementById('length-adjust-select');
const textInput           = document.getElementById('text-input');
const fillColor           = document.getElementById('fill-color');
const strokeColor         = document.getElementById('stroke-color');
const strokeWidthSlider   = document.getElementById('stroke-width-slider');
const strokeWidthVal      = document.getElementById('stroke-width-val');
const flowBtn             = document.getElementById('flow-btn');
const presetBtns          = document.querySelectorAll('.preset-btn');

// ---------------------------------------------------------------------------
// Render — update SVG to match current state
// ---------------------------------------------------------------------------
function render() {
  const d = PRESETS[state.preset];

  // Update path definition and visible guide
  pathDef.setAttribute('d', d);
  guideDisplay.setAttribute('d', d);

  // Text attributes
  demoText.setAttribute('font-size', state.fontSize);
  demoText.setAttribute('font-family', state.fontFamily);
  demoText.setAttribute('fill', state.fill);
  demoText.setAttribute('stroke', state.strokeWidth > 0 ? state.stroke : 'none');
  demoText.setAttribute('stroke-width', state.strokeWidth);
  demoText.setAttribute('letter-spacing', state.letterSpacing);

  // textPath attributes
  demoTextPath.setAttribute('startOffset', `${state.startOffset.toFixed(1)}%`);

  if (state.textLength > 0) {
    demoTextPath.setAttribute('textLength', state.textLength);
    demoTextPath.setAttribute('lengthAdjust', state.lengthAdjust);
  } else {
    demoTextPath.removeAttribute('textLength');
    demoTextPath.removeAttribute('lengthAdjust');
  }

  demoTextPath.textContent = state.text;

  // Sync control displays
  offsetSlider.value        = state.startOffset;
  offsetVal.textContent     = `${state.startOffset.toFixed(1)}%`;
  fontSizeVal.textContent   = state.fontSize;
  letterSpacingVal.textContent = state.letterSpacing;
  textLengthVal.textContent = state.textLength > 0 ? state.textLength : 'auto';
  strokeWidthVal.textContent = state.strokeWidth;

  updateCodeOutput();
  notifyShell();
}

// ---------------------------------------------------------------------------
// Code output — syntax-highlighted SVG snippet
// ---------------------------------------------------------------------------
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateCodeOutput() {
  const d = PRESETS[state.preset];
  // Abbreviate long d strings for display
  const dShort = d.length > 60 ? d.slice(0, 57) + '...' : d;

  const tlAttr = state.textLength > 0
    ? `\n        <span class="attr-name">textLength</span>=<span class="attr-value">"${state.textLength}"</span>`
      + `\n        <span class="attr-name">lengthAdjust</span>=<span class="attr-value">"${state.lengthAdjust}"</span>`
    : '';

  const strokeAttr = state.strokeWidth > 0
    ? `\n      <span class="attr-name">stroke</span>=<span class="attr-value">"${state.stroke}"</span>`
      + ` <span class="attr-name">stroke-width</span>=<span class="attr-value">"${state.strokeWidth}"</span>`
    : '';

  const lsAttr = state.letterSpacing !== 0
    ? ` <span class="attr-name">letter-spacing</span>=<span class="attr-value">"${state.letterSpacing}"</span>`
    : '';

  codeOutput.innerHTML =
    `<span class="comment">&lt;!-- path definition --&gt;</span>\n` +
    `<span class="tag">&lt;defs&gt;</span>\n` +
    `  <span class="tag">&lt;path</span> <span class="attr-name">id</span>=<span class="attr-value">"text-path"</span>\n` +
    `         <span class="attr-name">d</span>=<span class="attr-value">"${escapeHtml(dShort)}"</span> <span class="tag">/&gt;</span>\n` +
    `<span class="tag">&lt;/defs&gt;</span>\n\n` +
    `<span class="tag">&lt;text</span>\n` +
    `  <span class="attr-name">font-size</span>=<span class="attr-value">"${state.fontSize}"</span>` +
    ` <span class="attr-name">font-family</span>=<span class="attr-value">"${escapeHtml(state.fontFamily)}"</span>\n` +
    `  <span class="attr-name">fill</span>=<span class="attr-value">"${state.fill}"</span>${strokeAttr}${lsAttr}<span class="tag">&gt;</span>\n` +
    `  <span class="tag">&lt;textPath</span> <span class="attr-name">href</span>=<span class="attr-value">"#text-path"</span>\n` +
    `      <span class="attr-name">startOffset</span>=<span class="attr-value">"${state.startOffset.toFixed(1)}%"</span>${tlAttr}<span class="tag">&gt;</span>\n` +
    `    ${escapeHtml(state.text)}\n` +
    `  <span class="tag">&lt;/textPath&gt;</span>\n` +
    `<span class="tag">&lt;/text&gt;</span>`;
}

// ---------------------------------------------------------------------------
// Shell notification
// ---------------------------------------------------------------------------
function notifyShell() {
  sendToShell(MSG.SOURCE_RESPONSE, { source: new XMLSerializer().serializeToString(svgEl) });
}

// ---------------------------------------------------------------------------
// Flow animation
// ---------------------------------------------------------------------------
function startFlow() {
  state.flowing = true;
  flowBtn.classList.add('active');
  flowBtn.textContent = '⏹ Stop';

  function tick() {
    state.startOffset = (state.startOffset + flowSpeed) % 100;
    offsetSlider.value = state.startOffset;
    offsetVal.textContent = `${state.startOffset.toFixed(1)}%`;
    demoTextPath.setAttribute('startOffset', `${state.startOffset.toFixed(1)}%`);
    updateCodeOutput();
    flowAnimId = requestAnimationFrame(tick);
  }

  flowAnimId = requestAnimationFrame(tick);
}

function stopFlow() {
  state.flowing = false;
  flowBtn.classList.remove('active');
  flowBtn.textContent = '\u25B6 Flow';
  if (flowAnimId !== null) {
    cancelAnimationFrame(flowAnimId);
    flowAnimId = null;
  }
}

// ---------------------------------------------------------------------------
// Drag to offset — pointer drag on the SVG area
// ---------------------------------------------------------------------------
(function setupDrag() {
  const svgWrapper = svgEl.closest('.svg-wrapper');
  let dragging = false;
  let dragStartX = 0;
  let dragStartOffset = 0;

  svgWrapper.addEventListener('pointerdown', (e) => {
    // Only drag on the text itself or the SVG background
    dragging = true;
    dragStartX = e.clientX;
    dragStartOffset = state.startOffset;
    svgWrapper.setPointerCapture(e.pointerId);
    stopFlow();
    e.preventDefault();
  });

  svgWrapper.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    // Map pixel delta to offset percent: full SVG width (~800px rendered) = 100%
    const rect = svgWrapper.getBoundingClientRect();
    const pctDelta = (dx / rect.width) * 100;
    let newOffset = dragStartOffset + pctDelta;
    // Wrap around 0–100
    newOffset = ((newOffset % 100) + 100) % 100;
    state.startOffset = newOffset;
    offsetSlider.value = newOffset;
    offsetVal.textContent = `${newOffset.toFixed(1)}%`;
    demoTextPath.setAttribute('startOffset', `${newOffset.toFixed(1)}%`);
    updateCodeOutput();
  });

  svgWrapper.addEventListener('pointerup', () => {
    dragging = false;
  });

  svgWrapper.addEventListener('pointercancel', () => {
    dragging = false;
  });
})();

// ---------------------------------------------------------------------------
// Event listeners — controls
// ---------------------------------------------------------------------------

// Preset buttons
presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.preset = btn.dataset.preset;
    presetBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// startOffset slider
offsetSlider.addEventListener('input', () => {
  stopFlow();
  state.startOffset = parseFloat(offsetSlider.value);
  render();
});

// Flow toggle
flowBtn.addEventListener('click', () => {
  if (state.flowing) {
    stopFlow();
  } else {
    startFlow();
  }
});

// Text content
textInput.addEventListener('input', () => {
  state.text = textInput.value || ' ';
  render();
});

// Font size
fontSizeSlider.addEventListener('input', () => {
  state.fontSize = parseInt(fontSizeSlider.value, 10);
  render();
});

// Font family
fontFamilySelect.addEventListener('change', () => {
  state.fontFamily = fontFamilySelect.value;
  render();
});

// Letter spacing
letterSpacingSlider.addEventListener('input', () => {
  state.letterSpacing = parseFloat(letterSpacingSlider.value);
  render();
});

// textLength
textLengthSlider.addEventListener('input', () => {
  state.textLength = parseInt(textLengthSlider.value, 10);
  render();
});

// lengthAdjust
lengthAdjustSelect.addEventListener('change', () => {
  state.lengthAdjust = lengthAdjustSelect.value;
  render();
});

// Fill color
fillColor.addEventListener('input', () => {
  state.fill = fillColor.value;
  render();
});

// Stroke color
strokeColor.addEventListener('input', () => {
  state.stroke = strokeColor.value;
  render();
});

// Stroke width
strokeWidthSlider.addEventListener('input', () => {
  state.strokeWidth = parseFloat(strokeWidthSlider.value);
  render();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
initDemo({
  onSkinChange(_skin, _variables) {
    // CSS custom properties are applied automatically by initDemo
  },
  onCodeUpdate(_code) {
    // Shell-side live edits not wired for this demo
  },
});

// Initial render
render();
