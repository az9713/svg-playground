import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// ── Shell integration ─────────────────────────────────────────────────────────
initDemo({
  onSkinChange(_skin, variables) {
    // When the shell pushes a skin, reflect it in our own controls too
    if (variables) {
      applyVariables(variables);
      syncControlsFromCurrentVars();
      refreshPreview();
    }
  },
});

// ── Skin variable definitions ─────────────────────────────────────────────────

/** All variables we expose for editing, with their types and default values. */
const VAR_DEFS = [
  { name: '--bg',           type: 'color', default: '#1a1a2e' },
  { name: '--bg-surface',   type: 'color', default: '#16213e' },
  { name: '--text',         type: 'color', default: '#e0e0e0' },
  { name: '--text-muted',   type: 'color', default: '#8888aa' },
  { name: '--accent',       type: 'color', default: '#00d4ff' },
  { name: '--accent-hover', type: 'color', default: '#00b8e6' },
  { name: '--border',       type: 'color', default: '#2a2a4a' },
  { name: '--radius',       type: 'px',    default: '8px'     },
  { name: '--shadow',       type: 'text',  default: '0 2px 12px rgba(0,0,0,0.3)' },
];

/** Built-in preset skins. */
const PRESETS = {
  default: {
    '--bg':           '#1a1a2e',
    '--bg-surface':   '#16213e',
    '--text':         '#e0e0e0',
    '--text-muted':   '#8888aa',
    '--accent':       '#00d4ff',
    '--accent-hover': '#00b8e6',
    '--border':       '#2a2a4a',
    '--radius':       '8px',
    '--shadow':       '0 2px 12px rgba(0,0,0,0.3)',
  },
  midnight: {
    '--bg':           '#0d0d1a',
    '--bg-surface':   '#111127',
    '--text':         '#c8c8e8',
    '--text-muted':   '#666688',
    '--accent':       '#a78bfa',
    '--accent-hover': '#8b5cf6',
    '--border':       '#1e1e3a',
    '--radius':       '12px',
    '--shadow':       '0 4px 20px rgba(0,0,0,0.5)',
  },
  forest: {
    '--bg':           '#0d1a0f',
    '--bg-surface':   '#111f13',
    '--text':         '#d0e8d4',
    '--text-muted':   '#6a9870',
    '--accent':       '#4ade80',
    '--accent-hover': '#22c55e',
    '--border':       '#1e3a22',
    '--radius':       '6px',
    '--shadow':       '0 2px 12px rgba(0,0,0,0.4)',
  },
  light: {
    '--bg':           '#f5f5f7',
    '--bg-surface':   '#ffffff',
    '--text':         '#1a1a2e',
    '--text-muted':   '#6b7280',
    '--accent':       '#3b82f6',
    '--accent-hover': '#2563eb',
    '--border':       '#e2e8f0',
    '--radius':       '8px',
    '--shadow':       '0 1px 6px rgba(0,0,0,0.08)',
  },
  candy: {
    '--bg':           '#1a0a2e',
    '--bg-surface':   '#220f3c',
    '--text':         '#f0d0ff',
    '--text-muted':   '#a060c8',
    '--accent':       '#f472b6',
    '--accent-hover': '#ec4899',
    '--border':       '#3a1a5a',
    '--radius':       '16px',
    '--shadow':       '0 4px 16px rgba(244,114,182,0.2)',
  },
  terminal: {
    '--bg':           '#0a0a0a',
    '--bg-surface':   '#111111',
    '--text':         '#00ff41',
    '--text-muted':   '#008f11',
    '--accent':       '#00ff41',
    '--accent-hover': '#00cc33',
    '--border':       '#003300',
    '--radius':       '2px',
    '--shadow':       '0 0 8px rgba(0,255,65,0.15)',
  },
};

// ── State ──────────────────────────────────────────────────────────────────────
let currentVars = { ...PRESETS.default };
let patternType = 'none';
let patternColor = '#00d4ff';
let patternOpacity = 0.08;
let patternSize = 20;

// ── DOM refs ──────────────────────────────────────────────────────────────────
const statusBar     = document.getElementById('statusBar');
const applyBtn      = document.getElementById('applyBtn');
const exportBtn     = document.getElementById('exportBtn');
const resetBtn      = document.getElementById('resetBtn');
const exportSection = document.getElementById('exportSection');
const exportOutput  = document.getElementById('exportOutput');
const copyExportBtn = document.getElementById('copyExportBtn');

// SVG preview elements — backgrounds and surfaces
const pvIds = {
  bg:         document.getElementById('pvBg'),
  nav:        document.getElementById('pvNav'),
  navTitle:   document.getElementById('pvNavTitle'),
  navBtn:     document.getElementById('pvNavBtn'),
  navBtnTxt:  document.getElementById('pvNavBtnTxt'),
  footer:     document.getElementById('pvFooter'),
  footerTxt:  document.getElementById('pvFooterTxt'),
  outline:    document.getElementById('pvOutline'),
};

// All card elements (6 cards × rect + accent + 3 text)
const CARD_COUNT = 6;

// ── Utility functions ─────────────────────────────────────────────────────────

/**
 * Convert a CSS hex color to the format expected by input[type=color].
 * Handles 3-digit and 6-digit hex. Falls back to black for non-hex values.
 */
function cssColorToHex(value) {
  if (!value) return '#000000';
  const v = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(v)) {
    const [, r, g, b] = v.match(/^#(.)(.)(.)$/);
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  // For rgb/rgba/named colors, fall back to black — can't easily convert without canvas
  return '#000000';
}

/**
 * Extract the numeric portion from a value like "8px" or "12".
 */
function extractPxNumber(value) {
  return parseInt(value, 10) || 0;
}

/**
 * Apply a variables map to the document root and our local state.
 */
function applyVariables(vars) {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
    currentVars[key] = value;
  }
}

/**
 * Set status bar message, optionally highlighting it briefly.
 */
function setStatus(msg, highlight = false) {
  statusBar.textContent = msg;
  if (highlight) {
    statusBar.classList.add('active');
    setTimeout(() => statusBar.classList.remove('active'), 2000);
  }
}

// ── Control binding ───────────────────────────────────────────────────────────

/**
 * Sync all input controls to reflect the current state of currentVars.
 * Called after loading a preset or receiving a skin from the shell.
 */
function syncControlsFromCurrentVars() {
  for (const def of VAR_DEFS) {
    const value = currentVars[def.name] ?? def.default;

    if (def.type === 'color') {
      // Build control id from var name: --bg => var-bg, --bg-surface => var-bg-surface
      const id = 'var-' + def.name.replace(/^--/, '').replace(/-/g, '-');
      const picker = document.getElementById(id);
      const hexSpan = document.getElementById('hex-' + def.name.replace(/^--/, ''));
      if (picker) picker.value = cssColorToHex(value);
      if (hexSpan) hexSpan.textContent = cssColorToHex(value);
    } else if (def.type === 'px') {
      const id = 'var-' + def.name.replace(/^--/, '').replace(/-/g, '-');
      const input = document.getElementById(id);
      if (input) input.value = extractPxNumber(value);
    } else if (def.type === 'text') {
      const id = 'var-' + def.name.replace(/^--/, '').replace(/-/g, '-');
      const input = document.getElementById(id);
      if (input) input.value = value;
    }
  }
}

/** Bind all color/number/text variable inputs. */
function bindVariableControls() {
  // Color pickers
  const colorInputs = document.querySelectorAll('input[type="color"][data-var]');
  colorInputs.forEach(input => {
    const varName = input.dataset.var;
    input.addEventListener('input', () => {
      const hex = input.value;
      // Update hex display
      const hexId = 'hex-' + varName.replace(/^--/, '');
      const hexSpan = document.getElementById(hexId);
      if (hexSpan) hexSpan.textContent = hex;
      // Apply
      currentVars[varName] = hex;
      applyVariables({ [varName]: hex });
      refreshPreview();
      setStatus(`${varName} = ${hex}`, true);
    });
  });

  // Number inputs (px-valued)
  const numberInputs = document.querySelectorAll('input[type="number"][data-var]');
  numberInputs.forEach(input => {
    const varName = input.dataset.var;
    const unit = input.dataset.unit ?? '';
    input.addEventListener('input', () => {
      const val = `${input.value}${unit}`;
      currentVars[varName] = val;
      applyVariables({ [varName]: val });
      refreshPreview();
      setStatus(`${varName} = ${val}`, true);
    });
  });

  // Text inputs (shadow)
  const textInputs = document.querySelectorAll('input[type="text"][data-var]');
  textInputs.forEach(input => {
    const varName = input.dataset.var;
    input.addEventListener('input', () => {
      const val = input.value;
      currentVars[varName] = val;
      applyVariables({ [varName]: val });
      refreshPreview();
      setStatus(`${varName} updated`, true);
    });
  });
}

/** Bind preset buttons. */
function bindPresetButtons() {
  document.querySelectorAll('.preset-btn[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetKey = btn.dataset.preset;
      const preset = PRESETS[presetKey];
      if (!preset) return;

      // Update active state
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Apply
      currentVars = { ...preset };
      applyVariables(currentVars);
      syncControlsFromCurrentVars();
      refreshPreview();
      setStatus(`Loaded preset: "${btn.textContent}"`, true);
    });
  });
}

// ── Pattern controls ──────────────────────────────────────────────────────────

/** Bind pattern type buttons, color, opacity, size. */
function bindPatternControls() {
  document.querySelectorAll('.pattern-type-btn[data-pattern]').forEach(btn => {
    btn.addEventListener('click', () => {
      patternType = btn.dataset.pattern;
      document.querySelectorAll('.pattern-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      refreshPreview();
      setStatus(`Pattern: ${patternType}`, true);
    });
  });

  document.getElementById('patternColor').addEventListener('input', e => {
    patternColor = e.target.value;
    refreshPreview();
  });

  const opacitySlider = document.getElementById('patternOpacity');
  const opacityVal    = document.getElementById('patternOpacityVal');
  opacitySlider.addEventListener('input', () => {
    patternOpacity = parseFloat(opacitySlider.value);
    opacityVal.textContent = patternOpacity.toFixed(2);
    refreshPreview();
  });

  const sizeSlider = document.getElementById('patternSize');
  const sizeVal    = document.getElementById('patternSizeVal');
  sizeSlider.addEventListener('input', () => {
    patternSize = parseInt(sizeSlider.value, 10);
    sizeVal.textContent = `${patternSize}px`;
    refreshPreview();
  });
}

// ── Preview rendering ─────────────────────────────────────────────────────────

/**
 * Build SVG child elements for the bgPattern <pattern> element
 * based on current patternType, patternColor, patternOpacity, patternSize.
 */
function buildPatternContent(patternEl) {
  // Clear existing content
  while (patternEl.firstChild) patternEl.removeChild(patternEl.firstChild);

  const ns = 'http://www.w3.org/2000/svg';
  const s = patternSize;
  const col = patternColor;
  const op = patternOpacity;

  patternEl.setAttribute('width', s);
  patternEl.setAttribute('height', s);

  if (patternType === 'none') {
    // No pattern — empty element, background color shows through solid
    return;
  }

  if (patternType === 'grid') {
    // Horizontal line
    const h = document.createElementNS(ns, 'line');
    h.setAttribute('x1', '0'); h.setAttribute('y1', '0');
    h.setAttribute('x2', s);  h.setAttribute('y2', '0');
    h.setAttribute('stroke', col);
    h.setAttribute('stroke-width', '0.5');
    h.setAttribute('stroke-opacity', op);
    patternEl.appendChild(h);
    // Vertical line
    const v = document.createElementNS(ns, 'line');
    v.setAttribute('x1', '0'); v.setAttribute('y1', '0');
    v.setAttribute('x2', '0'); v.setAttribute('y2', s);
    v.setAttribute('stroke', col);
    v.setAttribute('stroke-width', '0.5');
    v.setAttribute('stroke-opacity', op);
    patternEl.appendChild(v);
  }

  if (patternType === 'dots') {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', s / 2);
    c.setAttribute('cy', s / 2);
    c.setAttribute('r', Math.max(1, s * 0.08));
    c.setAttribute('fill', col);
    c.setAttribute('fill-opacity', op * 8); // dots are tiny — boost visibility
    patternEl.appendChild(c);
  }

  if (patternType === 'diagonal') {
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '0');   line.setAttribute('y1', s);
    line.setAttribute('x2', s);     line.setAttribute('y2', '0');
    line.setAttribute('stroke', col);
    line.setAttribute('stroke-width', '0.75');
    line.setAttribute('stroke-opacity', op);
    patternEl.appendChild(line);
  }

  if (patternType === 'hexagons') {
    // Regular hexagon using a path — flat-top orientation
    const w = s;
    const h2 = s * 0.866; // sqrt(3)/2 * s
    const hex = document.createElementNS(ns, 'path');
    const r = s * 0.48;
    const cx = w / 2, cy = h2 / 2;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
    }
    hex.setAttribute('d', `M ${pts.join(' L ')} Z`);
    hex.setAttribute('fill', 'none');
    hex.setAttribute('stroke', col);
    hex.setAttribute('stroke-width', '0.6');
    hex.setAttribute('stroke-opacity', op);
    patternEl.setAttribute('height', h2.toFixed(2));
    patternEl.appendChild(hex);
  }

  if (patternType === 'crosshatch') {
    // Diagonal in one direction
    const l1 = document.createElementNS(ns, 'line');
    l1.setAttribute('x1', '0'); l1.setAttribute('y1', s);
    l1.setAttribute('x2', s);   l1.setAttribute('y2', '0');
    l1.setAttribute('stroke', col);
    l1.setAttribute('stroke-width', '0.5');
    l1.setAttribute('stroke-opacity', op);
    patternEl.appendChild(l1);
    // Diagonal in the other direction
    const l2 = document.createElementNS(ns, 'line');
    l2.setAttribute('x1', '0'); l2.setAttribute('y1', '0');
    l2.setAttribute('x2', s);   l2.setAttribute('y2', s);
    l2.setAttribute('stroke', col);
    l2.setAttribute('stroke-width', '0.5');
    l2.setAttribute('stroke-opacity', op);
    patternEl.appendChild(l2);
  }
}

/**
 * Refresh the mini SVG UI preview using currentVars + current pattern settings.
 * All elements are painted programmatically to keep them in sync.
 */
function refreshPreview() {
  const bg        = currentVars['--bg']         || '#1a1a2e';
  const bgSurface = currentVars['--bg-surface'] || '#16213e';
  const text      = currentVars['--text']       || '#e0e0e0';
  const textMuted = currentVars['--text-muted'] || '#8888aa';
  const accent    = currentVars['--accent']     || '#00d4ff';
  const border    = currentVars['--border']     || '#2a2a4a';
  const radius    = extractPxNumber(currentVars['--radius'] || '8px');

  // Background pattern element
  const patternEl = document.getElementById('bgPattern');
  buildPatternContent(patternEl);

  // Background rect always uses bg color; pattern overlay rect sits on top
  const pvBg = document.getElementById('pvBg');
  pvBg.setAttribute('fill', bg);

  // Lazily create the pattern overlay rect and toggle its visibility
  let patternOverlay = document.getElementById('pvBgPatternOverlay');
  if (!patternOverlay) {
    const ns = 'http://www.w3.org/2000/svg';
    patternOverlay = document.createElementNS(ns, 'rect');
    patternOverlay.setAttribute('id', 'pvBgPatternOverlay');
    patternOverlay.setAttribute('width', '560');
    patternOverlay.setAttribute('height', '340');
    patternOverlay.setAttribute('fill', 'url(#bgPattern)');
    // Insert immediately after pvBg so it layers on top of the background
    pvBg.parentNode.insertBefore(patternOverlay, pvBg.nextSibling);
  }
  patternOverlay.style.display = (patternType === 'none') ? 'none' : '';

  // Nav bar
  const nav = document.getElementById('pvNav');
  nav.setAttribute('fill', bgSurface);
  nav.setAttribute('stroke', border);
  nav.setAttribute('stroke-width', '0.5');

  const navTitle = document.getElementById('pvNavTitle');
  navTitle.setAttribute('fill', accent);

  const navBtn = document.getElementById('pvNavBtn');
  navBtn.setAttribute('fill', accent);

  const navBtnTxt = document.getElementById('pvNavBtnTxt');
  navBtnTxt.setAttribute('fill', bg);

  // Cards
  for (let i = 1; i <= CARD_COUNT; i++) {
    const card = document.getElementById(`pvCard${i}`);
    if (card) {
      card.setAttribute('fill', bgSurface);
      card.setAttribute('stroke', border);
      card.setAttribute('stroke-width', '0.5');
      card.setAttribute('rx', Math.min(radius, 12));
    }
    const cardAccent = document.getElementById(`pvCard${i}Accent`);
    if (cardAccent) {
      cardAccent.setAttribute('fill', accent);
      cardAccent.setAttribute('rx', Math.min(radius, 4));
    }
    const cardTitle = document.getElementById(`pvCard${i}Title`);
    if (cardTitle) cardTitle.setAttribute('fill', text);
    const cardDesc = document.getElementById(`pvCard${i}Desc`);
    if (cardDesc) cardDesc.setAttribute('fill', textMuted);
    const cardTag = document.getElementById(`pvCard${i}Tag`);
    if (cardTag) cardTag.setAttribute('fill', accent);
  }

  // Footer
  const footer = document.getElementById('pvFooter');
  footer.setAttribute('fill', bgSurface);
  footer.setAttribute('stroke', border);
  footer.setAttribute('stroke-width', '0.5');

  const footerTxt = document.getElementById('pvFooterTxt');
  footerTxt.setAttribute('fill', textMuted);

  // Outline
  const outline = document.getElementById('pvOutline');
  outline.setAttribute('stroke', border);
}

// ── Export Skin SVG ───────────────────────────────────────────────────────────

/**
 * Generate a complete, self-contained SVG file representing the skin.
 * Uses <svg> with embedded <style> containing :root custom properties
 * and a pattern definition for the background.
 */
function generateSkinSVG() {
  const bg        = currentVars['--bg']         || '#1a1a2e';
  const bgSurface = currentVars['--bg-surface'] || '#16213e';
  const text      = currentVars['--text']       || '#e0e0e0';
  const textMuted = currentVars['--text-muted'] || '#8888aa';
  const accent    = currentVars['--accent']     || '#00d4ff';
  const accHover  = currentVars['--accent-hover']|| '#00b8e6';
  const border    = currentVars['--border']     || '#2a2a4a';
  const radius    = currentVars['--radius']     || '8px';
  const shadow    = currentVars['--shadow']     || '0 2px 12px rgba(0,0,0,0.3)';

  const patternDefs = buildPatternSVGString();
  const patternFill = (patternType !== 'none') ? 'url(#bgPattern)' : 'none';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 800 500"
     width="800" height="500"
     data-skin="custom">
  <!--
    SVG Playground — Exported Skin
    Generated by the Skin Editor demo.
    Load this file or embed the <style> block in your shell HTML.
  -->

  <defs>
${patternDefs}  </defs>

  <style>
    :root {
      --bg:           ${bg};
      --bg-surface:   ${bgSurface};
      --text:         ${text};
      --text-muted:   ${textMuted};
      --accent:       ${accent};
      --accent-hover: ${accHover};
      --border:       ${border};
      --radius:       ${radius};
      --shadow:       ${shadow};
    }
  </style>

  <!-- Background -->
  <rect width="800" height="500" fill="${bg}"/>
${patternType !== 'none' ? `  <rect width="800" height="500" fill="${patternFill}"/>` : ''}

  <!-- Nav bar sample -->
  <rect x="0" y="0" width="800" height="52" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <text x="20" y="33" font-size="18" font-weight="700" fill="${accent}"
        font-family="'Segoe UI', system-ui, sans-serif">SVG Playground</text>
  <rect x="700" y="12" width="80" height="28" rx="${radius}" fill="${accent}"/>
  <text x="740" y="30" text-anchor="middle" font-size="12" fill="${bg}"
        font-family="'Segoe UI', system-ui, sans-serif">Explore</text>

  <!-- Demo card samples -->
  <rect x="20" y="72" width="230" height="140" rx="${radius}" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <rect x="20" y="72" width="230" height="4" rx="2" fill="${accent}"/>
  <text x="36" y="100" font-size="14" font-weight="600" fill="${text}"
        font-family="'Segoe UI', system-ui, sans-serif">Gradient Studio</text>
  <text x="36" y="118" font-size="11" fill="${textMuted}"
        font-family="'Segoe UI', system-ui, sans-serif">Build linear &amp; radial gradients</text>
  <text x="36" y="192" font-size="10" fill="${accent}"
        font-family="'Segoe UI', system-ui, sans-serif">SVG · gradients</text>

  <rect x="270" y="72" width="230" height="140" rx="${radius}" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <rect x="270" y="72" width="230" height="4" rx="2" fill="${accent}"/>
  <text x="286" y="100" font-size="14" font-weight="600" fill="${text}"
        font-family="'Segoe UI', system-ui, sans-serif">Pattern Creator</text>
  <text x="286" y="118" font-size="11" fill="${textMuted}"
        font-family="'Segoe UI', system-ui, sans-serif">Design repeating tile patterns</text>
  <text x="286" y="192" font-size="10" fill="${accent}"
        font-family="'Segoe UI', system-ui, sans-serif">SVG · patterns</text>

  <rect x="520" y="72" width="230" height="140" rx="${radius}" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <rect x="520" y="72" width="230" height="4" rx="2" fill="${accent}"/>
  <text x="536" y="100" font-size="14" font-weight="600" fill="${text}"
        font-family="'Segoe UI', system-ui, sans-serif">Skin Editor</text>
  <text x="536" y="118" font-size="11" fill="${textMuted}"
        font-family="'Segoe UI', system-ui, sans-serif">Edit the playground skin live</text>
  <text x="536" y="192" font-size="10" fill="${accent}"
        font-family="'Segoe UI', system-ui, sans-serif">SVG · meta</text>

  <!-- Accent swatch strip -->
  <rect x="20" y="240" width="760" height="8" rx="4" fill="${accent}" opacity="0.3"/>
  <rect x="20" y="240" width="120" height="8" rx="4" fill="${accent}"/>

  <!-- Color swatch legend -->
  <rect x="20" y="270" width="32" height="32" rx="4" fill="${bg}" stroke="${border}" stroke-width="1"/>
  <text x="60" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--bg</text>

  <rect x="110" y="270" width="32" height="32" rx="4" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <text x="150" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--bg-surface</text>

  <rect x="240" y="270" width="32" height="32" rx="4" fill="${accent}" stroke="${border}" stroke-width="1"/>
  <text x="280" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--accent</text>

  <rect x="350" y="270" width="32" height="32" rx="4" fill="${border}" stroke="${border}" stroke-width="1"/>
  <text x="390" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--border</text>

  <rect x="460" y="270" width="32" height="32" rx="4" fill="${text}" stroke="${border}" stroke-width="1"/>
  <text x="500" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--text</text>

  <rect x="560" y="270" width="32" height="32" rx="4" fill="${textMuted}" stroke="${border}" stroke-width="1"/>
  <text x="600" y="291" font-size="10" fill="${textMuted}" font-family="'Segoe UI', system-ui, sans-serif">--text-muted</text>

  <!-- Footer -->
  <rect x="0" y="460" width="800" height="40" fill="${bgSurface}" stroke="${border}" stroke-width="1"/>
  <text x="20" y="484" font-size="11" fill="${textMuted}"
        font-family="'Segoe UI', system-ui, sans-serif">SVG Playground Skin — exported by Skin Editor demo</text>
</svg>`;
}

/**
 * Build the SVG <defs> string for the current background pattern,
 * ready to embed inside the exported SVG file.
 */
function buildPatternSVGString() {
  if (patternType === 'none') return '';

  const s = patternSize;
  const col = patternColor;
  const op = patternOpacity;

  let inner = '';

  if (patternType === 'grid') {
    inner = `      <line x1="0" y1="0" x2="${s}" y2="0" stroke="${col}" stroke-width="0.5" stroke-opacity="${op}"/>
      <line x1="0" y1="0" x2="0" y2="${s}" stroke="${col}" stroke-width="0.5" stroke-opacity="${op}"/>`;
  }
  if (patternType === 'dots') {
    const r = Math.max(1, s * 0.08);
    inner = `      <circle cx="${s/2}" cy="${s/2}" r="${r.toFixed(2)}" fill="${col}" fill-opacity="${(op * 8).toFixed(2)}"/>`;
  }
  if (patternType === 'diagonal') {
    inner = `      <line x1="0" y1="${s}" x2="${s}" y2="0" stroke="${col}" stroke-width="0.75" stroke-opacity="${op}"/>`;
  }
  if (patternType === 'hexagons') {
    const r = s * 0.48;
    const h2 = (s * 0.866).toFixed(2);
    const cx = s / 2, cy = s * 0.866 / 2;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
    }
    inner = `      <path d="M ${pts.join(' L ')} Z" fill="none" stroke="${col}" stroke-width="0.6" stroke-opacity="${op}"/>`;
    return `    <pattern id="bgPattern" patternUnits="userSpaceOnUse" width="${s}" height="${h2}">\n${inner}\n    </pattern>\n`;
  }
  if (patternType === 'crosshatch') {
    inner = `      <line x1="0" y1="${s}" x2="${s}" y2="0" stroke="${col}" stroke-width="0.5" stroke-opacity="${op}"/>
      <line x1="0" y1="0" x2="${s}" y2="${s}" stroke="${col}" stroke-width="0.5" stroke-opacity="${op}"/>`;
  }

  return `    <pattern id="bgPattern" patternUnits="userSpaceOnUse" width="${s}" height="${s}">\n${inner}\n    </pattern>\n`;
}

// ── Action button handlers ────────────────────────────────────────────────────

/** "Apply to Playground" — send current vars via postMessage to the shell. */
function handleApply() {
  // Build the variables payload (all current vars)
  const variables = { ...currentVars };

  // Send to shell using the protocol
  sendToShell(MSG.SKIN_CHANGE, {
    skin: 'custom',
    variables,
  });

  const origText = applyBtn.textContent;
  applyBtn.textContent = 'Sent to Shell!';
  applyBtn.classList.add('success');
  setTimeout(() => {
    applyBtn.textContent = origText;
    applyBtn.classList.remove('success');
  }, 1800);

  setStatus('Skin variables sent to parent shell via postMessage.', true);
}

/** "Export Skin" — generate and show the SVG file content. */
function handleExport() {
  const svg = generateSkinSVG();
  exportOutput.textContent = svg;
  exportSection.style.display = '';
  exportSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  setStatus('Skin SVG generated below. Click "Copy" to copy it.', true);
}

/** "Reset to Default" — restore the default preset. */
function handleReset() {
  currentVars = { ...PRESETS.default };
  applyVariables(currentVars);
  syncControlsFromCurrentVars();

  // Reset pattern controls
  patternType = 'none';
  patternColor = '#00d4ff';
  patternOpacity = 0.08;
  patternSize = 20;
  document.getElementById('patternColor').value = patternColor;
  document.getElementById('patternOpacity').value = patternOpacity;
  document.getElementById('patternOpacityVal').textContent = '0.08';
  document.getElementById('patternSize').value = patternSize;
  document.getElementById('patternSizeVal').textContent = '20px';
  document.querySelectorAll('.pattern-type-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.pattern === 'none');
  });

  // Reset preset button active state
  document.querySelectorAll('.preset-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === 'default');
  });

  refreshPreview();
  setStatus('Reset to default skin.', true);
}

/** Copy export output to clipboard. */
function handleCopyExport() {
  const text = exportOutput.textContent;
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    copyExportBtn.textContent = 'Copied!';
    copyExportBtn.classList.add('copied');
    setTimeout(() => {
      copyExportBtn.textContent = 'Copy';
      copyExportBtn.classList.remove('copied');
    }, 2000);
  }).catch(() => {
    // Fallback: select all text in the pre
    const range = document.createRange();
    range.selectNode(exportOutput);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  });
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

function init() {
  // Initialize controls from defaults (already applied via CSS)
  syncControlsFromCurrentVars();

  // Bind all interactive controls
  bindVariableControls();
  bindPresetButtons();
  bindPatternControls();

  // Action buttons
  applyBtn.addEventListener('click', handleApply);
  exportBtn.addEventListener('click', handleExport);
  resetBtn.addEventListener('click', handleReset);
  copyExportBtn.addEventListener('click', handleCopyExport);
  document.getElementById('downloadExportBtn').addEventListener('click', () => {
    const text = exportOutput.textContent;
    if (!text) { handleExport(); }
    const svg = exportOutput.textContent;
    if (!svg) return;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'custom-skin.svg';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Initial preview render
  refreshPreview();
}

init();
