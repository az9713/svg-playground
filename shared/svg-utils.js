/**
 * Common SVG utility helpers shared across demos.
 */

/** Serialize an SVG element to string */
export function serializeSVG(svgEl) {
  return new XMLSerializer().serializeToString(svgEl);
}

/** Parse an SVG string to DOM element */
export function parseSVG(svgString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const error = doc.querySelector('parsererror');
  if (error) throw new Error('Invalid SVG: ' + error.textContent);
  return doc.documentElement;
}

/** Parse a viewBox string into {x, y, width, height} */
export function parseViewBox(vb) {
  if (!vb) return null;
  const [x, y, width, height] = vb.split(/[\s,]+/).map(Number);
  return { x, y, width, height };
}

/** Format a viewBox object back to string */
export function formatViewBox({ x, y, width, height }) {
  return `${x} ${y} ${width} ${height}`;
}

/** Create an SVG element with attributes */
export function createSVGElement(tag, attrs = {}, parent = null) {
  const ns = 'http://www.w3.org/2000/svg';
  const el = document.createElementNS(ns, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, val);
  }
  if (parent) parent.appendChild(el);
  return el;
}

/** Clamp a number between min and max */
export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

/** Map a value from one range to another */
export function mapRange(val, inMin, inMax, outMin, outMax) {
  return outMin + ((val - inMin) / (inMax - inMin)) * (outMax - outMin);
}

/** Get mouse/touch position relative to an SVG element */
export function getSVGPoint(svg, event) {
  const pt = svg.createSVGPoint();
  const touch = event.touches?.[0] || event;
  pt.x = touch.clientX;
  pt.y = touch.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

/** Generate a random color in hex */
export function randomColor() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
}

/** Lerp between two values */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}
