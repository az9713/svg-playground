import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(_skin, _variables) {},
  onCodeUpdate(_code) {},
});

// ─────────────────────────────────────────────────────────────
//  Sample SVGs
// ─────────────────────────────────────────────────────────────

const SAMPLES = {
  simple: `<?xml version="1.0" encoding="UTF-8"?>
<!-- Simple shapes example with redundant attributes -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="200" height="200" viewBox="0 0 200 200"
     version="1.1" baseProfile="full" x="0" y="0">
  <!-- Background rectangle -->
  <rect x="0" y="0" width="200" height="200" fill="#ffffff" stroke="none" opacity="1" rx="0" ry="0"/>
  <!-- Colored circle -->
  <circle cx="100" cy="100" r="70" fill="#ff0000" stroke="#000000" stroke-width="2" opacity="1"/>
  <!-- Triangle using polygon -->
  <polygon points="100,30 170,170 30,170" fill="#0000ff" stroke="" stroke-width="0" opacity="1"/>
  <!-- Small accent dot -->
  <circle cx="100" cy="100" r="10" fill="#ffffff" stroke="none"/>
</svg>`,

  icon: `<?xml version="1.0" encoding="utf-8"?>
<!-- Generator: Adobe Illustrator 26.0.0, SVG Export Plug-In . SVG Version: 6.00 Build 0)  -->
<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg"
     xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px"
     viewBox="0 0 24 24" style="enable-background:new 0 0 24 24;" xml:space="preserve">
  <metadata>
    <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
      <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">
        <dc:title>Home Icon</dc:title>
        <dc:creator>Designer Name</dc:creator>
        <dc:date>2024-01-15</dc:date>
      </rdf:Description>
    </rdf:RDF>
  </metadata>
  <!-- Home shape -->
  <path fill="#333333" stroke="none" opacity="1.0" d="M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z"/>
  <!-- Window accent -->
  <rect x="9" y="9" width="6" height="5" fill="#ffffff" stroke="" rx="0" ry="0"/>
  <!-- Door step -->
  <rect x="10" y="15" width="4" height="5" fill="#ffffff" stroke="none" opacity="1"/>
</svg>`,

  illustration: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<!-- Sunset illustration with editor bloat -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:cc="http://creativecommons.org/ns#"
     xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
     width="300px" height="200px" viewBox="0 0 300 200" version="1.1">
  <metadata>
    <rdf:RDF>
      <cc:Work rdf:about="">
        <dc:title>Sunset</dc:title>
        <dc:rights>CC0</dc:rights>
      </cc:Work>
    </rdf:RDF>
  </metadata>
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#001133;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#ff6600;stop-opacity:1" />
    </linearGradient>
  </defs>
  <!-- Sky background -->
  <rect x="0" y="0" width="300" height="200" fill="url(#sky)" stroke="none" opacity="1.0"/>
  <!-- Sun / moon orb -->
  <circle cx="150" cy="110" r="35" fill="#ffdd00" stroke="none" opacity="1"/>
  <!-- Water reflection -->
  <rect x="0" y="140" width="300" height="60" fill="#003366" stroke="" opacity="1.0" rx="0"/>
  <!-- Horizon line hills -->
  <path d="M 0,140 Q 75,110 150,140 Q 225,170 300,140 L 300,200 L 0,200 Z"
        fill="#001122" stroke="none" opacity="1.0"/>
  <!-- Reflection ripple 1 -->
  <ellipse cx="150" cy="165" rx="30" ry="4" fill="#ffdd00" opacity="0.5" stroke="none"/>
  <!-- Reflection ripple 2 -->
  <ellipse cx="150" cy="175" rx="18" ry="3" fill="#ffdd00" opacity="0.3" stroke="none"/>
</svg>`,
};

// ─────────────────────────────────────────────────────────────
//  DOM references
// ─────────────────────────────────────────────────────────────

const inputTextarea  = document.getElementById('input-svg');
const outputTextarea = document.getElementById('output-svg');
const btnOptimize    = document.getElementById('btn-optimize');
const btnCopy        = document.getElementById('btn-copy');
const copyFeedback   = document.getElementById('copy-feedback');
const statBefore     = document.getElementById('stat-before');
const statAfter      = document.getElementById('stat-after');
const statSaved      = document.getElementById('stat-saved');
const savingsFill    = document.getElementById('savings-fill');
const previewInput   = document.getElementById('preview-input');
const previewOutput  = document.getElementById('preview-output');
const changeList     = document.getElementById('change-list');

const optXmlDecl    = document.getElementById('opt-xml-decl');
const optMetadata   = document.getElementById('opt-metadata');
const optEmptyAttrs = document.getElementById('opt-empty-attrs');
const optColors     = document.getElementById('opt-colors');
const optDefaults   = document.getElementById('opt-defaults');
const optWhitespace = document.getElementById('opt-whitespace');

// ─────────────────────────────────────────────────────────────
//  Optimizer pipeline
// ─────────────────────────────────────────────────────────────

/**
 * Remove XML declaration (<?xml ... ?>) and XML/HTML comments.
 * Returns { result, count } where count is number of removals.
 */
function removeXmlDeclAndComments(svg) {
  let count = 0;

  // Remove XML declaration
  const withoutDecl = svg.replace(/<\?xml[^?]*\?>/gi, () => {
    count++;
    return '';
  });

  // Remove comments (including multi-line)
  const withoutComments = withoutDecl.replace(/<!--[\s\S]*?-->/g, () => {
    count++;
    return '';
  });

  return { result: withoutComments, count };
}

/**
 * Remove metadata-style elements: <metadata>, editor namespaces, and
 * xmlns attributes for non-standard namespaces (Illustrator, Inkscape, etc.).
 */
function removeMetadata(svg) {
  let count = 0;

  // Remove <metadata>...</metadata> blocks
  const withoutMeta = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, () => {
    count++;
    return '';
  });

  // Remove sodipodi / inkscape / dc / cc / rdf namespace declarations on svg element
  const editorNS = /\s+xmlns:(sodipodi|inkscape|dc|cc|rdf|xlink|adobe|ai|graph|i)[^"]*"[^"]*"/gi;
  const withoutNS = withoutMeta.replace(editorNS, () => {
    count++;
    return '';
  });

  // Remove editor-specific attributes (sodipodi:*, inkscape:*)
  const editorAttrs = /\s+(sodipodi|inkscape):[a-z-]+=["'][^"']*["']/gi;
  const withoutEditorAttrs = withoutNS.replace(editorAttrs, () => {
    count++;
    return '';
  });

  // Remove style="enable-background:..." (Illustrator legacy)
  const withoutEnableBg = withoutEditorAttrs.replace(/\s+style="enable-background:[^"]*"/gi, () => {
    count++;
    return '';
  });

  // Remove version and baseProfile attributes (SVG 1.1 defaults)
  const withoutVersion = withoutEnableBg.replace(/\s+version="[^"]*"/gi, () => {
    count++;
    return '';
  });

  const withoutBaseProfile = withoutVersion.replace(/\s+baseProfile="[^"]*"/gi, () => {
    count++;
    return '';
  });

  return { result: withoutBaseProfile, count };
}

/**
 * Remove attributes with empty string values (stroke="", fill="", etc.).
 */
function removeEmptyAttributes(svg) {
  let count = 0;
  const result = svg.replace(/\s+[\w:-]+=(?:""|'')/g, () => {
    count++;
    return '';
  });
  return { result, count };
}

/**
 * Shorten color values:
 *   #rrggbb → #rgb when all pairs are equal digits
 *   Longhand named colors → shorter hex where well-known
 */
function shortenColors(svg) {
  let count = 0;

  // #rrggbb → #rgb
  const result = svg.replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3/gi, (_m, r, g, b) => {
    count++;
    return `#${r}${g}${b}`.toLowerCase();
  });

  return { result, count };
}

/**
 * Remove default attribute values that browsers assume anyway.
 * E.g. opacity="1", stroke="none" (when fill is set), x="0" y="0" on rect,
 * fill-opacity="1", stroke-width="1", etc.
 */
function removeDefaultAttributes(svg) {
  let count = 0;
  const defaults = [
    // Fully redundant universal defaults
    [/\s+opacity="1(?:\.0+)?"/g, ''],
    [/\s+fill-opacity="1(?:\.0+)?"/g, ''],
    [/\s+stroke-opacity="1(?:\.0+)?"/g, ''],
    [/\s+stroke-width="1(?:\.0+)?"/g, ''],  // stroke-width 1 is only default when no stroke
    [/\s+stroke-linecap="butt"/g, ''],
    [/\s+stroke-linejoin="miter"/g, ''],
    [/\s+fill-rule="nonzero"/g, ''],
    [/\s+clip-rule="nonzero"/g, ''],
    [/\s+image-rendering="auto"/g, ''],
    [/\s+color-interpolation="sRGB"/g, ''],
    [/\s+display="inline"/g, ''],
    [/\s+visibility="visible"/g, ''],
    [/\s+overflow="visible"/g, ''],
    // rx="0" ry="0" are defaults on rect
    [/\s+rx="0(?:\.0+)?"/g, ''],
    [/\s+ry="0(?:\.0+)?"/g, ''],
    // xml:space="preserve" is default
    [/\s+xml:space="preserve"/g, ''],
    // standalone attribute (belongs in XML decl, not SVG)
    [/\s+standalone="[^"]*"/g, ''],
  ];

  let result = svg;
  for (const [pattern, replacement] of defaults) {
    result = result.replace(pattern, (m) => {
      count++;
      return replacement;
    });
  }

  return { result, count };
}

/**
 * Collapse excess whitespace: multiple spaces → single space,
 * leading/trailing spaces on lines removed, blank lines collapsed.
 */
function cleanWhitespace(svg) {
  let count = 0;

  // Collapse runs of spaces/tabs within a line (but not newlines)
  let result = svg.replace(/[ \t]{2,}/g, () => {
    count++;
    return ' ';
  });

  // Remove spaces immediately before closing > or />
  result = result.replace(/\s+(\/>|>)/g, (_m, close) => {
    count++;
    return close;
  });

  // Collapse multiple blank lines into one
  result = result.replace(/\n{3,}/g, () => {
    count++;
    return '\n\n';
  });

  // Trim leading/trailing whitespace on each line
  result = result.split('\n').map(line => line.trim()).join('\n');

  // Remove leading/trailing whitespace on the entire string
  result = result.trim();

  return { result, count };
}

// ─────────────────────────────────────────────────────────────
//  Main optimize function
// ─────────────────────────────────────────────────────────────

function optimize(input) {
  const changes = [];
  let current = input;

  if (optXmlDecl.checked) {
    const { result, count } = removeXmlDeclAndComments(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Removed ${count} XML declaration${count > 1 ? 's' : ''} / comment${count > 1 ? 's' : ''}`, type: 'ok' });
    }
  }

  if (optMetadata.checked) {
    const { result, count } = removeMetadata(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Removed ${count} metadata element${count > 1 ? 's' : ''} / editor attribute${count > 1 ? 's' : ''}`, type: 'ok' });
    }
  }

  if (optEmptyAttrs.checked) {
    const { result, count } = removeEmptyAttributes(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Removed ${count} empty attribute${count > 1 ? 's' : ''}`, type: 'ok' });
    }
  }

  if (optColors.checked) {
    const { result, count } = shortenColors(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Shortened ${count} color value${count > 1 ? 's' : ''} (#rrggbb → #rgb)`, type: 'ok' });
    }
  }

  if (optDefaults.checked) {
    const { result, count } = removeDefaultAttributes(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Removed ${count} default attribute value${count > 1 ? 's' : ''}`, type: 'ok' });
    }
  }

  if (optWhitespace.checked) {
    const { result, count } = cleanWhitespace(current);
    current = result;
    if (count > 0) {
      changes.push({ label: `Collapsed ${count} whitespace instance${count > 1 ? 's' : ''}`, type: 'ok' });
    }
  }

  return { output: current, changes };
}

// ─────────────────────────────────────────────────────────────
//  Utilities
// ─────────────────────────────────────────────────────────────

function byteSize(str) {
  return new TextEncoder().encode(str).length;
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(2)} KB`;
}

function renderPreview(container, svgString) {
  if (!svgString.trim()) {
    container.innerHTML = '<span class="preview-placeholder">Paste SVG above to preview</span>';
    return;
  }
  // Sanitize: only allow if it parses as valid SVG
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const err = doc.querySelector('parsererror');
  if (err) {
    container.innerHTML = '<span class="preview-placeholder" style="color:#f87171">Invalid SVG — cannot preview</span>';
    return;
  }
  const svgEl = doc.documentElement;
  // Ensure it fits in the preview box
  svgEl.removeAttribute('width');
  svgEl.removeAttribute('height');
  svgEl.style.maxWidth = '100%';
  svgEl.style.maxHeight = '170px';
  container.innerHTML = '';
  container.appendChild(document.importNode(svgEl, true));
}

function updateStats(inputStr, outputStr) {
  const before = byteSize(inputStr);
  const after  = byteSize(outputStr);
  const saved  = before - after;
  const pct    = before > 0 ? Math.max(0, (saved / before) * 100) : 0;

  statBefore.textContent = formatBytes(before);
  statAfter.textContent  = formatBytes(after);

  if (saved > 0) {
    statSaved.textContent = `-${formatBytes(saved)} (${pct.toFixed(1)}%)`;
    statSaved.className   = 'stat-val savings';
  } else if (saved === 0) {
    statSaved.textContent = 'No change';
    statSaved.className   = 'stat-val none';
  } else {
    statSaved.textContent = `+${formatBytes(-saved)} (larger)`;
    statSaved.className   = 'stat-val';
  }

  savingsFill.style.width = `${Math.min(100, pct)}%`;
}

function renderChanges(changes) {
  if (changes.length === 0) {
    changeList.innerHTML = '<li class="no-changes">No changes applied — all optimizations produced identical output.</li>';
    return;
  }
  changeList.innerHTML = changes.map(c => `
    <li class="change-item">
      <span class="change-badge ${c.type === 'warn' ? 'warn' : ''}">
        ${c.type === 'warn' ? 'WARN' : 'OK'}
      </span>
      ${escapeHtml(c.label)}
    </li>
  `).join('');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ─────────────────────────────────────────────────────────────
//  Event handlers
// ─────────────────────────────────────────────────────────────

function runOptimize() {
  const input = inputTextarea.value;
  if (!input.trim()) return;

  const { output, changes } = optimize(input);

  outputTextarea.value = output;

  updateStats(input, output);
  renderChanges(changes);
  renderPreview(previewInput, input);
  renderPreview(previewOutput, output);
}

btnOptimize.addEventListener('click', runOptimize);

// Live input preview update (input side only, no auto-optimize)
inputTextarea.addEventListener('input', () => {
  const val = inputTextarea.value.trim();
  if (val) {
    renderPreview(previewInput, val);
    const before = byteSize(val);
    statBefore.textContent = formatBytes(before);
    statAfter.textContent  = '—';
    statSaved.textContent  = '—';
    statSaved.className    = 'stat-val';
    savingsFill.style.width = '0%';
  } else {
    previewInput.innerHTML = '<span class="preview-placeholder">Paste SVG above to preview</span>';
  }
});

// Copy to clipboard
btnCopy.addEventListener('click', () => {
  const out = outputTextarea.value;
  if (!out) return;
  navigator.clipboard.writeText(out).then(() => {
    copyFeedback.classList.add('visible');
    setTimeout(() => copyFeedback.classList.remove('visible'), 2000);
  }).catch(() => {
    // Fallback for browsers without clipboard API
    outputTextarea.select();
    document.execCommand('copy');
  });
});

// Sample loaders
document.querySelectorAll('[data-sample]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sample;
    if (SAMPLES[key]) {
      inputTextarea.value = SAMPLES[key];
      // Reset output
      outputTextarea.value = '';
      previewOutput.innerHTML = '<span class="preview-placeholder">Click Optimize to see result</span>';
      changeList.innerHTML = '<li class="no-changes">Run optimizer to see what changed.</li>';
      // Update input preview and size
      renderPreview(previewInput, SAMPLES[key]);
      const before = byteSize(SAMPLES[key]);
      statBefore.textContent = formatBytes(before);
      statAfter.textContent  = '—';
      statSaved.textContent  = '—';
      statSaved.className    = 'stat-val';
      savingsFill.style.width = '0%';
    }
  });
});

// Load the first sample automatically
inputTextarea.value = SAMPLES.icon;
renderPreview(previewInput, SAMPLES.icon);
statBefore.textContent = formatBytes(byteSize(SAMPLES.icon));
