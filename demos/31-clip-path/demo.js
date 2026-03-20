import { initDemo } from '../../shared/demo-contract.js';

// ── Constants ──────────────────────────────────────────────────────────────

const SVG_NS = 'http://www.w3.org/2000/svg';
const W = 640;
const H = 360;
const CX = W / 2;  // 320
const CY = H / 2;  // 180

// ── State ──────────────────────────────────────────────────────────────────

const state = {
  shape: 'circle',
  showBoundary: true,
  clipUnits: 'userSpaceOnUse',
  clipRule: 'nonzero',
  animating: false,
  animFrameId: null,
  animT: 0,       // animation time in seconds
  animSrcShape: 'circle',
  animDstShape: 'rect',
  animProgress: 0,

  // Per-shape parameters
  circle: { cx: 320, cy: 180, r: 130 },
  rect:   { x: 130, y: 65, w: 380, h: 230, rx: 20 },
  star:   { points: 5, outerR: 140, innerR: 60 },
  text:   { text: 'SVG', fontSize: 160 },
  heart:  {},     // no extra params — generated from fixed formula
  polygon: { sides: 6, r: 140 },
};

// ── DOM references ─────────────────────────────────────────────────────────

const previewSvg      = document.getElementById('previewSvg');
const activeClipEl    = document.getElementById('activeClip');
const clipOutlinePath = document.getElementById('clipOutlinePath');
const clipLabelEl     = document.getElementById('clipLabel');
const clipOverlay     = document.getElementById('clipOverlay');
const shapeControls   = document.getElementById('shapeControls');
const shapeGroup      = document.getElementById('shapeGroup');
const unitsGroup      = document.getElementById('unitsGroup');
const clipRuleGroup   = document.getElementById('clipRuleGroup');
const btnBoundary     = document.getElementById('btnBoundary');
const btnAnimate      = document.getElementById('btnAnimate');
const codeOutput      = document.getElementById('codeOutput');
const copyHint        = document.getElementById('copyHint');

// ── Shape generation ───────────────────────────────────────────────────────

/**
 * Returns an SVG path data string for a star polygon.
 * @param {number} cx - Center x
 * @param {number} cy - Center y
 * @param {number} points - Number of points
 * @param {number} outerR - Outer radius
 * @param {number} innerR - Inner radius
 */
function starPath(cx, cy, points, outerR, innerR) {
  const total = points * 2;
  const coords = [];
  for (let i = 0; i < total; i++) {
    const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    coords.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

/**
 * Returns an SVG path data string for a regular polygon.
 * @param {number} cx - Center x
 * @param {number} cy - Center y
 * @param {number} sides - Number of sides
 * @param {number} r - Radius
 */
function polygonPath(cx, cy, sides, r) {
  const coords = [];
  for (let i = 0; i < sides; i++) {
    const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
    coords.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return `M ${coords.join(' L ')} Z`;
}

/**
 * Returns an SVG path data string for a heart shape centered at cx, cy.
 * Scale factor controls overall size.
 */
function heartPath(cx, cy, scale = 1.0) {
  // Heart built from two cubic bezier curves, normalised to a 200x200 unit box
  const s = scale;
  const ox = cx;
  const oy = cy - 10 * s;
  return [
    `M ${ox} ${oy + 30 * s}`,
    `C ${ox} ${oy + 10 * s} ${ox - 30 * s} ${oy - 30 * s} ${ox - 70 * s} ${oy - 10 * s}`,
    `C ${ox - 115 * s} ${oy + 10 * s} ${ox - 115 * s} ${oy + 65 * s} ${ox - 70 * s} ${oy + 90 * s}`,
    `C ${ox - 40 * s} ${oy + 115 * s} ${ox} ${oy + 140 * s} ${ox} ${oy + 160 * s}`,
    `C ${ox} ${oy + 140 * s} ${ox + 40 * s} ${oy + 115 * s} ${ox + 70 * s} ${oy + 90 * s}`,
    `C ${ox + 115 * s} ${oy + 65 * s} ${ox + 115 * s} ${oy + 10 * s} ${ox + 70 * s} ${oy - 10 * s}`,
    `C ${ox + 30 * s} ${oy - 30 * s} ${ox} ${oy + 10 * s} ${ox} ${oy + 30 * s}`,
    'Z',
  ].join(' ');
}

/**
 * Returns an SVG path for a circle (as a path, so it can be used in the
 * outline overlay uniformly).
 */
function circlePath(cx, cy, r) {
  return [
    `M ${cx - r} ${cy}`,
    `A ${r} ${r} 0 0 1 ${cx + r} ${cy}`,
    `A ${r} ${r} 0 0 1 ${cx - r} ${cy}`,
    'Z',
  ].join(' ');
}

/**
 * Returns an SVG path for a rectangle.
 */
function rectPath(x, y, w, h, rx = 0) {
  if (rx <= 0) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  const r = Math.min(rx, w / 2, h / 2);
  return [
    `M ${x + r} ${y}`,
    `H ${x + w - r}`,
    `Q ${x + w} ${y} ${x + w} ${y + r}`,
    `V ${y + h - r}`,
    `Q ${x + w} ${y + h} ${x + w - r} ${y + h}`,
    `H ${x + r}`,
    `Q ${x} ${y + h} ${x} ${y + h - r}`,
    `V ${y + r}`,
    `Q ${x} ${y} ${x + r} ${y}`,
    'Z',
  ].join(' ');
}

// ── Build clip path element for current shape ──────────────────────────────

/**
 * Returns the SVG path data and a label position for a given shape and params.
 * @param {string} shape
 * @returns {{ pathD: string, labelX: number, labelY: number }}
 */
function buildShapeData(shape) {
  switch (shape) {
    case 'circle': {
      const { cx, cy, r } = state.circle;
      return {
        pathD: circlePath(cx, cy, r),
        labelX: cx - r + 4,
        labelY: cy - r - 6,
      };
    }
    case 'rect': {
      const { x, y, w, h, rx } = state.rect;
      return {
        pathD: rectPath(x, y, w, h, rx),
        labelX: x + 4,
        labelY: y - 6,
      };
    }
    case 'star': {
      const { points, outerR, innerR } = state.star;
      return {
        pathD: starPath(CX, CY, points, outerR, innerR),
        labelX: CX - outerR + 4,
        labelY: CY - outerR - 6,
      };
    }
    case 'text': {
      // For text clip, we embed a <text> element in the clipPath
      // The outline shown is an approximate bounding rect
      const { text, fontSize } = state.text;
      const approxW = text.length * fontSize * 0.62;
      const tx = CX - approxW / 2;
      const ty = CY + fontSize * 0.35;
      return {
        pathD: rectPath(tx - 8, ty - fontSize * 0.85, approxW + 16, fontSize * 1.1, 4),
        labelX: tx,
        labelY: CY - fontSize * 0.5 - 10,
        isText: true,
        textContent: text,
        textFontSize: fontSize,
        textX: CX,
        textY: ty,
      };
    }
    case 'heart': {
      return {
        pathD: heartPath(CX, CY, 0.95),
        labelX: CX - 108,
        labelY: CY - 108,
      };
    }
    case 'polygon': {
      const { sides, r } = state.polygon;
      return {
        pathD: polygonPath(CX, CY, sides, r),
        labelX: CX - r + 4,
        labelY: CY - r - 6,
      };
    }
    default:
      return { pathD: '', labelX: 0, labelY: 0 };
  }
}

// ── Update the SVG clipPath definition ────────────────────────────────────

function updateClip() {
  const data = buildShapeData(state.shape);

  // Clear existing content
  while (activeClipEl.firstChild) activeClipEl.removeChild(activeClipEl.firstChild);

  // Set clipPathUnits attribute
  activeClipEl.setAttribute('clipPathUnits', state.clipUnits);

  if (data.isText) {
    // Use a <text> element as the clip shape
    const textEl = document.createElementNS(SVG_NS, 'text');
    textEl.setAttribute('x', data.textX);
    textEl.setAttribute('y', data.textY);
    textEl.setAttribute('text-anchor', 'middle');
    textEl.setAttribute('font-family', "'Arial Black', 'Segoe UI Black', sans-serif");
    textEl.setAttribute('font-weight', '900');
    textEl.setAttribute('font-size', data.textFontSize);
    textEl.setAttribute('clip-rule', state.clipRule);
    textEl.textContent = data.textContent;
    activeClipEl.appendChild(textEl);

    // Overlay shows approximate bounding box
    clipOutlinePath.setAttribute('d', data.pathD);
  } else {
    // Use a <path> element as the clip shape
    const pathEl = document.createElementNS(SVG_NS, 'path');
    pathEl.setAttribute('d', data.pathD);
    pathEl.setAttribute('clip-rule', state.clipRule);
    activeClipEl.appendChild(pathEl);
    clipOutlinePath.setAttribute('d', data.pathD);
  }

  // Update clip boundary overlay label
  clipLabelEl.setAttribute('x', data.labelX);
  clipLabelEl.setAttribute('y', Math.max(12, data.labelY));
  clipLabelEl.setAttribute('visibility', state.showBoundary ? 'visible' : 'hidden');
  clipOverlay.setAttribute('opacity', state.showBoundary ? '1' : '0');

  updateCodeOutput();
}

// ── Shape-specific controls ────────────────────────────────────────────────

/**
 * Creates a labeled range slider row.
 * @param {string} label - Display label
 * @param {number} min
 * @param {number} max
 * @param {number} step
 * @param {number} value
 * @param {function} onChange - Called with new numeric value
 */
function makeSlider(label, min, max, step, value, onChange) {
  const row = document.createElement('div');
  row.className = 'control-row';

  const lbl = document.createElement('label');
  lbl.textContent = label;
  row.appendChild(lbl);

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = min;
  slider.max = max;
  slider.step = step;
  slider.value = value;
  row.appendChild(slider);

  const valDisplay = document.createElement('span');
  valDisplay.className = 'val';
  valDisplay.textContent = value;
  row.appendChild(valDisplay);

  slider.addEventListener('input', () => {
    const v = parseFloat(slider.value);
    valDisplay.textContent = v;
    onChange(v);
  });

  return row;
}

/**
 * Creates a text input row.
 */
function makeTextInput(label, value, placeholder, onChange) {
  const row = document.createElement('div');
  row.className = 'control-row';

  const lbl = document.createElement('label');
  lbl.textContent = label;
  row.appendChild(lbl);

  const input = document.createElement('input');
  input.type = 'text';
  input.value = value;
  input.placeholder = placeholder;
  row.appendChild(input);

  input.addEventListener('input', () => onChange(input.value));

  return row;
}

/**
 * Rebuilds the shape controls panel for the current shape.
 */
function buildShapeControls() {
  shapeControls.innerHTML = '';

  switch (state.shape) {
    case 'circle':
      shapeControls.appendChild(
        makeSlider('cx', 50, 590, 1, state.circle.cx, v => { state.circle.cx = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('cy', 20, 340, 1, state.circle.cy, v => { state.circle.cy = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('r', 20, 200, 1, state.circle.r, v => { state.circle.r = v; updateClip(); })
      );
      break;

    case 'rect':
      shapeControls.appendChild(
        makeSlider('x', 0, 400, 1, state.rect.x, v => { state.rect.x = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('y', 0, 260, 1, state.rect.y, v => { state.rect.y = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('width', 20, 600, 1, state.rect.w, v => { state.rect.w = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('height', 20, 340, 1, state.rect.h, v => { state.rect.h = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('rx', 0, 100, 1, state.rect.rx, v => { state.rect.rx = v; updateClip(); })
      );
      break;

    case 'star':
      shapeControls.appendChild(
        makeSlider('points', 3, 16, 1, state.star.points, v => { state.star.points = Math.round(v); updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('outer-r', 30, 190, 1, state.star.outerR, v => { state.star.outerR = v; updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('inner-r', 10, 180, 1, state.star.innerR, v => { state.star.innerR = v; updateClip(); })
      );
      break;

    case 'text':
      shapeControls.appendChild(
        makeTextInput('Text', state.text.text, 'SVG', v => {
          state.text.text = v || 'SVG';
          updateClip();
        })
      );
      shapeControls.appendChild(
        makeSlider('font-size', 40, 220, 1, state.text.fontSize, v => { state.text.fontSize = v; updateClip(); })
      );
      break;

    case 'heart': {
      // Heart has no adjustable params — show a note
      const note = document.createElement('div');
      note.className = 'control-row';
      note.style.cssText = 'color: var(--text-muted); font-size: 0.8rem; font-style: italic;';
      note.textContent = 'Heart shape — no adjustable parameters. Toggle animate to see it morph.';
      shapeControls.appendChild(note);
      break;
    }

    case 'polygon':
      shapeControls.appendChild(
        makeSlider('sides', 3, 12, 1, state.polygon.sides, v => { state.polygon.sides = Math.round(v); updateClip(); })
      );
      shapeControls.appendChild(
        makeSlider('radius', 30, 190, 1, state.polygon.r, v => { state.polygon.r = v; updateClip(); })
      );
      break;
  }
}

// ── Animation (morph between shapes) ──────────────────────────────────────

// Sequence of shapes to cycle through during animation
const ANIM_SEQUENCE = ['circle', 'star', 'heart', 'polygon', 'rect', 'circle'];

/**
 * Linearly interpolate two numbers.
 */
function lerp(a, b, t) {
  return a + (t - a) * b; // intentional: using t as fraction
}

/**
 * Smooth-step easing.
 */
function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

/**
 * Generates a path for the animation morph at fractional progress `p`
 * between shapeA and shapeB.
 * Both shapes produce polygon-sampled paths; we interpolate vertex-by-vertex.
 */
function sampleShapePoints(shape, n) {
  const pts = [];
  switch (shape) {
    case 'circle': {
      const { cx, cy, r } = state.circle;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n - Math.PI / 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      break;
    }
    case 'rect': {
      // Walk the perimeter of the rect and sample n equidistant points
      const { x, y, w, h } = state.rect;
      const perimeter = 2 * (w + h);
      for (let i = 0; i < n; i++) {
        const d = (perimeter * i) / n;
        let px, py;
        if (d < w) {
          px = x + d; py = y;
        } else if (d < w + h) {
          px = x + w; py = y + (d - w);
        } else if (d < 2 * w + h) {
          px = x + w - (d - w - h); py = y + h;
        } else {
          px = x; py = y + h - (d - 2 * w - h);
        }
        pts.push([px, py]);
      }
      break;
    }
    case 'star': {
      const { points, outerR, innerR } = state.star;
      // Oversample the star by placing n points around it proportionally
      const total = points * 2;
      for (let i = 0; i < n; i++) {
        const fi = (i / n) * total;
        const segIdx = Math.floor(fi);
        const t = fi - segIdx;
        const a0 = (Math.PI * 2 * segIdx) / total - Math.PI / 2;
        const a1 = (Math.PI * 2 * (segIdx + 1)) / total - Math.PI / 2;
        const r0 = segIdx % 2 === 0 ? outerR : innerR;
        const r1 = (segIdx + 1) % 2 === 0 ? outerR : innerR;
        const ax = CX + Math.cos(a0) * r0;
        const ay = CY + Math.sin(a0) * r0;
        const bx = CX + Math.cos(a1) * r1;
        const by = CY + Math.sin(a1) * r1;
        pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
      }
      break;
    }
    case 'heart': {
      // Sample heart path using a parametric approximation
      for (let i = 0; i < n; i++) {
        const t = (Math.PI * 2 * i) / n;
        // Parametric heart curve (normalized)
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pts.push([CX + hx * 8.5, CY + hy * 8.5]);
      }
      break;
    }
    case 'polygon': {
      const { sides, r } = state.polygon;
      for (let i = 0; i < n; i++) {
        const fi = (i / n) * sides;
        const segIdx = Math.floor(fi);
        const t = fi - segIdx;
        const a0 = (Math.PI * 2 * segIdx) / sides - Math.PI / 2;
        const a1 = (Math.PI * 2 * (segIdx + 1)) / sides - Math.PI / 2;
        const ax = CX + Math.cos(a0) * r;
        const ay = CY + Math.sin(a0) * r;
        const bx = CX + Math.cos(a1) * r;
        const by = CY + Math.sin(a1) * r;
        pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
      }
      break;
    }
    default: {
      // Fallback: circle
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        pts.push([CX + Math.cos(a) * 120, CY + Math.sin(a) * 120]);
      }
    }
  }
  return pts;
}

/**
 * Builds an interpolated path between two shapes at progress p (0..1).
 */
function buildMorphPath(shapeA, shapeB, p) {
  const n = 64; // number of sample points
  const ptsA = sampleShapePoints(shapeA, n);
  const ptsB = sampleShapePoints(shapeB, n);
  const ease = smoothstep(p);
  const coords = ptsA.map(([ax, ay], i) => {
    const [bx, by] = ptsB[i];
    return `${(ax + (bx - ax) * ease).toFixed(2)},${(ay + (by - ay) * ease).toFixed(2)}`;
  });
  return `M ${coords.join(' L ')} Z`;
}

let animSeqIdx = 0;
let animSegProgress = 0; // 0..1 within current segment

function tickAnimation(timestamp) {
  if (!state.animating) return;

  // Advance at ~0.4 segments per second
  animSegProgress += 0.004;
  if (animSegProgress >= 1) {
    animSegProgress = 0;
    animSeqIdx = (animSeqIdx + 1) % (ANIM_SEQUENCE.length - 1);
  }

  const shapeA = ANIM_SEQUENCE[animSeqIdx];
  const shapeB = ANIM_SEQUENCE[animSeqIdx + 1];
  const morphD = buildMorphPath(shapeA, shapeB, animSegProgress);

  // Update clipPath with morph path
  while (activeClipEl.firstChild) activeClipEl.removeChild(activeClipEl.firstChild);
  activeClipEl.setAttribute('clipPathUnits', state.clipUnits);
  const pathEl = document.createElementNS(SVG_NS, 'path');
  pathEl.setAttribute('d', morphD);
  pathEl.setAttribute('clip-rule', state.clipRule);
  activeClipEl.appendChild(pathEl);

  // Update overlay
  clipOutlinePath.setAttribute('d', morphD);

  state.animFrameId = requestAnimationFrame(tickAnimation);
}

function startAnimation() {
  if (state.animating) return;
  state.animating = true;
  animSeqIdx = 0;
  animSegProgress = 0;
  btnAnimate.textContent = 'On';
  btnAnimate.classList.add('active');
  state.animFrameId = requestAnimationFrame(tickAnimation);
}

function stopAnimation() {
  state.animating = false;
  if (state.animFrameId) {
    cancelAnimationFrame(state.animFrameId);
    state.animFrameId = null;
  }
  btnAnimate.textContent = 'Off';
  btnAnimate.classList.remove('active');
  updateClip();
}

// ── Code output ────────────────────────────────────────────────────────────

/**
 * Applies basic syntax highlighting to an SVG snippet.
 */
function highlight(code) {
  return code
    // Escape HTML entities first
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Then colour the tokens (operating on the escaped text)
    // Tags
    .replace(/(&lt;\/?)([\w-]+)/g, (_, open, tag) =>
      `${open}<span class="tok-tag">${tag}</span>`)
    // Attributes (name=)
    .replace(/([\w:-]+)(=)/g, (_, attr, eq) =>
      `<span class="tok-attr">${attr}</span><span class="tok-eq">=</span>`)
    // Quoted values
    .replace(/(&quot;|")(.*?)(&quot;|")/g, (_, q1, val, q2) =>
      `<span class="tok-val">&quot;${val}&quot;</span>`)
    // Comments
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, s =>
      `<span class="tok-comment">${s}</span>`);
}

/**
 * Formats the clipPath definition as a pretty-printed string.
 */
function buildCodeString() {
  const shape = state.shape;
  const units = state.clipUnits;
  const rule  = state.clipRule;
  const indent = '  ';

  let innerMarkup = '';

  switch (shape) {
    case 'circle': {
      const { cx, cy, r } = state.circle;
      innerMarkup = `${indent}${indent}<circle cx="${cx}" cy="${cy}" r="${r}" clip-rule="${rule}"/>`;
      break;
    }
    case 'rect': {
      const { x, y, w, h, rx } = state.rect;
      const rxAttr = rx > 0 ? ` rx="${rx}"` : '';
      innerMarkup = `${indent}${indent}<rect x="${x}" y="${y}" width="${w}" height="${h}"${rxAttr} clip-rule="${rule}"/>`;
      break;
    }
    case 'star': {
      const { points, outerR, innerR } = state.star;
      const d = starPath(CX, CY, points, outerR, innerR);
      innerMarkup = `${indent}${indent}<path d="${d}"\n${indent}${indent}      clip-rule="${rule}"/>`;
      break;
    }
    case 'text': {
      const { text, fontSize } = state.text;
      innerMarkup = `${indent}${indent}<text x="${CX}" y="${Math.round(CY + fontSize * 0.35)}"\n${indent}${indent}      text-anchor="middle"\n${indent}${indent}      font-family="Arial Black, sans-serif"\n${indent}${indent}      font-weight="900"\n${indent}${indent}      font-size="${fontSize}"\n${indent}${indent}      clip-rule="${rule}">${text}</text>`;
      break;
    }
    case 'heart': {
      const d = heartPath(CX, CY, 0.95);
      innerMarkup = `${indent}${indent}<path d="${d}"\n${indent}${indent}      clip-rule="${rule}"/>`;
      break;
    }
    case 'polygon': {
      const { sides, r } = state.polygon;
      const d = polygonPath(CX, CY, sides, r);
      innerMarkup = `${indent}${indent}<path d="${d}"\n${indent}${indent}      clip-rule="${rule}"/>`;
      break;
    }
  }

  return [
    `<defs>`,
    `${indent}<clipPath id="myClip" clipPathUnits="${units}">`,
    innerMarkup,
    `${indent}</clipPath>`,
    `</defs>`,
    ``,
    `<!-- Apply the clip path to any element: -->`,
    `<g clip-path="url(#myClip)">`,
    `${indent}<!-- your content here -->`,
    `</g>`,
  ].join('\n');
}

function updateCodeOutput() {
  const code = buildCodeString();
  codeOutput.innerHTML = `<pre>${highlight(code)}</pre>`;
}

// ── Copy to clipboard ──────────────────────────────────────────────────────

function copyCode() {
  const code = buildCodeString();
  navigator.clipboard.writeText(code).then(() => {
    copyHint.textContent = 'copied!';
    copyHint.classList.add('copied');
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
      copyHint.classList.remove('copied');
    }, 2000);
  }).catch(() => {
    copyHint.textContent = 'copy failed';
    setTimeout(() => { copyHint.textContent = 'click to copy'; }, 2000);
  });
}

// ── Event wiring ───────────────────────────────────────────────────────────

// Shape selector buttons
shapeGroup.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (state.animating) stopAnimation();
    shapeGroup.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.shape = btn.dataset.shape;
    buildShapeControls();
    updateClip();
  });
});

// clipPathUnits toggle
unitsGroup.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    unitsGroup.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.clipUnits = btn.dataset.units;
    updateClip();
  });
});

// clip-rule toggle
clipRuleGroup.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', () => {
    clipRuleGroup.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.clipRule = btn.dataset.rule;
    updateClip();
  });
});

// Show/hide clip boundary
btnBoundary.addEventListener('click', () => {
  state.showBoundary = !state.showBoundary;
  btnBoundary.textContent = state.showBoundary ? 'Visible' : 'Hidden';
  btnBoundary.classList.toggle('active', state.showBoundary);
  clipOverlay.setAttribute('opacity', state.showBoundary ? '1' : '0');
});

// Animate toggle
btnAnimate.addEventListener('click', () => {
  if (state.animating) {
    stopAnimation();
  } else {
    startAnimation();
  }
});

// Copy code on click
codeOutput.addEventListener('click', copyCode);
codeOutput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') copyCode();
});
copyHint.addEventListener('click', copyCode);

// ── Init ───────────────────────────────────────────────────────────────────

buildShapeControls();
updateClip();

initDemo();
