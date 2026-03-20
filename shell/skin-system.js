/**
 * Skin system — loads SVG skins and applies CSS custom properties.
 * Each skin is an SVG file containing a <style> with CSS variables + decorative elements.
 */

const SKINS = {
  default: { name: 'Midnight', file: 'default.svg' },
  minimal: { name: 'Minimal', file: 'minimal.svg' },
  neon: { name: 'Neon', file: 'neon.svg' },
  blueprint: { name: 'Blueprint', file: 'blueprint.svg' }
};

let currentSkin = 'default';
let skinVariables = {};
let demoIframe = null;

/** Get the list of available skins */
export function getSkins() {
  return Object.entries(SKINS).map(([id, s]) => ({ id, ...s, active: id === currentSkin }));
}

/** Initialize the skin system */
export function initSkins(iframe) {
  demoIframe = iframe;
  const saved = localStorage.getItem('svg-playground-skin') || 'default';
  return applySkin(saved);
}

/** Switch to a different skin */
export async function applySkin(skinId) {
  if (!SKINS[skinId]) skinId = 'default';
  currentSkin = skinId;
  localStorage.setItem('svg-playground-skin', skinId);

  try {
    const resp = await fetch(`/shell/skins/${SKINS[skinId].file}`);
    const svgText = await resp.text();
    const variables = extractVariables(svgText);
    skinVariables = variables;

    // Apply to host document
    applyVariablesToDocument(variables);

    // Apply decorative SVG
    applySkinDecor(svgText);

    // Notify demo iframe
    notifyDemo(skinId, variables);
  } catch (e) {
    console.warn(`Failed to load skin "${skinId}":`, e);
    applyFallbackVariables(skinId);
  }
}

/** Extract CSS custom properties from SVG <style> */
function extractVariables(svgText) {
  const vars = {};
  const match = svgText.match(/:root\s*\{([^}]+)\}/);
  if (match) {
    const declarations = match[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g);
    for (const [, prop, value] of declarations) {
      vars[prop] = value.trim();
    }
  }
  return vars;
}

/** Apply CSS variables to the document root */
function applyVariablesToDocument(vars) {
  const root = document.documentElement;
  for (const [prop, value] of Object.entries(vars)) {
    root.style.setProperty(prop, value);
  }
}

/** Insert or update the decorative skin SVG background */
function applySkinDecor(svgText) {
  let container = document.getElementById('skin-decor');
  if (!container) {
    container = document.createElement('div');
    container.id = 'skin-decor';
    container.setAttribute('aria-hidden', 'true');
    document.body.prepend(container);
  }
  container.innerHTML = svgText;
  const svg = container.querySelector('svg');
  if (svg) {
    svg.setAttribute('data-shell', 'true');
    svg.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;opacity:0.12;';
  }
}

/** Send skin change to demo iframe */
function notifyDemo(skinId, variables) {
  if (!demoIframe?.contentWindow) return;
  demoIframe.contentWindow.postMessage({
    protocol: 'svg-playground',
    version: 1,
    type: 'skin-change',
    skin: skinId,
    variables
  }, '*');
}

/** Fallback variables when skin file can't load */
function applyFallbackVariables(skinId) {
  const vars = skinId === 'minimal' ? {
    '--bg': '#f5f5f0',
    '--bg-surface': '#ffffff',
    '--text': '#2a2a2a',
    '--text-muted': '#666666',
    '--accent': '#0066cc',
    '--border': '#e0e0e0',
  } : {
    '--bg': '#1a1a2e',
    '--bg-surface': '#16213e',
    '--text': '#e0e0e0',
    '--text-muted': '#8888aa',
    '--accent': '#00d4ff',
    '--border': '#2a2a4a',
  };
  skinVariables = vars;
  applyVariablesToDocument(vars);
}

export function getCurrentSkin() { return currentSkin; }
export function getCurrentVariables() { return skinVariables; }
