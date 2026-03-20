/**
 * Event Playground — demo.js
 *
 * Demonstrates every major SVG mouse event:
 *   - click, mousedown, mouseup on clickable circles (ripple animation)
 *   - mousemove / mouseenter / mouseleave on a tracking rectangle
 *   - Custom drag via mousedown + mousemove + mouseup on a star shape
 *   - mouseenter / mouseleave on individual path segments
 *   - Event bubbling through nested <g> elements
 *   - pointer-events property on overlapping shapes
 *   - keydown on the SVG element (requires focus)
 *
 * All events are reflected in a color-coded event log panel.
 */

import { initDemo } from '../../shared/demo-contract.js';

// ── Shell integration ──────────────────────────────────────────────────────────

initDemo();

// ── Constants ──────────────────────────────────────────────────────────────────

const MAX_LOG_ENTRIES = 30;

// Click-circle color palettes: [idle fill, idle stroke, active fill, active stroke, count color]
const CIRCLE_PALETTES = {
  'circle-a': {
    idle:   { fill: '#1a3a6a', stroke: '#2a6aaa' },
    active: { fill: '#0a5aaa', stroke: '#00d4ff' },
    count:  '#00d4ff',
  },
  'circle-b': {
    idle:   { fill: '#2a1a5a', stroke: '#6a3aaa' },
    active: { fill: '#4a1a8a', stroke: '#da77f2' },
    count:  '#da77f2',
  },
  'circle-c': {
    idle:   { fill: '#1a4a2a', stroke: '#2a8a4a' },
    active: { fill: '#0a7a3a', stroke: '#69db7c' },
    count:  '#69db7c',
  },
};

// Segment hover colors
const SEG_IDLE_FILL    = '#1a2a4a';
const SEG_IDLE_STROKE  = '#2a4a7a';
const SEG_HOVER_FILL   = '#2a4a7a';
const SEG_HOVER_STROKE = '#74c0fc';

// pointer-events hint texts
const PE_HINTS = {
  visiblePainted: 'Events hit the visible, painted area. Both fill and stroke receive events normally.',
  none:           'No events — all pointer interactions pass through to whatever is underneath.',
  all:            'All pointer events hit every part of the element, even transparent areas.',
  painted:        'Hit test only on painted areas (ignores visibility); like visiblePainted without visibility check.',
  visible:        'Hit test on visible elements — even where fill/stroke is "none" but element is visible.',
  fill:           'Events only on the fill area (strokes do not receive events).',
  stroke:         'Events only on the stroke area (fill does not receive events).',
};

// ── DOM refs ───────────────────────────────────────────────────────────────────

const svg          = document.getElementById('demo-svg');
const rippleLayer  = document.getElementById('ripple-layer');
const eventLog     = document.getElementById('event-log');
const btnClear     = document.getElementById('btn-clear');

// Click circles
const circleA      = document.getElementById('circle-a');
const circleB      = document.getElementById('circle-b');
const circleC      = document.getElementById('circle-c');
const countA       = document.getElementById('count-a');
const countB       = document.getElementById('count-b');
const countC       = document.getElementById('count-c');

// Mouse tracker
const trackerRect  = document.getElementById('tracker-rect');
const crosshairH   = document.getElementById('crosshair-h');
const crosshairV   = document.getElementById('crosshair-v');
const trackerDot   = document.getElementById('tracker-dot');
const trackerCoords = document.getElementById('tracker-coords');
const trackerEvtType = document.getElementById('tracker-event-type');

// Draggable star
const dragStar     = document.getElementById('drag-star');
const dragCoords   = document.getElementById('drag-coords');

// Path segments
const pathSegments = document.querySelectorAll('.path-seg');
const segHint      = document.getElementById('seg-hint');

// Bubbling elements
const bubbleGp     = document.getElementById('bubble-gp');
const bubbleParent = document.getElementById('bubble-parent');
const bubbleChild  = document.getElementById('bubble-child');
const bubbleGpRect = document.getElementById('bubble-gp-rect');
const bubblePRect  = document.getElementById('bubble-parent-rect');
const bubbleCRect  = document.getElementById('bubble-child-rect');
const bubbleTrail  = document.getElementById('bubble-trail');
const bubbleTrail2 = document.getElementById('bubble-trail2');
const bubbleTrail3 = document.getElementById('bubble-trail3');

// Pointer-events shapes
const peMiddle     = document.getElementById('pe-middle');
const peBottom     = document.getElementById('pe-bottom');
const peTop        = document.getElementById('pe-top');
const peHitLabel   = document.getElementById('pe-hit-label');
const peHitValue   = document.getElementById('pe-hit-value');
const peCurrentVal = document.getElementById('pe-current-value');
const peHintText   = document.getElementById('pe-hint-text');

// ── State ──────────────────────────────────────────────────────────────────────

const clickCounts = { a: 0, b: 0, c: 0 };

// Drag state
const drag = {
  active: false,
  startSvgX: 0,
  startSvgY: 0,
  startElemX: 0,
  startElemY: 0,
  // Current star center in SVG coords
  cx: 197,
  cy: 294,
};

// Throttle mousemove log entries so the log doesn't flood
let lastMoveLogTime = 0;
const MOVE_LOG_THROTTLE_MS = 80;

// ── Utility: SVG coordinate conversion ────────────────────────────────────────

/**
 * Convert a mouse/pointer event's client coords to SVG user-space coords.
 * Uses getScreenCTM() to account for any CSS transforms or zoom on the SVG.
 * @param {SVGSVGElement} svgEl
 * @param {MouseEvent} evt
 * @returns {{ x: number, y: number }}
 */
function clientToSVG(svgEl, evt) {
  const ctm = svgEl.getScreenCTM();
  if (!ctm) return { x: evt.clientX, y: evt.clientY };
  const pt = svgEl.createSVGPoint();
  pt.x = evt.clientX;
  pt.y = evt.clientY;
  const transformed = pt.matrixTransform(ctm.inverse());
  return { x: transformed.x, y: transformed.y };
}

// ── Utility: Event log ─────────────────────────────────────────────────────────

/**
 * Append an entry to the event log.
 * @param {string} type  - Event name (e.g. 'click', 'mousemove')
 * @param {string} detail - Short description string
 */
function logEvent(type, detail) {
  const entry = document.createElement('div');
  entry.className = 'log-entry';

  const typeSpan = document.createElement('span');
  typeSpan.className = `log-type evt-${type.replace(/\s+/g, '-')}`;
  typeSpan.textContent = type;

  const detailSpan = document.createElement('span');
  detailSpan.className = 'log-detail';
  detailSpan.textContent = detail;

  entry.appendChild(typeSpan);
  entry.appendChild(detailSpan);

  // Prepend so newest entries appear at top
  eventLog.insertBefore(entry, eventLog.firstChild);

  // Trim to max entries
  while (eventLog.children.length > MAX_LOG_ENTRIES) {
    eventLog.removeChild(eventLog.lastChild);
  }
}

// ── Utility: Star path ─────────────────────────────────────────────────────────

/**
 * Build the path data for a 5-pointed star centered at (cx, cy)
 * with outer radius r and inner radius r/2.2.
 * @param {number} cx
 * @param {number} cy
 * @param {number} outerR
 * @returns {string}
 */
function starPath(cx, cy, outerR) {
  const innerR = outerR / 2.3;
  const points = 5;
  const step = (Math.PI * 2) / points;
  const halfStep = step / 2;
  // Start with top spike (subtract half-pi to point upward)
  const startAngle = -Math.PI / 2;

  let d = '';
  for (let i = 0; i < points; i++) {
    const outerAngle = startAngle + i * step;
    const innerAngle = outerAngle + halfStep;

    const ox = cx + Math.cos(outerAngle) * outerR;
    const oy = cy + Math.sin(outerAngle) * outerR;
    const ix = cx + Math.cos(innerAngle) * innerR;
    const iy = cy + Math.sin(innerAngle) * innerR;

    d += i === 0 ? `M ${ox.toFixed(2)} ${oy.toFixed(2)}` : ` L ${ox.toFixed(2)} ${oy.toFixed(2)}`;
    d += ` L ${ix.toFixed(2)} ${iy.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

/** Update the drag-star's path to the current drag.cx / drag.cy position */
function updateStarPath() {
  dragStar.setAttribute('d', starPath(drag.cx, drag.cy, 32));
  dragCoords.textContent = `x: ${drag.cx.toFixed(0)}  y: ${drag.cy.toFixed(0)}`;
}

// ── Utility: Ripple animation ─────────────────────────────────────────────────

/**
 * Create an expanding, fading ripple circle at SVG coordinates (cx, cy).
 * @param {number} cx
 * @param {number} cy
 * @param {string} color - Stroke color for the ripple
 */
function spawnRipple(cx, cy, color) {
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', cx);
  circle.setAttribute('cy', cy);
  circle.setAttribute('r', '4');
  circle.setAttribute('stroke', color);
  circle.setAttribute('stroke-width', '2');
  circle.setAttribute('fill', 'none');
  circle.setAttribute('class', 'ripple');
  rippleLayer.appendChild(circle);

  let r = 4;
  let opacity = 0.9;
  const MAX_R = 54;

  const step = () => {
    r += 2.2;
    opacity -= 0.045;
    circle.setAttribute('r', r.toFixed(1));
    circle.setAttribute('opacity', Math.max(0, opacity).toFixed(3));
    if (r < MAX_R && opacity > 0) {
      requestAnimationFrame(step);
    } else {
      circle.remove();
    }
  };
  requestAnimationFrame(step);
}

// ── Utility: Bubble flash ─────────────────────────────────────────────────────

/**
 * Briefly flash a rect element's stroke to highlight it received an event.
 * @param {SVGRectElement} rectEl
 * @param {string} flashColor
 */
function flashRect(rectEl, flashColor) {
  const original = rectEl.getAttribute('stroke');
  rectEl.setAttribute('stroke', flashColor);
  rectEl.setAttribute('stroke-width', '3');
  setTimeout(() => {
    rectEl.setAttribute('stroke', original);
    rectEl.setAttribute('stroke-width', '2');
  }, 220);
}

// ── Feature: Clickable circles ─────────────────────────────────────────────────

function setupClickCircles() {
  const circleEls = [
    { el: circleA, countEl: countA, key: 'a', id: 'circle-a' },
    { el: circleB, countEl: countB, key: 'b', id: 'circle-b' },
    { el: circleC, countEl: countC, key: 'c', id: 'circle-c' },
  ];

  circleEls.forEach(({ el, countEl, key, id }) => {
    const palette = CIRCLE_PALETTES[id];
    const circleShape = el.querySelector('circle');

    el.addEventListener('mouseenter', () => {
      logEvent('mouseenter', `#${id}`);
    });

    el.addEventListener('mouseleave', () => {
      logEvent('mouseleave', `#${id}`);
    });

    el.addEventListener('mousedown', (evt) => {
      const pos = clientToSVG(svg, evt);
      logEvent('mousedown', `#${id}  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
      // Briefly darken on press
      circleShape.setAttribute('fill', palette.active.fill);
      circleShape.setAttribute('stroke', palette.active.stroke);
    });

    el.addEventListener('mouseup', (evt) => {
      const pos = clientToSVG(svg, evt);
      logEvent('mouseup', `#${id}  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
      // Restore color
      circleShape.setAttribute('fill', palette.idle.fill);
      circleShape.setAttribute('stroke', palette.idle.stroke);
    });

    el.addEventListener('click', (evt) => {
      clickCounts[key]++;
      countEl.textContent = clickCounts[key];

      const pos = clientToSVG(svg, evt);
      logEvent('click', `#${id}  count=${clickCounts[key]}  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);

      // Ripple from the click position
      spawnRipple(pos.x, pos.y, palette.active.stroke);
    });
  });
}

// ── Feature: Mouse-tracking rectangle ─────────────────────────────────────────

function setupMouseTracker() {
  // The tracker rect zone
  const ZONE_X1 = 405;
  const ZONE_Y1 = 22;
  const ZONE_X2 = 748;
  const ZONE_Y2 = 220;

  trackerRect.addEventListener('mouseenter', (evt) => {
    const pos = clientToSVG(svg, evt);
    logEvent('mouseenter', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    trackerEvtType.textContent = 'mouseenter';
    trackerEvtType.setAttribute('fill', '#69db7c');
  });

  trackerRect.addEventListener('mouseleave', (evt) => {
    const pos = clientToSVG(svg, evt);
    logEvent('mouseleave', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    trackerEvtType.textContent = 'mouseleave';
    trackerEvtType.setAttribute('fill', '#f783ac');
    trackerCoords.textContent = 'move mouse here';
  });

  trackerRect.addEventListener('mousemove', (evt) => {
    const pos = clientToSVG(svg, evt);

    // Update crosshair lines — clamp within zone
    const cx = Math.max(ZONE_X1, Math.min(ZONE_X2, pos.x));
    const cy = Math.max(ZONE_Y1, Math.min(ZONE_Y2, pos.y));

    crosshairH.setAttribute('y1', cy);
    crosshairH.setAttribute('y2', cy);
    crosshairV.setAttribute('x1', cx);
    crosshairV.setAttribute('x2', cx);
    trackerDot.setAttribute('cx', cx);
    trackerDot.setAttribute('cy', cy);
    trackerCoords.textContent = `(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`;
    trackerCoords.setAttribute('x', cx);
    trackerCoords.setAttribute('y', Math.min(cy + 14, ZONE_Y2 - 4));

    trackerEvtType.textContent = 'mousemove';
    trackerEvtType.setAttribute('fill', '#74c0fc');

    // Throttled log entry for mousemove to keep log readable
    const now = Date.now();
    if (now - lastMoveLogTime > MOVE_LOG_THROTTLE_MS) {
      lastMoveLogTime = now;
      logEvent('mousemove', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    }
  });

  trackerRect.addEventListener('mousedown', (evt) => {
    const pos = clientToSVG(svg, evt);
    logEvent('mousedown', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    trackerEvtType.textContent = 'mousedown';
    trackerEvtType.setAttribute('fill', '#ffa94d');
  });

  trackerRect.addEventListener('mouseup', (evt) => {
    const pos = clientToSVG(svg, evt);
    logEvent('mouseup', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    trackerEvtType.textContent = 'mouseup';
    trackerEvtType.setAttribute('fill', '#ffe066');
  });

  trackerRect.addEventListener('click', (evt) => {
    const pos = clientToSVG(svg, evt);
    logEvent('click', `#tracker  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
    trackerEvtType.textContent = 'click';
    trackerEvtType.setAttribute('fill', '#ff6b6b');
    spawnRipple(pos.x, pos.y, '#00d4ff');
  });
}

// ── Feature: Draggable star ────────────────────────────────────────────────────

function setupDragStar() {
  // Initialize star shape at starting position
  updateStarPath();

  // Clamp bounds for the drag zone (leave a margin equal to star radius)
  const ZONE_X1 = 22;
  const ZONE_Y1 = 250;
  const ZONE_X2 = 380;
  const ZONE_Y2 = 342;
  const STAR_R  = 32;

  dragStar.addEventListener('mousedown', (evt) => {
    evt.stopPropagation(); // prevent SVG-level mousedown from firing
    evt.preventDefault();

    const pos = clientToSVG(svg, evt);
    drag.active    = true;
    drag.startSvgX = pos.x;
    drag.startSvgY = pos.y;
    drag.startElemX = drag.cx;
    drag.startElemY = drag.cy;

    dragStar.style.cursor = 'grabbing';
    dragStar.setAttribute('opacity', '0.85');

    logEvent('dragstart', `star at (${drag.cx.toFixed(0)}, ${drag.cy.toFixed(0)})`);
  });

  // mousemove and mouseup are on the SVG element so the drag continues
  // even if the pointer moves outside the star shape mid-drag.
  svg.addEventListener('mousemove', (evt) => {
    if (!drag.active) return;

    const pos = clientToSVG(svg, evt);
    const dx = pos.x - drag.startSvgX;
    const dy = pos.y - drag.startSvgY;

    // Clamp to zone bounds
    drag.cx = Math.max(ZONE_X1 + STAR_R, Math.min(ZONE_X2 - STAR_R, drag.startElemX + dx));
    drag.cy = Math.max(ZONE_Y1 + STAR_R, Math.min(ZONE_Y2 - STAR_R, drag.startElemY + dy));
    updateStarPath();

    const now = Date.now();
    if (now - lastMoveLogTime > MOVE_LOG_THROTTLE_MS) {
      lastMoveLogTime = now;
      logEvent('dragging', `star (${drag.cx.toFixed(0)}, ${drag.cy.toFixed(0)})`);
    }
  });

  svg.addEventListener('mouseup', (evt) => {
    if (!drag.active) return;
    drag.active = false;
    dragStar.style.cursor = 'grab';
    dragStar.setAttribute('opacity', '1');

    const pos = clientToSVG(svg, evt);
    logEvent('dragend', `star dropped at (${drag.cx.toFixed(0)}, ${drag.cy.toFixed(0)})`);
    spawnRipple(drag.cx, drag.cy, '#ffcc44');
  });

  // Cancel drag if mouse leaves the window
  window.addEventListener('mouseup', () => {
    if (!drag.active) return;
    drag.active = false;
    dragStar.style.cursor = 'grab';
    dragStar.setAttribute('opacity', '1');
    logEvent('dragend', `star (drag cancelled)`);
  });
}

// ── Feature: Hover path segments ──────────────────────────────────────────────

function setupHoverSegments() {
  pathSegments.forEach((seg) => {
    const segId = seg.dataset.seg;

    seg.addEventListener('mouseenter', () => {
      seg.setAttribute('fill', SEG_HOVER_FILL);
      seg.setAttribute('stroke', SEG_HOVER_STROKE);
      seg.setAttribute('stroke-width', '2.5');
      segHint.textContent = `hover on segment ${segId}`;
      logEvent('mouseenter', `#seg-${segId}`);
    });

    seg.addEventListener('mouseleave', () => {
      seg.setAttribute('fill', SEG_IDLE_FILL);
      seg.setAttribute('stroke', SEG_IDLE_STROKE);
      seg.setAttribute('stroke-width', '2');
      segHint.textContent = 'hover any shape';
      logEvent('mouseleave', `#seg-${segId}`);
    });

    seg.addEventListener('click', (evt) => {
      const pos = clientToSVG(svg, evt);
      logEvent('click', `#seg-${segId}  (${pos.x.toFixed(0)}, ${pos.y.toFixed(0)})`);
      spawnRipple(pos.x, pos.y, SEG_HOVER_STROKE);
    });
  });
}

// ── Feature: Event bubbling demonstration ─────────────────────────────────────

function setupBubbling() {
  // We attach listeners at each level. stopPropagation is NOT called,
  // so events bubble up naturally: child -> parent -> grandparent -> svg.
  const levels = [
    { el: bubbleChild,  rect: bubbleCRect, name: 'child <g>',       color: '#5555aa' },
    { el: bubbleParent, rect: bubblePRect, name: 'parent <g>',      color: '#3a3a7a' },
    { el: bubbleGp,     rect: bubbleGpRect, name: 'grandparent <g>', color: '#2a2a5a' },
  ];

  // Collect the trail when a click occurs, displayed in the SVG text rows
  let trailTimer = null;

  levels.forEach(({ el, rect, name, color }) => {
    el.addEventListener('click', (evt) => {
      // Only log once per element level (the same click fires three times, once at each level)
      logEvent('click', `bubble: ${name}`);
      flashRect(rect, color === '#5555aa' ? '#9999ff' : color === '#3a3a7a' ? '#7070cc' : '#5555aa');
    });
  });

  // Single handler on the child to show the full trail in the SVG readout
  bubbleChild.addEventListener('click', () => {
    clearTimeout(trailTimer);
    bubbleTrail.textContent  = 'child  ->  parent  ->  grandparent';
    bubbleTrail2.textContent = '(event bubbles up the DOM tree)';
    bubbleTrail3.textContent = '';
    trailTimer = setTimeout(() => {
      bubbleTrail.textContent  = '';
      bubbleTrail2.textContent = '';
      bubbleTrail3.textContent = '';
    }, 2000);
  });

  // Also log when the grandparent background area (not child/parent) is clicked directly
  bubbleGp.addEventListener('click', (evt) => {
    if (evt.target === bubbleGpRect || evt.target === bubbleGp) {
      bubbleTrail.textContent  = 'clicked grandparent directly';
      bubbleTrail2.textContent = '(no child elements involved)';
      clearTimeout(trailTimer);
      trailTimer = setTimeout(() => {
        bubbleTrail.textContent  = '';
        bubbleTrail2.textContent = '';
      }, 2000);
    }
  });
}

// ── Feature: pointer-events demo ──────────────────────────────────────────────

function setupPointerEventsDemo() {
  // Give each shape a descriptive click handler
  peBottom.addEventListener('click', (evt) => {
    evt.stopPropagation();
    peHitLabel.textContent = 'clicked:';
    peHitValue.textContent = '#pe-bottom';
    peHitValue.setAttribute('fill', '#7ec8e3');
    logEvent('click', '#pe-bottom (bottom layer)');
    spawnRipple(
      parseFloat(peBottom.getAttribute('x')) + parseFloat(peBottom.getAttribute('width')) / 2,
      parseFloat(peBottom.getAttribute('y')) + parseFloat(peBottom.getAttribute('height')) / 2,
      '#2a5a9a'
    );
  });

  peMiddle.addEventListener('click', (evt) => {
    evt.stopPropagation();
    peHitLabel.textContent = 'clicked:';
    peHitValue.textContent = '#pe-middle';
    peHitValue.setAttribute('fill', '#ffb866');
    logEvent('click', '#pe-middle (middle layer, orange)');
    spawnRipple(
      parseFloat(peMiddle.getAttribute('x')) + parseFloat(peMiddle.getAttribute('width')) / 2,
      parseFloat(peMiddle.getAttribute('y')) + parseFloat(peMiddle.getAttribute('height')) / 2,
      '#ff9944'
    );
  });

  peTop.addEventListener('click', (evt) => {
    evt.stopPropagation();
    peHitLabel.textContent = 'clicked:';
    peHitValue.textContent = '#pe-top';
    peHitValue.setAttribute('fill', '#69db7c');
    logEvent('click', '#pe-top (top layer)');
    spawnRipple(
      parseFloat(peTop.getAttribute('x')) + parseFloat(peTop.getAttribute('width')) / 2,
      parseFloat(peTop.getAttribute('y')) + parseFloat(peTop.getAttribute('height')) / 2,
      '#2a8a5a'
    );
  });

  // Wire the control panel buttons
  const peBtns = document.querySelectorAll('.pe-btn');
  peBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.pe;

      // Update active button style
      peBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Apply pointer-events to the middle shape
      peMiddle.setAttribute('pointer-events', value);

      // Update hint text
      peCurrentVal.textContent = value;
      peHintText.innerHTML = `Current: <code id="pe-current-value">${value}</code> — ${PE_HINTS[value] || ''}`;

      logEvent('click', `pointer-events on #pe-middle = "${value}"`);
    });
  });

  // Mark the initial active button
  const initialBtn = document.querySelector(`.pe-btn[data-pe="visiblePainted"]`);
  if (initialBtn) initialBtn.classList.add('active');
}

// ── Feature: Keyboard events ───────────────────────────────────────────────────

function setupKeyboard() {
  // The SVG element has tabindex="0" so it can receive focus and keydown events.
  svg.addEventListener('keydown', (evt) => {
    logEvent('keydown', `key="${evt.key}"  code="${evt.code}"`);
    // Prevent arrow keys from scrolling the page while SVG is focused
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(evt.key)) {
      evt.preventDefault();
    }
    // Space bar: spawn a ripple at the star's current position as a fun feedback
    if (evt.key === ' ') {
      spawnRipple(drag.cx, drag.cy, '#63e6be');
    }
  });

  // Focus hint — briefly show when user clicks SVG
  svg.addEventListener('focus', () => {
    logEvent('mouseenter', 'SVG focused (keyboard events active)');
  });
}

// ── Feature: Clear log button ─────────────────────────────────────────────────

function setupClearButton() {
  btnClear.addEventListener('click', () => {
    while (eventLog.firstChild) {
      eventLog.removeChild(eventLog.firstChild);
    }
  });
}

// ── Init ───────────────────────────────────────────────────────────────────────

setupClickCircles();
setupMouseTracker();
setupDragStar();
setupHoverSegments();
setupBubbling();
setupPointerEventsDemo();
setupKeyboard();
setupClearButton();

// Log an initial message to orient the user
logEvent('mouseenter', 'SVG canvas ready — interact with elements above');
