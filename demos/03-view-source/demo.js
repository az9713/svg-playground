import { initDemo } from '../../shared/demo-contract.js';

// ─────────────────────────────────────────────────────────────────────────────
// Layer definitions — each layer has an id, element tag, description, and
// a fill swatch colour used in the layer list UI.
// ─────────────────────────────────────────────────────────────────────────────
const LAYERS = [
  {
    id: 'sky',
    tag: 'rect',
    desc: 'Sky gradient background',
    swatch: '#87ceeb',
    depth: 1,
  },
  {
    id: 'sun',
    tag: 'circle',
    desc: 'Sun with radial glow',
    swatch: '#ffe066',
    depth: 2,
  },
  {
    id: 'mountains',
    tag: 'path',
    desc: 'Mountain range (polygon path)',
    swatch: '#6b7f9e',
    depth: 3,
  },
  {
    id: 'lake',
    tag: 'path',
    desc: 'Lake with reflection band',
    swatch: '#3a7bd5',
    depth: 4,
  },
  {
    id: 'trees',
    tag: 'g',
    desc: 'Pine trees (group of paths)',
    swatch: '#2e7d32',
    depth: 5,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SVG source — a hand-crafted landscape scene.
// Each top-level group carries data-layer="<id>" so click delegation works.
// ─────────────────────────────────────────────────────────────────────────────
const SVG_SOURCE = `<svg
  id="landscape-svg"
  class="demo-svg"
  viewBox="0 0 500 320"
  xmlns="http://www.w3.org/2000/svg"
  aria-label="Mountain landscape illustration">

  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#1a237e"/>
      <stop offset="45%"  stop-color="#4fc3f7"/>
      <stop offset="100%" stop-color="#b3e5fc"/>
    </linearGradient>
    <linearGradient id="lakeGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="#3a7bd5" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#1a237e" stop-opacity="0.7"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%"   stop-color="#fff9c4" stop-opacity="1"/>
      <stop offset="40%"  stop-color="#ffe066" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#ffb300" stop-opacity="0"/>
    </radialGradient>
    <filter id="treeShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Layer 1: Sky -->
  <g data-layer="sky">
    <rect x="0" y="0" width="500" height="320" fill="url(#skyGrad)"/>
  </g>

  <!-- Layer 2: Sun -->
  <g data-layer="sun">
    <!-- Outer glow halo -->
    <circle cx="390" cy="72" r="52" fill="url(#sunGlow)" opacity="0.6"/>
    <!-- Main disc -->
    <circle cx="390" cy="72" r="28" fill="#ffe066" stroke="#ffb300" stroke-width="1.5"/>
    <!-- Rays -->
    <g stroke="#ffb300" stroke-width="1.5" stroke-linecap="round" opacity="0.7">
      <line x1="390" y1="28"  x2="390" y2="18"/>
      <line x1="390" y1="116" x2="390" y2="126"/>
      <line x1="346" y1="72"  x2="336" y2="72"/>
      <line x1="434" y1="72"  x2="444" y2="72"/>
      <line x1="359" y1="41"  x2="352" y2="34"/>
      <line x1="421" y1="103" x2="428" y2="110"/>
      <line x1="421" y1="41"  x2="428" y2="34"/>
      <line x1="359" y1="103" x2="352" y2="110"/>
    </g>
  </g>

  <!-- Layer 3: Mountains -->
  <g data-layer="mountains">
    <!-- Far mountains (lighter) -->
    <path
      d="M0,210
         L40,145 L80,175 L120,120 L160,155 L200,110
         L240,148 L280,105 L320,140 L360,95
         L400,130 L440,90 L480,118 L500,100
         L500,220 L0,220 Z"
      fill="#7b94b5" opacity="0.65"/>
    <!-- Near mountains (darker) -->
    <path
      d="M0,220
         L30,175 L65,195 L100,148 L145,185 L185,135
         L230,170 L265,128 L305,165 L345,118
         L385,150 L420,110 L460,140 L500,125
         L500,235 L0,235 Z"
      fill="#4a5f7a"/>
    <!-- Snow caps -->
    <path
      d="M100,148 L115,162 L130,150 L145,185
         M185,135 L200,150 L215,138
         M265,128 L278,143 L292,130
         M345,118 L358,133 L372,120
         M420,110 L432,125 L444,112"
      fill="none" stroke="#dce8f5" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round" opacity="0.8"/>
  </g>

  <!-- Layer 4: Lake -->
  <g data-layer="lake">
    <!-- Water body -->
    <path
      d="M0,258 C80,248 160,242 250,244 C340,246 420,252 500,258
         L500,290 C420,298 340,302 250,300 C160,298 80,294 0,290 Z"
      fill="url(#lakeGrad)"/>
    <!-- Reflection shimmer bands -->
    <path d="M60,264 Q130,260 200,264" fill="none" stroke="#e3f2fd" stroke-width="1.2" opacity="0.5"/>
    <path d="M80,271 Q160,267 240,271" fill="none" stroke="#e3f2fd" stroke-width="0.9" opacity="0.4"/>
    <path d="M200,268 Q290,263 380,268" fill="none" stroke="#e3f2fd" stroke-width="1.1" opacity="0.45"/>
    <path d="M280,275 Q350,270 430,275" fill="none" stroke="#e3f2fd" stroke-width="0.8" opacity="0.35"/>
    <!-- Sun reflection -->
    <ellipse cx="390" cy="274" rx="18" ry="5" fill="#ffe066" opacity="0.35"/>
    <ellipse cx="390" cy="280" rx="10" ry="3" fill="#ffe066" opacity="0.2"/>
  </g>

  <!-- Layer 5: Trees -->
  <g data-layer="trees" filter="url(#treeShadow)">
    <!-- A row of pine trees at various sizes/positions -->
    <!-- Tree helper: trunk + two triangle tiers -->

    <!-- Tree 1 -->
    <g transform="translate(18, 195)">
      <rect x="-3" y="52" width="6" height="14" fill="#5d4037"/>
      <polygon points="0,-2 16,30 -16,30"  fill="#2e7d32"/>
      <polygon points="0,14 20,52 -20,52" fill="#1b5e20"/>
    </g>

    <!-- Tree 2 -->
    <g transform="translate(55, 202)">
      <rect x="-2.5" y="42" width="5" height="12" fill="#5d4037"/>
      <polygon points="0,-2 13,24 -13,24"  fill="#388e3c"/>
      <polygon points="0,12 17,42 -17,42" fill="#2e7d32"/>
    </g>

    <!-- Tree 3 -->
    <g transform="translate(88, 192)">
      <rect x="-3" y="56" width="6" height="15" fill="#4e342e"/>
      <polygon points="0,-2 18,32 -18,32"  fill="#2e7d32"/>
      <polygon points="0,16 22,56 -22,56" fill="#1b5e20"/>
    </g>

    <!-- Tree 4 -->
    <g transform="translate(128, 198)">
      <rect x="-2" y="44" width="4" height="11" fill="#5d4037"/>
      <polygon points="0,-2 12,26 -12,26"  fill="#43a047"/>
      <polygon points="0,12 16,44 -16,44" fill="#2e7d32"/>
    </g>

    <!-- Tree 5 -->
    <g transform="translate(158, 190)">
      <rect x="-3" y="58" width="6" height="14" fill="#4e342e"/>
      <polygon points="0,-2 19,34 -19,34"  fill="#2e7d32"/>
      <polygon points="0,18 23,58 -23,58" fill="#1b5e20"/>
    </g>

    <!-- Tree 6 (right side cluster) -->
    <g transform="translate(340, 197)">
      <rect x="-3" y="50" width="6" height="13" fill="#5d4037"/>
      <polygon points="0,-2 16,28 -16,28"  fill="#388e3c"/>
      <polygon points="0,14 20,50 -20,50" fill="#2e7d32"/>
    </g>

    <!-- Tree 7 -->
    <g transform="translate(375, 189)">
      <rect x="-3" y="60" width="6" height="15" fill="#4e342e"/>
      <polygon points="0,-2 20,36 -20,36"  fill="#2e7d32"/>
      <polygon points="0,18 24,60 -24,60" fill="#1b5e20"/>
    </g>

    <!-- Tree 8 -->
    <g transform="translate(410, 196)">
      <rect x="-2.5" y="46" width="5" height="12" fill="#5d4037"/>
      <polygon points="0,-2 14,26 -14,26"  fill="#43a047"/>
      <polygon points="0,12 18,46 -18,46" fill="#2e7d32"/>
    </g>

    <!-- Tree 9 -->
    <g transform="translate(445, 193)">
      <rect x="-3" y="54" width="6" height="14" fill="#5d4037"/>
      <polygon points="0,-2 17,30 -17,30"  fill="#2e7d32"/>
      <polygon points="0,15 21,54 -21,54" fill="#1b5e20"/>
    </g>

    <!-- Tree 10 -->
    <g transform="translate(480, 200)">
      <rect x="-2.5" y="42" width="5" height="11" fill="#4e342e"/>
      <polygon points="0,-2 13,24 -13,24"  fill="#388e3c"/>
      <polygon points="0,12 16,42 -16,42" fill="#2e7d32"/>
    </g>

    <!-- Middle trees (behind lake shore) -->
    <g transform="translate(215, 205)" opacity="0.75">
      <rect x="-2" y="38" width="4" height="10" fill="#5d4037"/>
      <polygon points="0,-2 11,20 -11,20"  fill="#43a047"/>
      <polygon points="0,10 14,38 -14,38" fill="#2e7d32"/>
    </g>

    <g transform="translate(248, 202)" opacity="0.75">
      <rect x="-2.5" y="44" width="5" height="12" fill="#5d4037"/>
      <polygon points="0,-2 13,24 -13,24"  fill="#2e7d32"/>
      <polygon points="0,12 16,44 -16,44" fill="#1b5e20"/>
    </g>

    <g transform="translate(280, 206)" opacity="0.75">
      <rect x="-2" y="38" width="4" height="10" fill="#4e342e"/>
      <polygon points="0,-2 10,20 -10,20"  fill="#388e3c"/>
      <polygon points="0,10 13,38 -13,38" fill="#2e7d32"/>
    </g>
  </g>

</svg>`;

// ─────────────────────────────────────────────────────────────────────────────
// Syntax-highlight a chunk of SVG/XML source
// ─────────────────────────────────────────────────────────────────────────────
function highlightXML(raw) {
  // Escape HTML entities first
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    // Comments
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="hl-comment">$1</span>')
    // Opening/closing tag names
    .replace(/(&lt;\/?)([\w:-]+)/g, '<span class="hl-punct">$1</span><span class="hl-tag">$2</span>')
    // Self-closing and closing angle brackets
    .replace(/(\/&gt;|&gt;)/g, '<span class="hl-punct">$1</span>')
    // Attribute names
    .replace(/\s([\w:-]+)=/g, ' <span class="hl-attr">$1</span>=')
    // Attribute values (double-quoted)
    .replace(/=(&quot;|")(.*?)(\1)/g, '=<span class="hl-value">"$2"</span>');
}

// ─────────────────────────────────────────────────────────────────────────────
// Format the outer-HTML of an element into an indented, highlighted string.
// We strip internal whitespace normalisation that browsers add and re-indent.
// ─────────────────────────────────────────────────────────────────────────────
function formatElementSource(el) {
  const serialised = new XMLSerializer().serializeToString(el);

  // Re-indent naively: insert newlines before each child tag
  let pretty = serialised
    .replace(/>\s*</g, '>\n<')
    .replace(/(<[^/][^>]*>)\n/g, '$1\n  ')
    // tidy multiple blank lines
    .replace(/\n{3,}/g, '\n\n');

  // Limit to a reasonable number of lines for display
  const lines = pretty.split('\n');
  const MAX_LINES = 80;
  if (lines.length > MAX_LINES) {
    pretty = lines.slice(0, MAX_LINES).join('\n') + '\n  <!-- … ' + (lines.length - MAX_LINES) + ' more lines … -->';
  }

  return pretty;
}

// ─────────────────────────────────────────────────────────────────────────────
// Build the source panel content for a clicked layer
// ─────────────────────────────────────────────────────────────────────────────
function buildSourcePanel(layerEl, layerDef) {
  const sourceBody = document.getElementById('source-body');
  const badge = document.getElementById('element-tag-badge');

  badge.textContent = `<${layerDef.tag}>`;
  badge.classList.add('visible');

  const raw = formatElementSource(layerEl);
  const highlighted = highlightXML(raw);

  const lineCount = raw.split('\n').length;
  const charCount = raw.replace(/\s/g, '').length;

  sourceBody.innerHTML = `
    <div class="code-block">
      <div class="code-block-header">
        <span>${layerDef.desc}</span>
        <button class="copy-btn" id="copy-btn">Copy</button>
      </div>
      <div class="code-scroll">
        <pre>${highlighted}</pre>
      </div>
    </div>

    <div class="layer-info">
      <div class="layer-info-header">All Layers — click to jump</div>
      <div class="layer-rows" id="layer-rows"></div>
    </div>

    <div class="simplify-callout">
      <strong>Tip:</strong> Use the <strong>Simplify</strong> slider above to strip layers
      one-by-one and watch the scene build from a single rect up to all ${LAYERS.length} layers.
    </div>
  `;

  // Populate layer list
  const layerRows = document.getElementById('layer-rows');
  LAYERS.forEach((ld) => {
    const svg = document.getElementById('landscape-svg');
    const el = svg ? svg.querySelector(`[data-layer="${ld.id}"]`) : null;
    const isVisible = el && el.getAttribute('data-hidden') !== 'true';

    const row = document.createElement('div');
    row.className = 'layer-row' + (ld.id === layerDef.id ? ' active' : '');
    row.dataset.layerId = ld.id;
    row.innerHTML = `
      <span class="layer-color-swatch" style="background:${ld.swatch}"></span>
      <span class="layer-tag-name">&lt;${ld.tag}&gt;</span>
      <span class="layer-desc">${ld.desc}</span>
      <span class="layer-visibility">${isVisible ? '●' : '○'}</span>
    `;
    row.addEventListener('click', () => {
      const targetEl = document.querySelector(`[data-layer="${ld.id}"]`);
      if (targetEl) selectLayer(targetEl, ld);
    });
    layerRows.appendChild(row);
  });

  // Copy button
  document.getElementById('copy-btn').addEventListener('click', function () {
    navigator.clipboard.writeText(raw).then(() => {
      this.textContent = 'Copied!';
      this.classList.add('copied');
      setTimeout(() => {
        this.textContent = 'Copy';
        this.classList.remove('copied');
      }, 1800);
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Select / deselect a layer
// ─────────────────────────────────────────────────────────────────────────────
let currentLayerId = null;

function selectLayer(layerEl, layerDef) {
  // Clear previous selection
  document.querySelectorAll('#landscape-svg [data-layer].selected').forEach((el) => {
    el.classList.remove('selected');
  });

  if (currentLayerId === layerDef.id) {
    // Toggle off
    currentLayerId = null;
    clearSourcePanel();
    return;
  }

  currentLayerId = layerDef.id;
  layerEl.classList.add('selected');
  buildSourcePanel(layerEl, layerDef);
}

function clearSourcePanel() {
  const badge = document.getElementById('element-tag-badge');
  badge.classList.remove('visible');
  document.getElementById('source-body').innerHTML = `
    <p class="hint-text">
      <strong>Click any shape</strong> in the illustration<br/>
      to inspect its SVG source code.<br/><br/>
      Try the <strong>X-Ray</strong> toggle to see element<br/>
      boundaries and tag names.
    </p>
  `;
}

// ─────────────────────────────────────────────────────────────────────────────
// X-ray mode — overlay element boundaries + tag labels
// ─────────────────────────────────────────────────────────────────────────────
let xrayActive = false;
let xrayLabelEls = [];

function enterXray() {
  xrayActive = true;
  const canvasInner = document.getElementById('canvas-inner');
  const svg = document.getElementById('landscape-svg');
  canvasInner.classList.add('xray-mode');

  const svgRect = svg.getBoundingClientRect();
  const canvasRect = canvasInner.getBoundingClientRect();

  // Place a label at the visual centre of each layer's bounding box
  LAYERS.forEach((ld) => {
    const layerEl = svg.querySelector(`[data-layer="${ld.id}"]`);
    if (!layerEl || layerEl.getAttribute('data-hidden') === 'true') return;

    // Use getBoundingClientRect for screen coordinates
    const box = layerEl.getBoundingClientRect();
    const cx = box.left + box.width / 2 - canvasRect.left;
    const cy = box.top + box.height / 2 - canvasRect.top;

    const label = document.createElement('span');
    label.className = 'xray-label';
    label.textContent = `<${ld.tag}> ${ld.desc}`;
    label.style.left = cx + 'px';
    label.style.top = cy + 'px';

    canvasInner.appendChild(label);
    xrayLabelEls.push(label);
  });
}

function exitXray() {
  xrayActive = false;
  document.getElementById('canvas-inner').classList.remove('xray-mode');
  xrayLabelEls.forEach((el) => el.remove());
  xrayLabelEls = [];
}

// ─────────────────────────────────────────────────────────────────────────────
// Simplify slider — hide layers with depth > value
// ─────────────────────────────────────────────────────────────────────────────
function applySimplify(value) {
  const svg = document.getElementById('landscape-svg');
  if (!svg) return;

  LAYERS.forEach((ld) => {
    const el = svg.querySelector(`[data-layer="${ld.id}"]`);
    if (!el) return;

    if (ld.depth <= value) {
      el.removeAttribute('data-hidden');
      el.style.display = '';
    } else {
      el.setAttribute('data-hidden', 'true');
      el.style.display = 'none';
    }
  });

  // If xray is on, refresh labels since visibility changed
  if (xrayActive) {
    exitXray();
    enterXray();
  }

  // If the currently selected layer got hidden, clear selection
  if (currentLayerId) {
    const sel = svg.querySelector(`[data-layer="${currentLayerId}"]`);
    if (sel && sel.getAttribute('data-hidden') === 'true') {
      currentLayerId = null;
      clearSourcePanel();
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Boot
// ─────────────────────────────────────────────────────────────────────────────
function boot() {
  // Inject SVG into the canvas
  const canvasInner = document.getElementById('canvas-inner');
  canvasInner.insertAdjacentHTML('beforeend', SVG_SOURCE);

  const svg = document.getElementById('landscape-svg');

  // Delegate click events on the SVG to the top-level [data-layer] groups
  svg.addEventListener('click', (e) => {
    const layerEl = e.target.closest('[data-layer]');
    if (!layerEl) return;

    const layerId = layerEl.dataset.layer;
    const layerDef = LAYERS.find((l) => l.id === layerId);
    if (!layerDef) return;

    selectLayer(layerEl, layerDef);
  });

  // X-ray toggle
  const xrayBtn = document.getElementById('xray-btn');
  xrayBtn.addEventListener('click', () => {
    if (xrayActive) {
      exitXray();
      xrayBtn.classList.remove('active');
      xrayBtn.textContent = 'X-Ray Mode';
    } else {
      enterXray();
      xrayBtn.classList.add('active');
      xrayBtn.textContent = 'X-Ray On';
    }
  });

  // Simplify slider
  const slider = document.getElementById('simplify-slider');
  const sliderVal = document.getElementById('simplify-val');

  slider.addEventListener('input', () => {
    const v = parseInt(slider.value, 10);
    sliderVal.textContent = v;
    applySimplify(v);
  });

  // Reset button
  document.getElementById('reset-btn').addEventListener('click', () => {
    // Clear selection
    currentLayerId = null;
    clearSourcePanel();
    document.querySelectorAll('#landscape-svg [data-layer].selected').forEach((el) => {
      el.classList.remove('selected');
    });

    // Reset slider to max
    slider.value = LAYERS.length;
    sliderVal.textContent = LAYERS.length;
    applySimplify(LAYERS.length);

    // Turn off x-ray
    if (xrayActive) {
      exitXray();
      xrayBtn.classList.remove('active');
      xrayBtn.textContent = 'X-Ray Mode';
    }
  });

  // Keyboard shortcut: X toggles x-ray
  document.addEventListener('keydown', (e) => {
    if (e.key === 'x' || e.key === 'X') {
      xrayBtn.click();
    }
  });

  // Init shell communication
  initDemo();
}

// Wait for DOM, then boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
