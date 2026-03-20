import { initDemo } from '../../shared/demo-contract.js';

// ── Shell integration ───────────────────────────────────────────────────────
initDemo();

// ── SVG namespace helper ────────────────────────────────────────────────────
const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

// ── DOM references ──────────────────────────────────────────────────────────
const svg         = document.getElementById('path-svg');
const userPath    = document.getElementById('user-path');
const previewPath = document.getElementById('preview-path');
const closeHint   = document.getElementById('close-hint');
const pointLayer  = document.getElementById('point-layer');
const overlayLayer= document.getElementById('overlay-layer');
const labelLayer  = document.getElementById('label-layer');

const codeOutput    = document.getElementById('code-output');
const copyHint      = document.getElementById('copy-hint');
const coordXY       = document.getElementById('coord-xy');
const coordMode     = document.getElementById('coord-mode');
const coordHintEl   = document.getElementById('coord-hint');

const strokeColorEl = document.getElementById('stroke-color');
const strokeWidthEl = document.getElementById('stroke-width');
const strokeWidthVal= document.getElementById('stroke-width-val');
const fillToggleBtn = document.getElementById('fill-toggle');
const fillColorWrap = document.getElementById('fill-color-wrap');
const fillColorEl   = document.getElementById('fill-color');

const closePathBtn  = document.getElementById('close-path-btn');
const undoBtn       = document.getElementById('undo-btn');
const clearBtn      = document.getElementById('clear-btn');

const arcPanel  = document.getElementById('arc-panel');
const arcRxEl   = document.getElementById('arc-rx');
const arcRyEl   = document.getElementById('arc-ry');
const arcRotEl  = document.getElementById('arc-rot');
const arcRxVal  = document.getElementById('arc-rx-val');
const arcRyVal  = document.getElementById('arc-ry-val');
const arcRotVal = document.getElementById('arc-rot-val');
const arcLargeBtn = document.getElementById('arc-large');
const arcSweepBtn = document.getElementById('arc-sweep');

// ── State ───────────────────────────────────────────────────────────────────

/**
 * A segment describes one command after the initial M.
 * Types:
 *   { type:'M', x, y }
 *   { type:'L', x, y }
 *   { type:'Q', x, y, cpx, cpy }          — cp = control point
 *   { type:'C', x, y, cp1x, cp1y, cp2x, cp2y }
 *   { type:'A', x, y, rx, ry, rot, large, sweep }
 *   { type:'Z' }
 */
let segments = [];      // array of segment objects
let currentMode = 'L';  // L | Q | C | A
let fillOn = false;
let isClosed = false;   // whether last segment is Z

// Arc params (shared, updated by arc panel controls)
let arcParams = { rx: 80, ry: 80, rot: 0, large: 0, sweep: 0 };

// Dragging state
let dragTarget = null;      // { segIdx, role } where role is 'anchor'|'cp'|'cp1'|'cp2'
let dragStartSVG = null;    // {x,y} in SVG coords when drag began
let dragStartData = null;   // copy of segment data at drag start

// ── Coordinate utilities ─────────────────────────────────────────────────────

/**
 * Convert a pointer event's client position to SVG user-space coordinates,
 * respecting the SVG's viewBox and actual rendered size.
 */
function clientToSVG(clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const scaleX = vb.width  / rect.width;
  const scaleY = vb.height / rect.height;
  return {
    x: Math.round((clientX - rect.left)  * scaleX),
    y: Math.round((clientY - rect.top)   * scaleY),
  };
}

function fmt(n) {
  return String(Math.round(n));
}

// ── Path d-string builder ────────────────────────────────────────────────────

function buildDString(segs) {
  if (segs.length === 0) return '';
  return segs.map((seg, i) => {
    switch (seg.type) {
      case 'M': return `M ${fmt(seg.x)} ${fmt(seg.y)}`;
      case 'L': return `L ${fmt(seg.x)} ${fmt(seg.y)}`;
      case 'Q': return `Q ${fmt(seg.cpx)} ${fmt(seg.cpy)} ${fmt(seg.x)} ${fmt(seg.y)}`;
      case 'C': return `C ${fmt(seg.cp1x)} ${fmt(seg.cp1y)} ${fmt(seg.cp2x)} ${fmt(seg.cp2y)} ${fmt(seg.x)} ${fmt(seg.y)}`;
      case 'A': return `A ${fmt(seg.rx)} ${fmt(seg.ry)} ${fmt(seg.rot)} ${seg.large} ${seg.sweep} ${fmt(seg.x)} ${fmt(seg.y)}`;
      case 'Z': return 'Z';
      default:  return '';
    }
  }).join(' ');
}

// ── Syntax-highlighted code output ──────────────────────────────────────────

const CMD_COLORS = { M: 'tok-M', L: 'tok-L', Q: 'tok-Q', C: 'tok-C', A: 'tok-A', Z: 'tok-Z' };

function span(cls, text) {
  return `<span class="${cls}">${text}</span>`;
}

function highlightD(segs) {
  if (segs.length === 0) return '';
  return segs.map(seg => {
    const cmd = span(CMD_COLORS[seg.type] || 'tok-num', seg.type);
    switch (seg.type) {
      case 'M':
      case 'L':
        return `${cmd}${span('tok-sep',' ')}${span('tok-num', fmt(seg.x))}${span('tok-sep',' ')}${span('tok-num', fmt(seg.y))}`;
      case 'Q':
        return [
          cmd,
          span('tok-sep',' '),
          span('tok-num', fmt(seg.cpx)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.cpy)),
          span('tok-sep','  '),
          span('tok-num', fmt(seg.x)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.y)),
        ].join('');
      case 'C':
        return [
          cmd,
          span('tok-sep',' '),
          span('tok-num', fmt(seg.cp1x)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.cp1y)),
          span('tok-sep','  '),
          span('tok-num', fmt(seg.cp2x)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.cp2y)),
          span('tok-sep','  '),
          span('tok-num', fmt(seg.x)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.y)),
        ].join('');
      case 'A':
        return [
          cmd,
          span('tok-sep',' '),
          span('tok-num', fmt(seg.rx)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.ry)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.rot)),
          span('tok-sep','  '),
          span('tok-flag', String(seg.large)),
          span('tok-sep',' '),
          span('tok-flag', String(seg.sweep)),
          span('tok-sep','  '),
          span('tok-num', fmt(seg.x)),
          span('tok-sep',' '),
          span('tok-num', fmt(seg.y)),
        ].join('');
      case 'Z':
        return cmd;
      default:
        return '';
    }
  }).join(span('tok-sep', '\n'));
}

// ── Render ───────────────────────────────────────────────────────────────────

function render() {
  const d = buildDString(segments);
  userPath.setAttribute('d', d);
  userPath.setAttribute('stroke', strokeColorEl.value);
  userPath.setAttribute('stroke-width', strokeWidthEl.value);
  userPath.setAttribute('fill', fillOn ? fillColorEl.value : 'none');

  // Sync code box
  codeOutput.innerHTML = highlightD(segments);

  // Rebuild draggable point markers and overlay lines
  renderPoints();
  renderOverlay();

  // Update close-path hint visibility
  const anchor = getFirstAnchor();
  if (anchor && segments.length > 1 && !isClosed) {
    closeHint.setAttribute('cx', anchor.x);
    closeHint.setAttribute('cy', anchor.y);
    closeHint.setAttribute('opacity', '0.6');
  } else {
    closeHint.setAttribute('opacity', '0');
  }
}

function getFirstAnchor() {
  if (segments.length === 0) return null;
  return { x: segments[0].x, y: segments[0].y };
}

// ── Point rendering ──────────────────────────────────────────────────────────

const ANCHOR_COLORS = { M: '#ff6b6b', L: '#74c0fc', Q: '#69db7c', C: '#da77f2', A: '#ffa94d' };
const CONTROL_COLOR = '#ffffff';
const CONTROL_OPACITY = '0.55';

function renderPoints() {
  pointLayer.innerHTML = '';
  labelLayer.innerHTML = '';

  segments.forEach((seg, i) => {
    if (seg.type === 'Z') return;

    // Anchor point
    const anchorColor = ANCHOR_COLORS[seg.type] || '#cccccc';
    const anchor = svgEl('circle', {
      cx: seg.x,
      cy: seg.y,
      r: '6',
      fill: anchorColor,
      stroke: '#08080f',
      'stroke-width': '2',
      class: 'pt-anchor',
      'data-seg': i,
      'data-role': 'anchor',
    });
    pointLayer.appendChild(anchor);

    // Coordinate label near anchor
    const label = svgEl('text', {
      x: seg.x + 9,
      y: seg.y - 9,
      'font-family': "'Cascadia Code','Fira Code',monospace",
      'font-size': '9',
      fill: anchorColor,
      opacity: '0.75',
    });
    label.textContent = `${fmt(seg.x)},${fmt(seg.y)}`;
    labelLayer.appendChild(label);

    // Control points for Q
    if (seg.type === 'Q') {
      const cp = svgEl('circle', {
        cx: seg.cpx,
        cy: seg.cpy,
        r: '5',
        fill: CONTROL_COLOR,
        stroke: '#69db7c',
        'stroke-width': '1.5',
        opacity: CONTROL_OPACITY,
        class: 'pt-control',
        'data-seg': i,
        'data-role': 'cp',
      });
      pointLayer.appendChild(cp);
    }

    // Control points for C
    if (seg.type === 'C') {
      const cp1 = svgEl('circle', {
        cx: seg.cp1x,
        cy: seg.cp1y,
        r: '5',
        fill: CONTROL_COLOR,
        stroke: '#da77f2',
        'stroke-width': '1.5',
        opacity: CONTROL_OPACITY,
        class: 'pt-control',
        'data-seg': i,
        'data-role': 'cp1',
      });
      pointLayer.appendChild(cp1);

      const cp2 = svgEl('circle', {
        cx: seg.cp2x,
        cy: seg.cp2y,
        r: '5',
        fill: CONTROL_COLOR,
        stroke: '#da77f2',
        'stroke-width': '1.5',
        opacity: CONTROL_OPACITY,
        class: 'pt-control',
        'data-seg': i,
        'data-role': 'cp2',
      });
      pointLayer.appendChild(cp2);
    }
  });
}

function renderOverlay() {
  overlayLayer.innerHTML = '';

  segments.forEach((seg, i) => {
    if (seg.type === 'Q') {
      // Tie line from previous anchor to control point and from cp to anchor
      const prevAnchor = getPrevAnchor(i);
      if (prevAnchor) {
        overlayLayer.appendChild(svgEl('line', {
          x1: prevAnchor.x, y1: prevAnchor.y,
          x2: seg.cpx, y2: seg.cpy,
          stroke: '#69db7c', 'stroke-width': '1',
          'stroke-dasharray': '3 3', opacity: '0.4',
          class: 'cp-line',
        }));
      }
      overlayLayer.appendChild(svgEl('line', {
        x1: seg.cpx, y1: seg.cpy,
        x2: seg.x, y2: seg.y,
        stroke: '#69db7c', 'stroke-width': '1',
        'stroke-dasharray': '3 3', opacity: '0.4',
        class: 'cp-line',
      }));
    }

    if (seg.type === 'C') {
      const prevAnchor = getPrevAnchor(i);
      if (prevAnchor) {
        overlayLayer.appendChild(svgEl('line', {
          x1: prevAnchor.x, y1: prevAnchor.y,
          x2: seg.cp1x, y2: seg.cp1y,
          stroke: '#da77f2', 'stroke-width': '1',
          'stroke-dasharray': '3 3', opacity: '0.4',
          class: 'cp-line',
        }));
      }
      overlayLayer.appendChild(svgEl('line', {
        x1: seg.cp2x, y1: seg.cp2y,
        x2: seg.x, y2: seg.y,
        stroke: '#da77f2', 'stroke-width': '1',
        'stroke-dasharray': '3 3', opacity: '0.4',
        class: 'cp-line',
      }));
    }
  });
}

/**
 * Return the anchor coordinates of the segment just before index i,
 * skipping Z segments. Used to draw control-point tie lines.
 */
function getPrevAnchor(i) {
  for (let j = i - 1; j >= 0; j--) {
    const s = segments[j];
    if (s.type !== 'Z' && s.x !== undefined) return { x: s.x, y: s.y };
  }
  return null;
}

// ── Preview (ghost line following cursor) ────────────────────────────────────

function updatePreview(svgPt) {
  if (segments.length === 0 || isClosed) {
    previewPath.setAttribute('d', '');
    return;
  }

  const last = getLastAnchor();
  if (!last) { previewPath.setAttribute('d', ''); return; }

  const { x, y } = svgPt;

  switch (currentMode) {
    case 'L': {
      previewPath.setAttribute('d', `M ${last.x} ${last.y} L ${x} ${y}`);
      break;
    }
    case 'Q': {
      // Preview control point at midpoint between last anchor and cursor
      const mcpx = Math.round((last.x + x) / 2);
      const mcpy = Math.round((last.y + y) / 2) - 40;
      previewPath.setAttribute('d', `M ${last.x} ${last.y} Q ${mcpx} ${mcpy} ${x} ${y}`);
      break;
    }
    case 'C': {
      const d = Math.round(Math.hypot(x - last.x, y - last.y) / 3);
      const cp1x = last.x + d;
      const cp1y = last.y;
      const cp2x = x - d;
      const cp2y = y;
      previewPath.setAttribute('d', `M ${last.x} ${last.y} C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${x} ${y}`);
      break;
    }
    case 'A': {
      const { rx, ry, rot, large, sweep } = arcParams;
      previewPath.setAttribute('d', `M ${last.x} ${last.y} A ${rx} ${ry} ${rot} ${large} ${sweep} ${x} ${y}`);
      break;
    }
  }
}

function getLastAnchor() {
  for (let i = segments.length - 1; i >= 0; i--) {
    const s = segments[i];
    if (s.type !== 'Z' && s.x !== undefined) return { x: s.x, y: s.y };
  }
  return null;
}

// ── Adding segments ──────────────────────────────────────────────────────────

function addPoint(x, y) {
  if (isClosed) return;

  // First point always becomes M
  if (segments.length === 0) {
    segments.push({ type: 'M', x, y });
    render();
    return;
  }

  const last = getLastAnchor();
  if (!last) return;

  switch (currentMode) {
    case 'L':
      segments.push({ type: 'L', x, y });
      break;

    case 'Q': {
      // Default control point between last anchor and new point, offset upward
      const cpx = Math.round((last.x + x) / 2);
      const cpy = Math.round((last.y + y) / 2) - 40;
      segments.push({ type: 'Q', x, y, cpx, cpy });
      break;
    }

    case 'C': {
      // Default control points: 1/3 and 2/3 along the segment
      const dx = x - last.x;
      const dy = y - last.y;
      const perpX = -dy * 0.25;
      const perpY =  dx * 0.25;
      const cp1x = Math.round(last.x + dx * 0.33 + perpX);
      const cp1y = Math.round(last.y + dy * 0.33 + perpY);
      const cp2x = Math.round(last.x + dx * 0.67 - perpX);
      const cp2y = Math.round(last.y + dy * 0.67 - perpY);
      segments.push({ type: 'C', x, y, cp1x, cp1y, cp2x, cp2y });
      break;
    }

    case 'A': {
      const { rx, ry, rot, large, sweep } = arcParams;
      segments.push({ type: 'A', x, y, rx, ry, rot, large, sweep });
      break;
    }
  }

  render();
}

// ── Close / Undo / Clear ─────────────────────────────────────────────────────

function closePath() {
  if (segments.length < 2 || isClosed) return;
  segments.push({ type: 'Z' });
  isClosed = true;
  previewPath.setAttribute('d', '');
  render();
  updateHint();
}

function undo() {
  if (segments.length === 0) return;
  segments.pop();
  isClosed = segments.length > 0 && segments[segments.length - 1].type === 'Z';
  render();
  updateHint();
}

function clearAll() {
  segments = [];
  isClosed = false;
  previewPath.setAttribute('d', '');
  closeHint.setAttribute('opacity', '0');
  render();
  updateHint();
}

// ── Dragging points ──────────────────────────────────────────────────────────

function startDrag(e, segIdx, role) {
  e.stopPropagation();
  dragTarget = { segIdx, role };
  dragStartSVG = clientToSVG(e.clientX, e.clientY);
  dragStartData = JSON.parse(JSON.stringify(segments[segIdx]));
  svg.style.cursor = 'grabbing';
}

function onDragMove(e) {
  if (!dragTarget) return;
  const { segIdx, role } = dragTarget;
  const pt = clientToSVG(e.clientX, e.clientY);
  const seg = segments[segIdx];

  const dx = pt.x - dragStartSVG.x;
  const dy = pt.y - dragStartSVG.y;
  const src = dragStartData;

  switch (role) {
    case 'anchor':
      seg.x = Math.round(src.x + dx);
      seg.y = Math.round(src.y + dy);
      // If it is the M point, we must not move its control points (they belong
      // to the NEXT segment), but do move the next segment's cp1 for C if needed.
      // Keep it simple: just move anchor.
      break;
    case 'cp':
      seg.cpx = Math.round(src.cpx + dx);
      seg.cpy = Math.round(src.cpy + dy);
      break;
    case 'cp1':
      seg.cp1x = Math.round(src.cp1x + dx);
      seg.cp1y = Math.round(src.cp1y + dy);
      break;
    case 'cp2':
      seg.cp2x = Math.round(src.cp2x + dx);
      seg.cp2y = Math.round(src.cp2y + dy);
      break;
  }

  render();
}

function endDrag() {
  dragTarget = null;
  dragStartSVG = null;
  dragStartData = null;
  svg.style.cursor = 'crosshair';
}

// ── Pointer proximity: detect if near first anchor for close-path snapping ───

const SNAP_DISTANCE = 18; // SVG units

function isNearFirstAnchor(x, y) {
  const first = getFirstAnchor();
  if (!first || segments.length < 2) return false;
  return Math.hypot(x - first.x, y - first.y) <= SNAP_DISTANCE;
}

// ── Canvas click handler ─────────────────────────────────────────────────────

svg.addEventListener('click', (e) => {
  // Ignore if the click originated on a draggable point
  if (e.target.closest('#point-layer')) return;
  if (isClosed) return;

  const pt = clientToSVG(e.clientX, e.clientY);

  // Snap-to-close: clicking near first anchor closes the path
  if (segments.length >= 2 && isNearFirstAnchor(pt.x, pt.y)) {
    closePath();
    return;
  }

  addPoint(pt.x, pt.y);
  updateHint();
});

// ── Mouse-move: update preview and coordinate readout ───────────────────────

svg.addEventListener('mousemove', (e) => {
  if (dragTarget) {
    onDragMove(e);
    return;
  }

  const pt = clientToSVG(e.clientX, e.clientY);
  coordXY.textContent = `x: ${pt.x}  y: ${pt.y}`;

  if (!isClosed) {
    updatePreview(pt);

    // Pulse close-hint when near first point
    if (segments.length >= 2 && isNearFirstAnchor(pt.x, pt.y)) {
      closeHint.setAttribute('opacity', '1');
      closeHint.setAttribute('stroke', '#ffe066');
    } else if (segments.length > 0) {
      const first = getFirstAnchor();
      if (first) {
        closeHint.setAttribute('cx', first.x);
        closeHint.setAttribute('cy', first.y);
        closeHint.setAttribute('opacity', segments.length >= 2 ? '0.6' : '0');
      }
    }
  }
});

svg.addEventListener('mouseleave', () => {
  previewPath.setAttribute('d', '');
  coordXY.textContent = 'x: —  y: —';
});

// ── Point drag wiring ────────────────────────────────────────────────────────

// Delegate mousedown on point layer
pointLayer.addEventListener('mousedown', (e) => {
  const target = e.target.closest('[data-seg]');
  if (!target) return;
  e.preventDefault();
  const segIdx = parseInt(target.dataset.seg, 10);
  const role   = target.dataset.role;
  startDrag(e, segIdx, role);
});

window.addEventListener('mousemove', (e) => {
  if (dragTarget) onDragMove(e);
});

window.addEventListener('mouseup', () => {
  if (dragTarget) endDrag();
});

// Touch drag support
pointLayer.addEventListener('touchstart', (e) => {
  const target = e.target.closest('[data-seg]');
  if (!target) return;
  e.preventDefault();
  const touch = e.touches[0];
  const segIdx = parseInt(target.dataset.seg, 10);
  const role   = target.dataset.role;
  startDrag(touch, segIdx, role);
}, { passive: false });

window.addEventListener('touchmove', (e) => {
  if (dragTarget) {
    e.preventDefault();
    onDragMove(e.touches[0]);
  }
}, { passive: false });

window.addEventListener('touchend', () => {
  if (dragTarget) endDrag();
});

// ── Keyboard shortcuts ───────────────────────────────────────────────────────

window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  // Don't hijack input/range focus
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

  if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
    e.preventDefault();
    undo();
    return;
  }

  // Mode shortcuts
  const keyMap = { l: 'L', q: 'Q', c: 'C', a: 'A',
                   L: 'L', Q: 'Q', C: 'C', A: 'A' };
  if (keyMap[e.key]) {
    setMode(keyMap[e.key]);
    return;
  }

  if (e.key === 'z' || e.key === 'Z') {
    closePath();
  }
});

// ── Mode switching ───────────────────────────────────────────────────────────

const modeBtns = document.querySelectorAll('.mode-btn');

// Hex colors keyed by mode letter, used for inline labels
const modeColors = { L: '#74c0fc', Q: '#69db7c', C: '#da77f2', A: '#ffa94d' };

function renderModeLabel() {
  const color = modeColors[currentMode] || 'var(--accent)';
  coordMode.innerHTML = `Mode: <strong style="color:${color}">${currentMode}</strong>`;
}

function setMode(mode) {
  currentMode = mode;
  modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  arcPanel.classList.toggle('visible', mode === 'A');
  renderModeLabel();
  updateHint();
}

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

// ── Action buttons ───────────────────────────────────────────────────────────

closePathBtn.addEventListener('click', closePath);
undoBtn.addEventListener('click', undo);
clearBtn.addEventListener('click', clearAll);

// ── Style controls ───────────────────────────────────────────────────────────

strokeColorEl.addEventListener('input', render);

strokeWidthEl.addEventListener('input', () => {
  strokeWidthVal.textContent = strokeWidthEl.value;
  render();
});

fillToggleBtn.addEventListener('click', () => {
  fillOn = !fillOn;
  fillToggleBtn.textContent = `fill: ${fillOn ? 'on' : 'off'}`;
  fillToggleBtn.classList.toggle('on', fillOn);
  fillColorWrap.style.display = fillOn ? 'flex' : 'none';
  render();
});

fillColorEl.addEventListener('input', render);

// ── Arc panel controls ───────────────────────────────────────────────────────

function syncArcPanel() {
  arcParams.rx    = parseInt(arcRxEl.value,  10);
  arcParams.ry    = parseInt(arcRyEl.value,  10);
  arcParams.rot   = parseInt(arcRotEl.value, 10);
  arcRxVal.textContent  = arcParams.rx;
  arcRyVal.textContent  = arcParams.ry;
  arcRotVal.textContent = arcParams.rot;

  // Update any existing A segments if they haven't been customised
  // (We leave existing segments as-is — only new ones use current params.)
}

arcRxEl.addEventListener('input', syncArcPanel);
arcRyEl.addEventListener('input', syncArcPanel);
arcRotEl.addEventListener('input', syncArcPanel);

arcLargeBtn.addEventListener('click', () => {
  arcParams.large = arcParams.large === 0 ? 1 : 0;
  arcLargeBtn.dataset.value = arcParams.large;
  arcLargeBtn.textContent   = arcParams.large;
  arcLargeBtn.classList.toggle('on', arcParams.large === 1);
});

arcSweepBtn.addEventListener('click', () => {
  arcParams.sweep = arcParams.sweep === 0 ? 1 : 0;
  arcSweepBtn.dataset.value = arcParams.sweep;
  arcSweepBtn.textContent   = arcParams.sweep;
  arcSweepBtn.classList.toggle('on', arcParams.sweep === 1);
});

// ── Copy-to-clipboard ────────────────────────────────────────────────────────

function copyD() {
  const d = buildDString(segments);
  if (!d) return;
  navigator.clipboard.writeText(d).then(() => {
    copyHint.textContent = 'copied!';
    copyHint.classList.add('copied');
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
      copyHint.classList.remove('copied');
    }, 1800);
  }).catch(() => {
    // Fallback: select text
    const range = document.createRange();
    range.selectNodeContents(codeOutput);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  });
}

codeOutput.addEventListener('click', copyD);
copyHint.addEventListener('click', copyD);

codeOutput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') copyD();
});

// ── Hint text ────────────────────────────────────────────────────────────────

function updateHint() {
  if (segments.length === 0) {
    coordHintEl.textContent = 'Click to place first point (M)';
    return;
  }
  if (isClosed) {
    coordHintEl.textContent = 'Path closed (Z) — clear to start over, or undo to continue';
    return;
  }

  const hintMap = {
    L: 'Click to add a straight line segment',
    Q: 'Click to add a quadratic curve — drag the white diamond to reshape',
    C: 'Click to add a cubic curve — drag both white diamonds to reshape',
    A: 'Click to add an arc — adjust rx, ry, flags in the panel above',
  };
  const extra = segments.length >= 2 ? ' — click near the first point to close (Z)' : '';
  coordHintEl.textContent = (hintMap[currentMode] || '') + extra;
}

// ── Initial state ────────────────────────────────────────────────────────────

renderModeLabel();
updateHint();
render();
