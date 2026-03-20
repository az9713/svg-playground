import { initDemo } from '../../shared/demo-contract.js';

// ── Shell integration ────────────────────────────────────────────────────────
initDemo({
  onSkinChange(_skin, _variables) {
    renderAll();
  },
});

// ── SVG namespace ────────────────────────────────────────────────────────────
const SVG_NS = 'http://www.w3.org/2000/svg';

// ── Constants ────────────────────────────────────────────────────────────────
const VIEWBOX_W = 640;
const VIEWBOX_H = 360;
const GRADIENT_ID = 'mainGradient';

// Handle sizes (in SVG user units)
const HANDLE_R = 9;
const FOCAL_R  = 6;

// Colours used for handle rings
const HANDLE_COLOR_START  = '#00d4ff';
const HANDLE_COLOR_END    = '#ff79c6';
const HANDLE_COLOR_CENTER = '#ffd93d';
const HANDLE_COLOR_FOCAL  = '#ff9f43';
const HANDLE_COLOR_RADIUS = '#6bcb77';

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  type: 'linear',     // 'linear' | 'radial'
  shape: 'rect',      // 'rect' | 'circle' | 'text' | 'star'
  spreadMethod: 'pad',
  gradientUnits: 'objectBoundingBox',

  // Linear endpoints — in objectBoundingBox fractions [0..1]
  linear: { x1: 0, y1: 0.5, x2: 1, y2: 0.5 },

  // Radial params — also in objectBoundingBox fractions
  radial: { cx: 0.5, cy: 0.5, r: 0.5, fx: 0.4, fy: 0.4 },

  // Color stops
  stops: [
    { id: uid(), offset: 0,    color: '#00d4ff', opacity: 1 },
    { id: uid(), offset: 0.5,  color: '#c77dff', opacity: 1 },
    { id: uid(), offset: 1,    color: '#ff79c6', opacity: 1 },
  ],

  // Which stop is selected for editing
  selectedStopId: null,
};

// ── Simple UID ───────────────────────────────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2, 9);
}

// ── DOM refs ─────────────────────────────────────────────────────────────────
const svg            = document.getElementById('previewSvg');
const stopBarContainer = document.getElementById('stopBarContainer');
const stopBarTrack   = document.getElementById('stopBarTrack');
const stopEditor     = document.getElementById('stopEditor');
const codeOutput     = document.getElementById('codeOutput');
const copyHint       = document.getElementById('copyHint');
const hintStrip      = document.getElementById('hintStrip');

// ── Coordinate helpers ───────────────────────────────────────────────────────

/**
 * Convert an SVG-space point (fractions 0..1) to a client-space point,
 * accounting for the SVG's current bounding rect and viewBox scaling.
 */
function svgFractionToClient(fx, fy) {
  const rect = svg.getBoundingClientRect();
  const scaleX = rect.width  / VIEWBOX_W;
  const scaleY = rect.height / VIEWBOX_H;

  // shape bounding box in SVG units (from getShapeBox)
  const box = getShapeBox();
  const x = box.x + fx * box.w;
  const y = box.y + fy * box.h;

  return {
    x: rect.left + x * scaleX,
    y: rect.top  + y * scaleY,
  };
}

/**
 * Convert a clientX/Y position to objectBoundingBox fractions relative
 * to the current shape's bounding box.
 */
function clientToFraction(clientX, clientY) {
  const rect = svg.getBoundingClientRect();
  const scaleX = rect.width  / VIEWBOX_W;
  const scaleY = rect.height / VIEWBOX_H;

  const svgX = (clientX - rect.left)  / scaleX;
  const svgY = (clientY - rect.top)   / scaleY;

  const box = getShapeBox();
  return {
    fx: (svgX - box.x) / box.w,
    fy: (svgY - box.y) / box.h,
  };
}

/**
 * Convert objectBoundingBox fractions to SVG user-space coordinates.
 */
function fractionToSvgPt(fx, fy) {
  const box = getShapeBox();
  return {
    x: box.x + fx * box.w,
    y: box.y + fy * box.h,
  };
}

/**
 * Returns the bounding box of the drawn shape in SVG user units.
 * Used for objectBoundingBox positioning of handles.
 * When gradientUnits is userSpaceOnUse we still display handles in the same
 * positions; the gradient definition coordinates are simply the raw SVG values.
 */
function getShapeBox() {
  switch (state.shape) {
    case 'rect':
      return { x: 80,  y: 60,  w: 480, h: 240 };
    case 'circle':
      return { x: 170, y: 55,  w: 300, h: 250 };
    case 'text':
      return { x: 60,  y: 115, w: 520, h: 130 };
    case 'star':
      return { x: 145, y: 40,  w: 350, h: 280 };
    default:
      return { x: 80,  y: 60,  w: 480, h: 240 };
  }
}

// ── Gradient definition builder ───────────────────────────────────────────────
function buildGradientDef() {
  // Remove existing gradient
  const defs = svg.querySelector('defs');
  defs.innerHTML = '';

  const box  = getShapeBox();
  const tag  = state.type === 'linear' ? 'linearGradient' : 'radialGradient';
  const grad = document.createElementNS(SVG_NS, tag);
  grad.setAttribute('id', GRADIENT_ID);
  grad.setAttribute('spreadMethod', state.spreadMethod);
  grad.setAttribute('gradientUnits', state.gradientUnits);

  if (state.type === 'linear') {
    const { x1, y1, x2, y2 } = state.linear;
    if (state.gradientUnits === 'objectBoundingBox') {
      grad.setAttribute('x1', fmt(x1));
      grad.setAttribute('y1', fmt(y1));
      grad.setAttribute('x2', fmt(x2));
      grad.setAttribute('y2', fmt(y2));
    } else {
      // userSpaceOnUse: convert fractions to absolute SVG coordinates
      grad.setAttribute('x1', fmt(box.x + x1 * box.w));
      grad.setAttribute('y1', fmt(box.y + y1 * box.h));
      grad.setAttribute('x2', fmt(box.x + x2 * box.w));
      grad.setAttribute('y2', fmt(box.y + y2 * box.h));
    }
  } else {
    const { cx, cy, r, fx, fy } = state.radial;
    if (state.gradientUnits === 'objectBoundingBox') {
      grad.setAttribute('cx', fmt(cx));
      grad.setAttribute('cy', fmt(cy));
      grad.setAttribute('r',  fmt(r));
      grad.setAttribute('fx', fmt(fx));
      grad.setAttribute('fy', fmt(fy));
    } else {
      grad.setAttribute('cx', fmt(box.x + cx * box.w));
      grad.setAttribute('cy', fmt(box.y + cy * box.h));
      grad.setAttribute('r',  fmt(r  * Math.min(box.w, box.h)));
      grad.setAttribute('fx', fmt(box.x + fx * box.w));
      grad.setAttribute('fy', fmt(box.y + fy * box.h));
    }
  }

  // Add sorted stops
  const sortedStops = [...state.stops].sort((a, b) => a.offset - b.offset);
  for (const s of sortedStops) {
    const stop = document.createElementNS(SVG_NS, 'stop');
    stop.setAttribute('offset', fmt(s.offset));
    stop.setAttribute('stop-color', s.color);
    stop.setAttribute('stop-opacity', fmt(s.opacity));
    grad.appendChild(stop);
  }

  defs.appendChild(grad);
}

// ── Shape renderer ────────────────────────────────────────────────────────────
function buildShape() {
  // Remove existing shape (not defs, not handle group)
  svg.querySelectorAll('.grad-shape').forEach(el => el.remove());

  const fill = `url(#${GRADIENT_ID})`;
  let el;

  switch (state.shape) {
    case 'rect': {
      el = document.createElementNS(SVG_NS, 'rect');
      el.setAttribute('x',  80);
      el.setAttribute('y',  60);
      el.setAttribute('width',  480);
      el.setAttribute('height', 240);
      el.setAttribute('rx', 14);
      break;
    }
    case 'circle': {
      el = document.createElementNS(SVG_NS, 'circle');
      el.setAttribute('cx', 320);
      el.setAttribute('cy', 180);
      el.setAttribute('r',  150);
      break;
    }
    case 'text': {
      el = document.createElementNS(SVG_NS, 'text');
      el.setAttribute('x',   320);
      el.setAttribute('y',   210);
      el.setAttribute('text-anchor', 'middle');
      el.setAttribute('dominant-baseline', 'middle');
      el.setAttribute('font-size',   '110');
      el.setAttribute('font-weight', '900');
      el.setAttribute('font-family', "'Segoe UI', system-ui, sans-serif");
      el.setAttribute('letter-spacing', '-2');
      el.textContent = 'SVG';
      break;
    }
    case 'star': {
      el = document.createElementNS(SVG_NS, 'polygon');
      el.setAttribute('points', starPoints(320, 180, 130, 55, 5));
      break;
    }
  }

  el.setAttribute('fill', fill);
  el.classList.add('grad-shape');
  // Insert before the handles group so it sits behind
  const handlesGroup = svg.querySelector('#handlesGroup');
  svg.insertBefore(el, handlesGroup);
}

/**
 * Generate polygon points for a star shape.
 * @param {number} cx - Center X
 * @param {number} cy - Center Y
 * @param {number} outerR - Outer radius
 * @param {number} innerR - Inner radius
 * @param {number} points - Number of star points
 */
function starPoints(cx, cy, outerR, innerR, points) {
  const pts = [];
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const r     = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(' ');
}

// ── Handle renderer ───────────────────────────────────────────────────────────

/**
 * Ensure the handles group exists, then populate it.
 */
function buildHandles() {
  let g = svg.querySelector('#handlesGroup');
  if (!g) {
    g = document.createElementNS(SVG_NS, 'g');
    g.setAttribute('id', 'handlesGroup');
    svg.appendChild(g);
  }
  g.innerHTML = '';

  if (state.type === 'linear') {
    buildLinearHandles(g);
  } else {
    buildRadialHandles(g);
  }
}

function makeHandle(g, id, x, y, color, label, radius = HANDLE_R) {
  // Drop shadow filter (defined once)
  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', fmt(x));
  circle.setAttribute('cy', fmt(y));
  circle.setAttribute('r',  radius);
  circle.setAttribute('fill', color);
  circle.setAttribute('fill-opacity', '0.25');
  circle.setAttribute('stroke', color);
  circle.setAttribute('stroke-width', '2');
  circle.setAttribute('class', 'handle');
  circle.setAttribute('data-handle', id);
  circle.setAttribute('aria-label', label);
  circle.setAttribute('role', 'slider');
  circle.style.cursor = 'grab';

  // Inner dot
  const dot = document.createElementNS(SVG_NS, 'circle');
  dot.setAttribute('cx', fmt(x));
  dot.setAttribute('cy', fmt(y));
  dot.setAttribute('r',  Math.floor(radius / 2.5));
  dot.setAttribute('fill', color);
  dot.setAttribute('pointer-events', 'none');

  g.appendChild(circle);
  g.appendChild(dot);

  return { circle, dot };
}

function buildLinearHandles(g) {
  const { x1, y1, x2, y2 } = state.linear;
  const p1 = fractionToSvgPt(x1, y1);
  const p2 = fractionToSvgPt(x2, y2);

  // Guide line between the two points
  const line = document.createElementNS(SVG_NS, 'line');
  line.setAttribute('x1', fmt(p1.x));
  line.setAttribute('y1', fmt(p1.y));
  line.setAttribute('x2', fmt(p2.x));
  line.setAttribute('y2', fmt(p2.y));
  line.setAttribute('stroke', 'rgba(255,255,255,0.2)');
  line.setAttribute('stroke-width', '1.5');
  line.setAttribute('stroke-dasharray', '5,4');
  line.setAttribute('pointer-events', 'none');
  line.setAttribute('id', 'linearGuideLine');
  g.appendChild(line);

  // Start handle
  makeHandle(g, 'linear-start', p1.x, p1.y, HANDLE_COLOR_START, 'Gradient start point');
  // End handle
  makeHandle(g, 'linear-end',   p2.x, p2.y, HANDLE_COLOR_END,   'Gradient end point');
}

function buildRadialHandles(g) {
  const { cx, cy, r, fx, fy } = state.radial;
  const center = fractionToSvgPt(cx, cy);
  const focal  = fractionToSvgPt(fx, fy);
  const box    = getShapeBox();

  // Radius in SVG units (use smallest box dimension for consistent look)
  const radiusUU = r * Math.min(box.w, box.h);

  // Radius ring
  const ring = document.createElementNS(SVG_NS, 'circle');
  ring.setAttribute('cx', fmt(center.x));
  ring.setAttribute('cy', fmt(center.y));
  ring.setAttribute('r',  fmt(radiusUU));
  ring.setAttribute('fill', 'none');
  ring.setAttribute('stroke', 'rgba(255,255,255,0.15)');
  ring.setAttribute('stroke-width', '1.5');
  ring.setAttribute('stroke-dasharray', '5,4');
  ring.setAttribute('pointer-events', 'none');
  ring.setAttribute('id', 'radialRing');
  g.appendChild(ring);

  // Line from center to radius handle
  const radiusPt = {
    x: center.x + radiusUU,
    y: center.y,
  };
  const rLine = document.createElementNS(SVG_NS, 'line');
  rLine.setAttribute('x1', fmt(center.x));
  rLine.setAttribute('y1', fmt(center.y));
  rLine.setAttribute('x2', fmt(radiusPt.x));
  rLine.setAttribute('y2', fmt(radiusPt.y));
  rLine.setAttribute('stroke', 'rgba(107,203,119,0.3)');
  rLine.setAttribute('stroke-width', '1.5');
  rLine.setAttribute('pointer-events', 'none');
  rLine.setAttribute('id', 'radialRLine');
  g.appendChild(rLine);

  // Line from center to focal point
  const fLine = document.createElementNS(SVG_NS, 'line');
  fLine.setAttribute('x1', fmt(center.x));
  fLine.setAttribute('y1', fmt(center.y));
  fLine.setAttribute('x2', fmt(focal.x));
  fLine.setAttribute('y2', fmt(focal.y));
  fLine.setAttribute('stroke', 'rgba(255,159,67,0.4)');
  fLine.setAttribute('stroke-width', '1.5');
  fLine.setAttribute('pointer-events', 'none');
  fLine.setAttribute('id', 'radialFLine');
  g.appendChild(fLine);

  // Radius handle — on the right side of the ring
  makeHandle(g, 'radial-radius', radiusPt.x, radiusPt.y, HANDLE_COLOR_RADIUS, 'Gradient radius', HANDLE_R);

  // Center handle
  makeHandle(g, 'radial-center', center.x, center.y, HANDLE_COLOR_CENTER, 'Gradient center', HANDLE_R);

  // Focal point handle (smaller)
  makeHandle(g, 'radial-focal',  focal.x,  focal.y,  HANDLE_COLOR_FOCAL,  'Gradient focal point', FOCAL_R);
}

// ── Drag handling ─────────────────────────────────────────────────────────────

let dragState = null; // { handle: string, startFx, startFy, startClientX, startClientY }

svg.addEventListener('pointerdown', e => {
  const handle = e.target.closest('[data-handle]');
  if (!handle) return;

  const id = handle.dataset.handle;
  e.preventDefault();
  svg.setPointerCapture(e.pointerId);

  // Determine which fraction values we start from
  let startFx, startFy;
  if (state.type === 'linear') {
    const map = {
      'linear-start': { fx: state.linear.x1, fy: state.linear.y1 },
      'linear-end':   { fx: state.linear.x2, fy: state.linear.y2 },
    };
    ({ fx: startFx, fy: startFy } = map[id] || { fx: 0, fy: 0 });
  } else {
    const box = getShapeBox();
    const r   = state.radial.r * Math.min(box.w, box.h);
    const map = {
      'radial-center': { fx: state.radial.cx,  fy: state.radial.cy  },
      'radial-focal':  { fx: state.radial.fx,  fy: state.radial.fy  },
      // Radius handle is at (cx + r/box.w, cy) in fraction space
      'radial-radius': { fx: state.radial.cx + r / box.w, fy: state.radial.cy },
    };
    ({ fx: startFx, fy: startFy } = map[id] || { fx: 0, fy: 0 });
  }

  dragState = {
    handle: id,
    startFx,
    startFy,
    startClientX: e.clientX,
    startClientY: e.clientY,
  };
});

svg.addEventListener('pointermove', e => {
  if (!dragState) return;
  e.preventDefault();

  const rect   = svg.getBoundingClientRect();
  const scaleX = VIEWBOX_W / rect.width;
  const scaleY = VIEWBOX_H / rect.height;

  const box = getShapeBox();
  const dxFrac = ((e.clientX - dragState.startClientX) * scaleX) / box.w;
  const dyFrac = ((e.clientY - dragState.startClientY) * scaleY) / box.h;

  const newFx = clamp(dragState.startFx + dxFrac, -0.5, 1.5);
  const newFy = clamp(dragState.startFy + dyFrac, -0.5, 1.5);

  const id = dragState.handle;

  if (state.type === 'linear') {
    if (id === 'linear-start') {
      state.linear.x1 = newFx;
      state.linear.y1 = newFy;
    } else if (id === 'linear-end') {
      state.linear.x2 = newFx;
      state.linear.y2 = newFy;
    }
  } else {
    if (id === 'radial-center') {
      state.radial.cx = newFx;
      state.radial.cy = newFy;
    } else if (id === 'radial-focal') {
      state.radial.fx = newFx;
      state.radial.fy = newFy;
    } else if (id === 'radial-radius') {
      // radius handle sits at (cx + r, cy) in SVG units
      // so new r = distance from center in box-min units
      const svgDx = (newFx - state.radial.cx) * box.w;
      const svgDy = (newFy - state.radial.cy) * box.h;
      const dist  = Math.sqrt(svgDx * svgDx + svgDy * svgDy);
      state.radial.r = clamp(dist / Math.min(box.w, box.h), 0.05, 1.5);
    }
  }

  renderAll();
});

svg.addEventListener('pointerup', () => {
  dragState = null;
});

svg.addEventListener('pointercancel', () => {
  dragState = null;
});

// ── Stop bar ─────────────────────────────────────────────────────────────────

/**
 * Rebuild the stop bar: gradient background + draggable markers.
 */
function buildStopBar() {
  // Remove existing markers (but keep the track div)
  stopBarContainer.querySelectorAll('.stop-marker').forEach(el => el.remove());

  // Update track gradient CSS
  updateStopBarTrack();

  // Create markers
  for (const stop of state.stops) {
    createStopMarker(stop);
  }
}

function updateStopBarTrack() {
  const sorted = [...state.stops].sort((a, b) => a.offset - b.offset);
  const parts  = sorted.map(s => {
    const hex = hexWithOpacity(s.color, s.opacity);
    return `${hex} ${(s.offset * 100).toFixed(1)}%`;
  });
  stopBarTrack.style.background = `linear-gradient(to right, ${parts.join(', ')})`;
}

function hexWithOpacity(hex, opacity) {
  if (opacity >= 1) return hex;
  // Convert hex + opacity to rgba
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${opacity.toFixed(2)})`;
}

function createStopMarker(stop) {
  const marker = document.createElement('div');
  marker.className = 'stop-marker' + (stop.id === state.selectedStopId ? ' selected' : '');
  marker.dataset.stopId = stop.id;
  marker.style.left = `${stop.offset * 100}%`;
  marker.title = `offset ${(stop.offset * 100).toFixed(0)}% — right-click to remove`;

  const tick = document.createElement('div');
  tick.className = 'stop-marker-tick';

  const pip = document.createElement('div');
  pip.className = 'stop-marker-pip';
  pip.style.background = hexWithOpacity(stop.color, stop.opacity);

  marker.appendChild(tick);
  marker.appendChild(pip);

  // Click to select
  marker.addEventListener('pointerdown', e => {
    e.stopPropagation(); // don't trigger bar's add-stop listener
    selectStop(stop.id);
    beginStopDrag(e, stop.id);
  });

  // Right-click to remove
  marker.addEventListener('contextmenu', e => {
    e.preventDefault();
    removeStop(stop.id);
  });

  stopBarContainer.appendChild(marker);
}

// ── Stop dragging ─────────────────────────────────────────────────────────────

let stopDragState = null;

function beginStopDrag(e, stopId) {
  e.preventDefault();
  stopBarContainer.setPointerCapture(e.pointerId);

  const bar   = stopBarContainer.getBoundingClientRect();
  const track = stopBarTrack.getBoundingClientRect();

  stopDragState = {
    stopId,
    pointerId: e.pointerId,
    trackLeft:  track.left,
    trackWidth: track.width,
  };
}

stopBarContainer.addEventListener('pointermove', e => {
  if (!stopDragState) return;
  e.preventDefault();

  const { trackLeft, trackWidth } = stopDragState;
  const raw    = (e.clientX - trackLeft) / trackWidth;
  const offset = clamp(raw, 0, 1);

  const stop = state.stops.find(s => s.id === stopDragState.stopId);
  if (stop) {
    stop.offset = offset;
    // Move marker visually
    const marker = stopBarContainer.querySelector(`[data-stop-id="${stop.id}"]`);
    if (marker) marker.style.left = `${offset * 100}%`;
    updateStopBarTrack();
    buildGradientDef();
    updateCode();
  }
});

stopBarContainer.addEventListener('pointerup', () => {
  stopDragState = null;
});

stopBarContainer.addEventListener('pointercancel', () => {
  stopDragState = null;
});

// Click on the bar background to add a new stop
stopBarContainer.addEventListener('click', e => {
  // Only fire when clicking directly on the container or track, not on markers
  if (e.target.closest('.stop-marker')) return;

  const track = stopBarTrack.getBoundingClientRect();
  const offset = clamp((e.clientX - track.left) / track.width, 0, 1);

  // Sample the gradient at the clicked offset to suggest a colour
  const color  = sampleGradientColor(offset);

  const newStop = { id: uid(), offset, color, opacity: 1 };
  state.stops.push(newStop);
  state.selectedStopId = newStop.id;

  buildStopBar();
  buildStopEditor();
  buildGradientDef();
  updateCode();
});

/**
 * Linearly interpolate between the two surrounding stops to pick a colour.
 */
function sampleGradientColor(offset) {
  const sorted = [...state.stops].sort((a, b) => a.offset - b.offset);
  if (sorted.length === 0) return '#ffffff';
  if (offset <= sorted[0].offset) return sorted[0].color;
  if (offset >= sorted[sorted.length - 1].offset) return sorted[sorted.length - 1].color;

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (offset >= a.offset && offset <= b.offset) {
      const t = (offset - a.offset) / (b.offset - a.offset);
      return lerpHex(a.color, b.color, t);
    }
  }
  return '#ffffff';
}

function lerpHex(hexA, hexB, t) {
  const ra = parseInt(hexA.slice(1, 3), 16);
  const ga = parseInt(hexA.slice(3, 5), 16);
  const ba = parseInt(hexA.slice(5, 7), 16);
  const rb = parseInt(hexB.slice(1, 3), 16);
  const gb = parseInt(hexB.slice(3, 5), 16);
  const bb = parseInt(hexB.slice(5, 7), 16);
  const r  = Math.round(ra + (rb - ra) * t);
  const g  = Math.round(ga + (gb - ga) * t);
  const b  = Math.round(ba + (bb - ba) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// ── Stop selection and editing ────────────────────────────────────────────────

function selectStop(id) {
  state.selectedStopId = id;
  // Update visual selection
  stopBarContainer.querySelectorAll('.stop-marker').forEach(m => {
    m.classList.toggle('selected', m.dataset.stopId === id);
  });
  buildStopEditor();
}

function removeStop(id) {
  // Must keep at least 2 stops
  if (state.stops.length <= 2) return;

  state.stops = state.stops.filter(s => s.id !== id);
  if (state.selectedStopId === id) {
    state.selectedStopId = state.stops[0]?.id ?? null;
  }

  buildStopBar();
  buildStopEditor();
  buildGradientDef();
  updateCode();
}

function buildStopEditor() {
  const stop = state.stops.find(s => s.id === state.selectedStopId);

  if (!stop) {
    stopEditor.innerHTML = '<span class="no-stop-selected">Click a stop marker to edit it</span>';
    return;
  }

  stopEditor.innerHTML = '';

  // Title
  const title = document.createElement('span');
  title.className = 'stop-editor-title';
  title.textContent = `Stop ${(stop.offset * 100).toFixed(0)}%`;
  stopEditor.appendChild(title);

  // Color field
  {
    const field = document.createElement('div');
    field.className = 'stop-editor-field';

    const lbl = document.createElement('label');
    lbl.textContent = 'stop-color';
    lbl.setAttribute('for', 'stopColorInput');

    const input = document.createElement('input');
    input.type  = 'color';
    input.id    = 'stopColorInput';
    input.value = stop.color;
    input.addEventListener('input', () => {
      stop.color = input.value;
      refreshStopMarker(stop);
      updateStopBarTrack();
      buildGradientDef();
      updateCode();
      title.textContent = `Stop ${(stop.offset * 100).toFixed(0)}%`;
    });

    field.appendChild(lbl);
    field.appendChild(input);
    stopEditor.appendChild(field);
  }

  // Opacity field
  {
    const field = document.createElement('div');
    field.className = 'stop-editor-field';

    const lbl = document.createElement('label');
    lbl.textContent = 'stop-opacity';
    lbl.setAttribute('for', 'stopOpacityInput');

    const input = document.createElement('input');
    input.type  = 'range';
    input.id    = 'stopOpacityInput';
    input.min   = 0;
    input.max   = 1;
    input.step  = 0.01;
    input.value = stop.opacity;

    const display = document.createElement('span');
    display.className = 'val-display';
    display.textContent = stop.opacity.toFixed(2);

    input.addEventListener('input', () => {
      stop.opacity = parseFloat(input.value);
      display.textContent = stop.opacity.toFixed(2);
      refreshStopMarker(stop);
      updateStopBarTrack();
      buildGradientDef();
      updateCode();
    });

    field.appendChild(lbl);
    field.appendChild(input);
    field.appendChild(display);
    stopEditor.appendChild(field);
  }

  // Offset field (fine-tune)
  {
    const field = document.createElement('div');
    field.className = 'stop-editor-field';

    const lbl = document.createElement('label');
    lbl.textContent = 'offset';
    lbl.setAttribute('for', 'stopOffsetInput');

    const input = document.createElement('input');
    input.type  = 'range';
    input.id    = 'stopOffsetInput';
    input.min   = 0;
    input.max   = 1;
    input.step  = 0.001;
    input.value = stop.offset;

    const display = document.createElement('span');
    display.className = 'val-display';
    display.textContent = (stop.offset * 100).toFixed(1) + '%';

    input.addEventListener('input', () => {
      stop.offset = parseFloat(input.value);
      display.textContent = (stop.offset * 100).toFixed(1) + '%';
      title.textContent   = `Stop ${(stop.offset * 100).toFixed(0)}%`;
      // Sync marker position
      const marker = stopBarContainer.querySelector(`[data-stop-id="${stop.id}"]`);
      if (marker) marker.style.left = `${stop.offset * 100}%`;
      updateStopBarTrack();
      buildGradientDef();
      updateCode();
    });

    field.appendChild(lbl);
    field.appendChild(input);
    field.appendChild(display);
    stopEditor.appendChild(field);
  }

  // Remove button
  {
    const btn = document.createElement('button');
    btn.className = 'stop-remove-btn';
    btn.textContent = 'Remove Stop';
    btn.disabled = state.stops.length <= 2;
    btn.addEventListener('click', () => removeStop(stop.id));
    stopEditor.appendChild(btn);
  }
}

function refreshStopMarker(stop) {
  const marker = stopBarContainer.querySelector(`[data-stop-id="${stop.id}"]`);
  if (!marker) return;
  const pip = marker.querySelector('.stop-marker-pip');
  if (pip) pip.style.background = hexWithOpacity(stop.color, stop.opacity);
}

// ── Top-level controls ────────────────────────────────────────────────────────

// Type toggle
document.getElementById('typeGroup').addEventListener('click', e => {
  const btn = e.target.closest('[data-type]');
  if (!btn) return;
  state.type = btn.dataset.type;
  document.querySelectorAll('#typeGroup button').forEach(b =>
    b.classList.toggle('active', b.dataset.type === state.type)
  );
  updateHintStrip();
  renderAll();
});

// Shape toggle
document.getElementById('shapeGroup').addEventListener('click', e => {
  const btn = e.target.closest('[data-shape]');
  if (!btn) return;
  state.shape = btn.dataset.shape;
  document.querySelectorAll('#shapeGroup button').forEach(b =>
    b.classList.toggle('active', b.dataset.shape === state.shape)
  );
  renderAll();
});

// spreadMethod
document.getElementById('spreadMethod').addEventListener('change', e => {
  state.spreadMethod = e.target.value;
  buildGradientDef();
  updateCode();
});

// gradientUnits toggle
document.getElementById('unitsGroup').addEventListener('click', e => {
  const btn = e.target.closest('[data-units]');
  if (!btn) return;
  state.gradientUnits = btn.dataset.units;
  document.querySelectorAll('#unitsGroup button').forEach(b =>
    b.classList.toggle('active', b.dataset.units === state.gradientUnits)
  );
  buildGradientDef();
  updateCode();
});

// ── Code output ───────────────────────────────────────────────────────────────

function updateCode() {
  const lines = buildCodeLines();
  codeOutput.innerHTML = lines.join('\n');
}

/**
 * Build syntax-highlighted HTML lines for the gradient definition + shape usage.
 */
function buildCodeLines() {
  const box    = getShapeBox();
  const spread = state.spreadMethod;
  const units  = state.gradientUnits;
  const sorted = [...state.stops].sort((a, b) => a.offset - b.offset);

  const lines = [];

  // Gradient opening tag
  if (state.type === 'linear') {
    const { x1, y1, x2, y2 } = state.linear;
    const attrs = units === 'objectBoundingBox'
      ? { x1: fmt(x1), y1: fmt(y1), x2: fmt(x2), y2: fmt(y2) }
      : {
          x1: fmt(box.x + x1 * box.w),
          y1: fmt(box.y + y1 * box.h),
          x2: fmt(box.x + x2 * box.w),
          y2: fmt(box.y + y2 * box.h),
        };

    lines.push(
      tag('linearGradient', {
        id: GRADIENT_ID,
        gradientUnits: units,
        spreadMethod:  spread,
        ...attrs,
      }, true)
    );
  } else {
    const { cx, cy, r, fx, fy } = state.radial;
    const attrs = units === 'objectBoundingBox'
      ? { cx: fmt(cx), cy: fmt(cy), r: fmt(r), fx: fmt(fx), fy: fmt(fy) }
      : {
          cx: fmt(box.x + cx * box.w),
          cy: fmt(box.y + cy * box.h),
          r:  fmt(r * Math.min(box.w, box.h)),
          fx: fmt(box.x + fx * box.w),
          fy: fmt(box.y + fy * box.h),
        };

    lines.push(
      tag('radialGradient', {
        id: GRADIENT_ID,
        gradientUnits: units,
        spreadMethod:  spread,
        ...attrs,
      }, true)
    );
  }

  // Stops
  for (const s of sorted) {
    lines.push(
      '  ' + selfTag('stop', {
        offset: fmt(s.offset),
        'stop-color':   s.color,
        'stop-opacity': fmt(s.opacity),
      })
    );
  }

  // Closing tag
  const closingTagName = state.type === 'linear' ? 'linearGradient' : 'radialGradient';
  lines.push(`<span class="tok-close">&lt;/${closingTagName}&gt;</span>`);
  lines.push('');

  // Shape usage
  const shapeLine = buildShapeCodeLine();
  lines.push(shapeLine);

  return lines;
}

/**
 * Build the opening tag HTML (does not self-close, ends with >).
 */
function tag(name, attrs, open = false) {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) =>
      `<span class="tok-attr">${esc(k)}</span><span class="tok-eq">=</span><span class="tok-val">"${esc(String(v))}"</span>`
    )
    .join(' ');
  const arrow = open ? '&gt;' : '/&gt;';
  return `<span class="tok-tag">&lt;${name}</span> ${attrStr}<span class="tok-close">${arrow}</span>`;
}

function selfTag(name, attrs) {
  const attrStr = Object.entries(attrs)
    .map(([k, v]) =>
      `<span class="tok-attr">${esc(k)}</span><span class="tok-eq">=</span><span class="tok-val">"${esc(String(v))}"</span>`
    )
    .join(' ');
  return `<span class="tok-tag">&lt;${name}</span> ${attrStr}<span class="tok-close">/&gt;</span>`;
}

function buildShapeCodeLine() {
  switch (state.shape) {
    case 'rect':
      return selfTag('rect', { x: 80, y: 60, width: 480, height: 240, rx: 14, fill: `url(#${GRADIENT_ID})` });
    case 'circle':
      return selfTag('circle', { cx: 320, cy: 180, r: 150, fill: `url(#${GRADIENT_ID})` });
    case 'text':
      return (
        `<span class="tok-tag">&lt;text</span> ` +
        `<span class="tok-attr">x</span><span class="tok-eq">=</span><span class="tok-val">"320"</span> ` +
        `<span class="tok-attr">y</span><span class="tok-eq">=</span><span class="tok-val">"210"</span> ` +
        `<span class="tok-attr">fill</span><span class="tok-eq">=</span><span class="tok-val">"url(#${GRADIENT_ID})"</span>` +
        `<span class="tok-close">&gt;</span>SVG<span class="tok-close">&lt;/text&gt;</span>`
      );
    case 'star':
      return selfTag('polygon', {
        points: starPoints(320, 180, 130, 55, 5),
        fill: `url(#${GRADIENT_ID})`,
      });
    default:
      return '';
  }
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Copy to clipboard ─────────────────────────────────────────────────────────

function buildPlainText() {
  const box    = getShapeBox();
  const spread = state.spreadMethod;
  const units  = state.gradientUnits;
  const sorted = [...state.stops].sort((a, b) => a.offset - b.offset);

  const lines = ['<defs>'];

  if (state.type === 'linear') {
    const { x1, y1, x2, y2 } = state.linear;
    const attrs = units === 'objectBoundingBox'
      ? `x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"`
      : `x1="${fmt(box.x + x1 * box.w)}" y1="${fmt(box.y + y1 * box.h)}" x2="${fmt(box.x + x2 * box.w)}" y2="${fmt(box.y + y2 * box.h)}"`;
    lines.push(`  <linearGradient id="${GRADIENT_ID}" gradientUnits="${units}" spreadMethod="${spread}" ${attrs}>`);
  } else {
    const { cx, cy, r, fx, fy } = state.radial;
    const attrs = units === 'objectBoundingBox'
      ? `cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(r)}" fx="${fmt(fx)}" fy="${fmt(fy)}"`
      : `cx="${fmt(box.x + cx * box.w)}" cy="${fmt(box.y + cy * box.h)}" r="${fmt(r * Math.min(box.w, box.h))}" fx="${fmt(box.x + fx * box.w)}" fy="${fmt(box.y + fy * box.h)}"`;
    lines.push(`  <radialGradient id="${GRADIENT_ID}" gradientUnits="${units}" spreadMethod="${spread}" ${attrs}>`);
  }

  for (const s of sorted) {
    lines.push(`    <stop offset="${fmt(s.offset)}" stop-color="${s.color}" stop-opacity="${fmt(s.opacity)}"/>`);
  }

  const closeTag = state.type === 'linear' ? '</linearGradient>' : '</radialGradient>';
  lines.push(`  ${closeTag}`);
  lines.push('</defs>');

  return lines.join('\n');
}

codeOutput.addEventListener('click', () => {
  const text = buildPlainText();
  navigator.clipboard.writeText(text).then(() => {
    copyHint.textContent = 'copied!';
    copyHint.classList.add('copied');
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
      copyHint.classList.remove('copied');
    }, 1800);
  }).catch(() => {
    copyHint.textContent = 'copy failed';
    setTimeout(() => { copyHint.textContent = 'click to copy'; }, 1800);
  });
});

codeOutput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    codeOutput.click();
  }
});

// ── Hint strip ────────────────────────────────────────────────────────────────

function updateHintStrip() {
  if (state.type === 'linear') {
    hintStrip.innerHTML =
      '<strong>linearGradient</strong> blends colors along a straight line between ' +
      '<strong>(x1,y1)</strong> and <strong>(x2,y2)</strong>. ' +
      'Drag the cyan and pink handles to reposition the gradient axis.';
  } else {
    hintStrip.innerHTML =
      '<strong>radialGradient</strong> radiates outward from <strong>(fx,fy)</strong> — the focal point — ' +
      'through <strong>(cx,cy)</strong> center to radius <strong>r</strong>. ' +
      'Drag the yellow, orange, and green handles.';
  }
}

// ── Master render ─────────────────────────────────────────────────────────────

/**
 * Full re-render: gradient def, shape, handles, stop bar, code.
 */
function renderAll() {
  buildGradientDef();
  buildShape();
  buildHandles();
  buildStopBar();
  updateCode();
}

// ── Utilities ─────────────────────────────────────────────────────────────────

function clamp(v, lo, hi) {
  return Math.min(Math.max(v, lo), hi);
}

/**
 * Format a number to a reasonable precision, stripping trailing zeroes.
 */
function fmt(n) {
  if (typeof n !== 'number') return String(n);
  const s = n.toFixed(3);
  // Strip unnecessary trailing zeroes but keep at least one decimal
  return parseFloat(s).toString();
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

// Ensure handles group exists before first render
const handlesGroup = document.createElementNS(SVG_NS, 'g');
handlesGroup.setAttribute('id', 'handlesGroup');
svg.appendChild(handlesGroup);

updateHintStrip();
renderAll();

// Select first stop initially
if (state.stops.length > 0) {
  state.selectedStopId = state.stops[0].id;
  buildStopEditor();
  // Mark it as selected visually
  const firstMarker = stopBarContainer.querySelector('.stop-marker');
  if (firstMarker) firstMarker.classList.add('selected');
}
