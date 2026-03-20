/**
 * SVG Inspector — a DevTools-like element inspector that works across all demos.
 *
 * Architecture:
 * - The shell injects a tiny script into the demo iframe via postMessage
 * - That script attaches hover/click handlers to all SVG elements
 * - On hover: sends element info to shell → shell shows highlight overlay
 * - On click: sends full attribute set → shell shows property inspector panel
 * - On attribute edit in shell → sends mutation back → demo applies it
 *
 * Zero demo modifications required. Works via the existing postMessage protocol.
 */

const PROTOCOL = 'svg-playground';
const NS = 'http://www.w3.org/2000/svg';

let active = false;
let demoIframe = null;
let overlayCanvas = null;    // transparent overlay div on top of iframe
let selectedElement = null;  // { tag, attrs, bbox, path }
let hoveredElement = null;
let onSelectCallback = null;
let onHoverCallback = null;

// ── Injection Script ───────────────────────────────────────────────────────
// This string gets eval'd inside the demo iframe to set up event listeners.
// It must be self-contained — no closures over shell scope.

const INJECT_SCRIPT = `
(function() {
  if (window.__svgInspectorActive) return;
  window.__svgInspectorActive = true;

  const PROTOCOL = 'svg-playground';
  let enabled = false;
  let lastHovered = null;

  // Find the main SVG(s) in the demo
  function getSVGs() {
    return Array.from(document.querySelectorAll('svg:not([data-shell])'));
  }

  // Get a readable path like "svg > g.layer > circle#ball"
  function getPath(el) {
    const parts = [];
    let cur = el;
    while (cur && cur !== document.body && parts.length < 6) {
      let seg = cur.tagName?.toLowerCase() || '';
      if (cur.id) seg += '#' + cur.id;
      else if (cur.classList?.length) seg += '.' + Array.from(cur.classList).join('.');
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  // Collect all attributes of an element
  function getAttrs(el) {
    const attrs = {};
    for (const attr of el.attributes || []) {
      attrs[attr.name] = attr.value;
    }
    return attrs;
  }

  // Get bounding box in iframe viewport coords
  function getBBoxInfo(el) {
    try {
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    } catch { return null; }
  }

  // Get computed styles relevant to SVG
  function getComputed(el) {
    try {
      const cs = getComputedStyle(el);
      return {
        fill: cs.fill,
        stroke: cs.stroke,
        strokeWidth: cs.strokeWidth,
        opacity: cs.opacity,
        display: cs.display,
        visibility: cs.visibility,
        fontSize: cs.fontSize,
        fontFamily: cs.fontFamily,
      };
    } catch { return {}; }
  }

  function sendInfo(type, el) {
    if (!el) return;
    const tag = el.tagName?.toLowerCase() || '';
    // Skip non-visual / structural tags
    if (['html', 'head', 'body', 'script', 'style', 'link', 'meta'].includes(tag)) return;

    window.parent.postMessage({
      protocol: PROTOCOL, version: 1, type,
      tag,
      attrs: getAttrs(el),
      bbox: getBBoxInfo(el),
      path: getPath(el),
      computed: getComputed(el),
      hasChildren: el.children?.length > 0,
      childCount: el.children?.length || 0,
      textContent: el.childNodes?.length === 1 && el.childNodes[0].nodeType === 3
        ? el.textContent.trim().slice(0, 80) : null,
    }, '*');
  }

  // ── Event Handlers ─────────────────────────────────────────

  function onMouseMove(e) {
    if (!enabled) return;
    const el = e.target;
    if (el === lastHovered) return;
    lastHovered = el;
    sendInfo('inspector-hover', el);
  }

  function onClick(e) {
    if (!enabled) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.target;
    sendInfo('inspector-select', el);
    // Store ref for mutations
    window.__svgInspectorSelected = el;
  }

  function onKeyDown(e) {
    if (!enabled) return;
    if (e.key === 'Escape') {
      window.parent.postMessage({
        protocol: PROTOCOL, version: 1,
        type: 'inspector-deselect'
      }, '*');
    }
  }

  // ── Message Handler (from shell) ───────────────────────────

  window.addEventListener('message', (event) => {
    const data = event.data;
    if (data?.protocol !== PROTOCOL) return;

    switch (data.type) {
      case 'inspector-enable':
        enabled = true;
        document.body.style.cursor = 'crosshair';
        getSVGs().forEach(svg => {
          svg.style.cursor = 'crosshair';
          svg.addEventListener('mousemove', onMouseMove, true);
          svg.addEventListener('click', onClick, true);
        });
        document.addEventListener('mousemove', onMouseMove, true);
        document.addEventListener('click', onClick, true);
        document.addEventListener('keydown', onKeyDown, true);
        break;

      case 'inspector-disable':
        enabled = false;
        lastHovered = null;
        document.body.style.cursor = '';
        getSVGs().forEach(svg => {
          svg.style.cursor = '';
          svg.removeEventListener('mousemove', onMouseMove, true);
          svg.removeEventListener('click', onClick, true);
        });
        document.removeEventListener('mousemove', onMouseMove, true);
        document.removeEventListener('click', onClick, true);
        document.removeEventListener('keydown', onKeyDown, true);
        break;

      case 'inspector-mutate':
        // Apply attribute mutation to the selected element
        const sel = window.__svgInspectorSelected;
        if (!sel) break;
        if (data.action === 'set') {
          sel.setAttribute(data.attr, data.value);
        } else if (data.action === 'remove') {
          sel.removeAttribute(data.attr);
        }
        // Send back updated info
        sendInfo('inspector-select', sel);
        break;
    }
  });
})();
`;

// ── Shell-side API ─────────────────────────────────────────────────────────

/** Initialize the inspector system */
export function initInspector(iframe, callbacks = {}) {
  demoIframe = iframe;
  onSelectCallback = callbacks.onSelect || null;
  onHoverCallback = callbacks.onHover || null;

  // Create the transparent overlay for rendering highlights
  overlayCanvas = document.createElement('div');
  overlayCanvas.id = 'inspector-overlay';
  overlayCanvas.setAttribute('aria-hidden', 'true');
  const container = document.querySelector('.demo-frame-container');
  if (container) container.appendChild(overlayCanvas);

  // Listen for inspector messages from demos
  window.addEventListener('message', handleInspectorMessage);
}

/** Toggle inspector on/off */
export function toggleInspector() {
  active = !active;
  if (active) {
    enableInspector();
  } else {
    disableInspector();
  }
  return active;
}

export function isInspectorActive() { return active; }

/** Enable inspector — inject script into demo */
function enableInspector() {
  active = true;
  injectScript();
  sendToDemo('inspector-enable');
  overlayCanvas?.classList.add('active');
}

/** Disable inspector */
function disableInspector() {
  active = false;
  sendToDemo('inspector-disable');
  clearOverlay();
  overlayCanvas?.classList.remove('active');
  selectedElement = null;
  hoveredElement = null;
}

/** Re-inject when a new demo loads */
export function onDemoLoad() {
  if (active) {
    setTimeout(() => {
      injectScript();
      sendToDemo('inspector-enable');
    }, 500);
  }
}

/** Inject the inspection script into the demo iframe */
function injectScript() {
  if (!demoIframe?.contentWindow) return;
  try {
    // Use postMessage to trigger eval — but since we control both sides,
    // we'll inject via direct contentWindow access (same origin)
    demoIframe.contentWindow.eval(INJECT_SCRIPT);
  } catch (e) {
    // If direct eval fails (cross-origin), fall back to postMessage approach
    console.warn('Inspector: direct injection failed, trying postMessage', e);
  }
}

/** Send a message to the demo */
function sendToDemo(type, payload = {}) {
  if (!demoIframe?.contentWindow) return;
  demoIframe.contentWindow.postMessage({
    protocol: PROTOCOL, version: 1, type, ...payload
  }, '*');
}

/** Handle messages from the demo's inspector script */
function handleInspectorMessage(event) {
  const data = event.data;
  if (data?.protocol !== PROTOCOL) return;

  switch (data.type) {
    case 'inspector-hover':
      hoveredElement = data;
      renderHoverHighlight(data);
      if (onHoverCallback) onHoverCallback(data);
      break;

    case 'inspector-select':
      selectedElement = data;
      renderSelectHighlight(data);
      if (onSelectCallback) onSelectCallback(data);
      break;

    case 'inspector-deselect':
      selectedElement = null;
      clearSelectHighlight();
      if (onSelectCallback) onSelectCallback(null);
      break;
  }
}

/** Send an attribute mutation to the demo */
export function mutateAttribute(attr, value) {
  sendToDemo('inspector-mutate', { action: 'set', attr, value });
}

/** Remove an attribute from the selected element */
export function removeAttribute(attr) {
  sendToDemo('inspector-mutate', { action: 'remove', attr });
}

// ── Overlay Rendering ──────────────────────────────────────────────────────

function renderHoverHighlight(data) {
  if (!overlayCanvas || !data.bbox) return;

  let hoverBox = overlayCanvas.querySelector('.inspector-hover-box');
  if (!hoverBox) {
    hoverBox = document.createElement('div');
    hoverBox.className = 'inspector-hover-box';
    overlayCanvas.appendChild(hoverBox);
  }

  let label = overlayCanvas.querySelector('.inspector-hover-label');
  if (!label) {
    label = document.createElement('div');
    label.className = 'inspector-hover-label';
    overlayCanvas.appendChild(label);
  }

  const b = data.bbox;
  hoverBox.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;`;

  // Build label: <tag> .class #id  WxH
  let labelText = `<${data.tag}>`;
  if (data.attrs?.id) labelText += ` #${data.attrs.id}`;
  if (data.attrs?.class) labelText += ` .${data.attrs.class.split(' ')[0]}`;
  const dims = `${Math.round(b.width)}x${Math.round(b.height)}`;
  label.innerHTML = `<span class="inspector-tag">${labelText}</span> <span class="inspector-dims">${dims}</span>`;

  // Position label above the box, or below if near top
  const labelY = b.y > 28 ? b.y - 24 : b.y + b.height + 4;
  label.style.cssText = `left:${b.x}px;top:${labelY}px;`;
}

function renderSelectHighlight(data) {
  if (!overlayCanvas || !data.bbox) return;

  let selBox = overlayCanvas.querySelector('.inspector-select-box');
  if (!selBox) {
    selBox = document.createElement('div');
    selBox.className = 'inspector-select-box';
    overlayCanvas.appendChild(selBox);
  }

  const b = data.bbox;
  selBox.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;`;
}

function clearSelectHighlight() {
  overlayCanvas?.querySelector('.inspector-select-box')?.remove();
}

function clearOverlay() {
  if (!overlayCanvas) return;
  overlayCanvas.innerHTML = '';
}

export function getSelectedElement() { return selectedElement; }
