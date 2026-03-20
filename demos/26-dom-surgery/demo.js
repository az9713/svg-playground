import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Constants ─────────────────────────────────────────────────────────────────

const SVG_NS = 'http://www.w3.org/2000/svg';

const EYE_COLORS = ['#1a1a2e', '#e74c3c', '#27ae60', '#8e44ad', '#e67e22', '#2980b9'];
let eyeColorIndex = 1;

const LABELS = ['Hello!', 'SVG DOM', 'I exist!', 'Real HTML', 'querySelector!'];
let labelIndex = 0;

// ── DOM refs ──────────────────────────────────────────────────────────────────

const svg         = document.getElementById('scene-svg');
const codeDisplay = document.getElementById('code-display');
const consoleLog  = document.getElementById('console-log');
const btnUndo     = document.getElementById('btn-undo');
const startTime   = Date.now();

// ── Undo stack ────────────────────────────────────────────────────────────────

const undoStack = [];

function pushUndo(fn, description) {
  undoStack.push({ fn, description });
  btnUndo.disabled = false;
  btnUndo.textContent = `Undo: ${description}`;
}

btnUndo.addEventListener('click', () => {
  const op = undoStack.pop();
  if (!op) return;
  op.fn();
  log(`Undid: ${op.description}`, 'warn');
  if (undoStack.length === 0) {
    btnUndo.disabled = true;
    btnUndo.textContent = 'Undo last operation';
  } else {
    btnUndo.textContent = `Undo: ${undoStack[undoStack.length - 1].description}`;
  }
});

// ── Console logger ────────────────────────────────────────────────────────────

function log(message, type = 'ok') {
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  const mm = Math.floor(elapsed / 60).toString().padStart(2, '0');
  const ss = (elapsed % 60).toFixed(2).padStart(5, '0');

  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.innerHTML = `<span class="log-time">${mm}:${ss}</span><span class="log-${type}">${message}</span>`;
  consoleLog.appendChild(entry);
  consoleLog.scrollTop = consoleLog.scrollHeight;
}

// ── Code display ──────────────────────────────────────────────────────────────

function showCode(lines) {
  codeDisplay.innerHTML = Array.isArray(lines) ? lines.join('\n') : lines;
  codeDisplay.classList.remove('flash');
  // Force reflow to restart animation
  void codeDisplay.offsetWidth;
  codeDisplay.classList.add('flash');
  setTimeout(() => codeDisplay.classList.remove('flash'), 600);
}

function hl(code) {
  // Very lightweight syntax highlighter
  return code
    .replace(/\b(const|let|var|new|return|true|false|null)\b/g, '<span class="kw">$1</span>')
    .replace(/\b(document\.createElementNS|setAttribute|appendChild|removeChild|cloneNode|querySelector|textContent|getElementById)\b/g, '<span class="fn">$1</span>')
    .replace(/'([^']*)'/g, "<span class='str'>'$1'</span>")
    .replace(/"([^"]*)"/g, '<span class="str">"$1"</span>')
    .replace(/\/\/.*/g, '<span class="cm">$&</span>')
    .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="num">$1</span>');
}

// ── Operation: Add Hat ────────────────────────────────────────────────────────

document.getElementById('btn-add-hat').addEventListener('click', () => {
  const existing = document.getElementById('hat');
  if (existing) {
    log('Hat already exists — remove it first (Undo)', 'warn');
    return;
  }

  showCode([
    hl(`// Build a hat from SVG elements`),
    hl(`const hat = document.createElementNS(`),
    hl(`  'http://www.w3.org/2000/svg', 'g'`),
    hl(`);`),
    hl(`hat.setAttribute('id', 'hat');`),
    hl(`// Brim`),
    hl(`const brim = document.createElementNS(..., 'rect');`),
    hl(`brim.setAttribute('x', '85');`),
    hl(`brim.setAttribute('y', '62');`),
    hl(`// Crown`),
    hl(`const crown = document.createElementNS(..., 'rect');`),
    hl(`// Attach to scene`),
    hl(`faceGroup.appendChild(hat);`),
  ].join('\n'));

  const faceGroup = document.getElementById('face-group');

  const hat = document.createElementNS(SVG_NS, 'g');
  hat.setAttribute('id', 'hat');

  const brim = document.createElementNS(SVG_NS, 'rect');
  brim.setAttribute('x', '80');
  brim.setAttribute('y', '62');
  brim.setAttribute('width', '160');
  brim.setAttribute('height', '18');
  brim.setAttribute('rx', '4');
  brim.setAttribute('fill', '#2c3e50');
  brim.setAttribute('stroke', '#1a252f');
  brim.setAttribute('stroke-width', '2');

  const crown = document.createElementNS(SVG_NS, 'rect');
  crown.setAttribute('x', '115');
  crown.setAttribute('y', '10');
  crown.setAttribute('width', '90');
  crown.setAttribute('height', '56');
  crown.setAttribute('rx', '6');
  crown.setAttribute('fill', '#2c3e50');
  crown.setAttribute('stroke', '#1a252f');
  crown.setAttribute('stroke-width', '2');

  const band = document.createElementNS(SVG_NS, 'rect');
  band.setAttribute('x', '115');
  band.setAttribute('y', '54');
  band.setAttribute('width', '90');
  band.setAttribute('height', '12');
  band.setAttribute('fill', '#e74c3c');
  band.setAttribute('stroke', '#c0392b');
  band.setAttribute('stroke-width', '1');

  hat.appendChild(brim);
  hat.appendChild(crown);
  hat.appendChild(band);
  faceGroup.appendChild(hat);

  log('appendChild(hat) — hat added to face group', 'ok');
  pushUndo(() => {
    hat.remove();
    log('Hat removed (undo)', 'warn');
  }, 'Add Hat');
});

// ── Operation: Change Eye Color ───────────────────────────────────────────────

document.getElementById('btn-eye-color').addEventListener('click', () => {
  const color = EYE_COLORS[eyeColorIndex % EYE_COLORS.length];
  const prev  = EYE_COLORS[(eyeColorIndex - 1 + EYE_COLORS.length) % EYE_COLORS.length];
  eyeColorIndex++;

  showCode([
    hl(`const eyeLeft  = document.getElementById('eye-left');`),
    hl(`const eyeRight = document.getElementById('eye-right');`),
    hl(`eyeLeft.setAttribute('fill', '${color}');`),
    hl(`eyeRight.setAttribute('fill', '${color}');`),
    hl(`// setAttribute works identically on SVG elements`),
  ].join('\n'));

  const eyeLeft  = document.getElementById('eye-left');
  const eyeRight = document.getElementById('eye-right');
  eyeLeft.setAttribute('fill', color);
  eyeRight.setAttribute('fill', color);

  log(`setAttribute('fill', '${color}') applied to both eyes`, 'ok');
  pushUndo(() => {
    eyeLeft.setAttribute('fill', prev);
    eyeRight.setAttribute('fill', prev);
    log(`Eyes restored to ${prev}`, 'warn');
  }, 'Change Eyes');
});

// ── Operation: Remove Mouth ───────────────────────────────────────────────────

document.getElementById('btn-remove-mouth').addEventListener('click', () => {
  const mouth = document.getElementById('mouth');
  if (!mouth) {
    log('Mouth already removed', 'warn');
    return;
  }

  showCode([
    hl(`const mouth = document.getElementById('mouth');`),
    hl(`const parent = mouth.parentNode;`),
    hl(`parent.removeChild(mouth);`),
    hl(`// Or: mouth.remove()  — same result`),
    hl(`// The <path> element is gone from the DOM`),
  ].join('\n'));

  const parent = mouth.parentNode;
  const nextSibling = mouth.nextSibling;
  parent.removeChild(mouth);

  log('removeChild(mouth) — mouth path removed from DOM', 'ok');
  pushUndo(() => {
    parent.insertBefore(mouth, nextSibling);
    log('Mouth restored (undo)', 'warn');
  }, 'Remove Mouth');
});

// ── Operation: Clone Face ─────────────────────────────────────────────────────

document.getElementById('btn-clone-face').addEventListener('click', () => {
  const existing = document.getElementById('clone-face');
  if (existing) {
    log('Clone already exists — undo first', 'warn');
    return;
  }

  showCode([
    hl(`const faceGroup = document.getElementById('face-group');`),
    hl(`// deep=true clones all child elements`),
    hl(`const clone = faceGroup.cloneNode(true);`),
    hl(`clone.setAttribute('id', 'clone-face');`),
    hl(`clone.setAttribute('transform', 'translate(160,0) scale(0.45)');`),
    hl(`svg.appendChild(clone);`),
  ].join('\n'));

  const faceGroup = document.getElementById('face-group');
  const clone = faceGroup.cloneNode(true);
  clone.setAttribute('id', 'clone-face');
  clone.setAttribute('transform', 'translate(240,-20) scale(0.42)');

  // Remove nested hat from clone to avoid duplicate id issues
  const cloneHat = clone.querySelector('#hat');
  if (cloneHat) cloneHat.setAttribute('id', 'clone-hat');

  svg.appendChild(clone);

  log('cloneNode(true) — deep copy of face group added to SVG', 'ok');
  pushUndo(() => {
    clone.remove();
    log('Clone removed (undo)', 'warn');
  }, 'Clone Face');
});

// ── Operation: Add Text Label ─────────────────────────────────────────────────

document.getElementById('btn-add-text').addEventListener('click', () => {
  const label = LABELS[labelIndex % LABELS.length];
  labelIndex++;

  const existingText = document.getElementById('svg-text-label');

  showCode([
    hl(`// Must use createElementNS for SVG elements!`),
    hl(`const text = document.createElementNS(`),
    hl(`  'http://www.w3.org/2000/svg', 'text'`),
    hl(`);`),
    hl(`text.setAttribute('x', '160');`),
    hl(`text.setAttribute('y', '268');`),
    hl(`text.setAttribute('text-anchor', 'middle');`),
    hl(`text.textContent = '${label}';`),
    hl(`svg.appendChild(text);`),
  ].join('\n'));

  if (existingText) existingText.remove();

  const text = document.createElementNS(SVG_NS, 'text');
  text.setAttribute('id', 'svg-text-label');
  text.setAttribute('x', '160');
  text.setAttribute('y', '268');
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('font-size', '18');
  text.setAttribute('font-family', 'sans-serif');
  text.setAttribute('fill', '#00d4ff');
  text.setAttribute('font-weight', 'bold');
  text.textContent = label;
  svg.appendChild(text);

  log(`createElementNS + textContent = '${label}' — text node appended`, 'ok');
  pushUndo(() => {
    text.remove();
    log('Text label removed (undo)', 'warn');
  }, 'Add Label');
});

// ── Operation: Wobble (transform attribute) ───────────────────────────────────

document.getElementById('btn-wobble').addEventListener('click', () => {
  const head = document.getElementById('head');
  const faceGroup = document.getElementById('face-group');
  const angle = Math.round((Math.random() - 0.5) * 30);

  showCode([
    hl(`const faceGroup = document.getElementById('face-group');`),
    hl(`// transform attribute is a live attribute in the DOM`),
    hl(`faceGroup.setAttribute(`),
    hl(`  'transform',`),
    hl(`  'rotate(${angle}, 160, 150)'`),
    hl(`);`),
    hl(`// Rotates around the face center point`),
  ].join('\n'));

  const prevTransform = faceGroup.getAttribute('transform') || '';
  faceGroup.setAttribute('transform', `rotate(${angle}, 160, 150)`);

  log(`setAttribute('transform', 'rotate(${angle}, 160, 150)') applied`, 'ok');
  pushUndo(() => {
    if (prevTransform) {
      faceGroup.setAttribute('transform', prevTransform);
    } else {
      faceGroup.removeAttribute('transform');
    }
    log('Transform reset (undo)', 'warn');
  }, 'Wobble Head');
});

// ── Reset ─────────────────────────────────────────────────────────────────────

document.getElementById('btn-reset').addEventListener('click', () => {
  const faceGroup = document.getElementById('face-group');

  // Remove anything added
  document.getElementById('hat')?.remove();
  document.getElementById('svg-text-label')?.remove();
  document.getElementById('clone-face')?.remove();

  // Restore eyes
  document.getElementById('eye-left')?.setAttribute('fill', '#1a1a2e');
  document.getElementById('eye-right')?.setAttribute('fill', '#1a1a2e');
  eyeColorIndex = 1;

  // Restore mouth if missing
  if (!document.getElementById('mouth')) {
    const mouth = document.createElementNS(SVG_NS, 'path');
    mouth.setAttribute('id', 'mouth');
    mouth.setAttribute('d', 'M120,170 Q160,210 200,170');
    mouth.setAttribute('stroke', '#1a1a2e');
    mouth.setAttribute('stroke-width', '5');
    mouth.setAttribute('fill', 'none');
    mouth.setAttribute('stroke-linecap', 'round');
    faceGroup.appendChild(mouth);
  }

  // Remove transform
  faceGroup.removeAttribute('transform');

  undoStack.length = 0;
  btnUndo.disabled = true;
  btnUndo.textContent = 'Undo last operation';

  showCode([hl(`// Scene reset to initial state`)].join('\n'));
  log('Scene reset to initial state', 'info');
});

// ── Initial log ───────────────────────────────────────────────────────────────

log('SVG is part of the HTML DOM — use standard DOM APIs', 'info');
log('document.querySelector("#head") works on SVG elements too', 'info');
