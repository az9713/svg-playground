/**
 * Demo ↔ Shell communication protocol via postMessage.
 * Include this in demos to enable shell integration.
 */

const PROTOCOL = 'svg-playground';
const VERSION = 1;

/** Message types */
export const MSG = {
  // Shell → Demo
  SKIN_CHANGE: 'skin-change',
  CODE_UPDATE: 'code-update',
  REQUEST_SOURCE: 'request-source',

  // Demo → Shell
  DEMO_READY: 'demo-ready',
  SOURCE_RESPONSE: 'source-response',
  TITLE_UPDATE: 'title-update',
};

/** Send a message to the parent shell (from demo) */
export function sendToShell(type, payload = {}) {
  if (window.parent === window) return; // standalone mode
  window.parent.postMessage({ protocol: PROTOCOL, version: VERSION, type, ...payload }, '*');
}

/** Send a message to the demo iframe (from shell) */
export function sendToDemo(iframe, type, payload = {}) {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage({ protocol: PROTOCOL, version: VERSION, type, ...payload }, '*');
}

/** Listen for playground protocol messages */
export function onMessage(handler) {
  const listener = (event) => {
    const data = event.data;
    if (data?.protocol !== PROTOCOL) return;
    handler(data.type, data, event);
  };
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}

/**
 * Initialize a demo — call from demo's main script.
 * Notifies the shell that the demo is ready and sets up skin change handling.
 */
export function initDemo(options = {}) {
  const { onSkinChange, onCodeUpdate } = options;

  onMessage((type, data) => {
    switch (type) {
      case MSG.SKIN_CHANGE:
        if (onSkinChange) onSkinChange(data.skin, data.variables);
        applySkinVariables(data.variables);
        break;
      case MSG.CODE_UPDATE:
        if (onCodeUpdate) onCodeUpdate(data.code);
        break;
      case MSG.REQUEST_SOURCE:
        sendToShell(MSG.SOURCE_RESPONSE, {
          source: getSVGSource()
        });
        break;
    }
  });

  // Notify shell we're ready
  sendToShell(MSG.DEMO_READY, {
    title: document.title,
    source: getSVGSource()
  });
}

/** Apply skin CSS custom properties to the demo */
function applySkinVariables(variables) {
  if (!variables) return;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(variables)) {
    root.style.setProperty(key, value);
  }
}

/** Extract SVG source from the demo page */
export function getSVGSource() {
  const svg = document.querySelector('svg.demo-svg, svg[data-demo], svg:not([data-shell])');
  if (!svg) return '';
  return new XMLSerializer().serializeToString(svg);
}

/** Replace the demo's SVG with new source */
export function replaceSVG(svgString) {
  const container = document.querySelector('.demo-container, .demo, main, body');
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const errorNode = doc.querySelector('parsererror');
  if (errorNode) return false;

  const newSvg = doc.documentElement;
  const oldSvg = container.querySelector('svg');
  if (oldSvg) {
    oldSvg.replaceWith(document.importNode(newSvg, true));
  }
  return true;
}
