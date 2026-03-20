import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(_skin, _variables) {},
  onCodeUpdate(_code) {},
});

// ─────────────────────────────────────────────────────────────
//  Sample SVGs
// ─────────────────────────────────────────────────────────────

const SAMPLES = {
  simple: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <!-- Sky -->
  <rect width="400" height="300" fill="#87ceeb"/>
  <!-- Sun -->
  <circle cx="320" cy="60" r="40" fill="#ffd700"/>
  <!-- Ground -->
  <rect y="220" width="400" height="80" fill="#228b22"/>
  <!-- House body -->
  <rect x="130" y="150" width="140" height="90" fill="#cd853f"/>
  <!-- Roof -->
  <polygon points="110,155 200,90 290,155" fill="#8b4513"/>
  <!-- Door -->
  <rect x="180" y="195" width="40" height="45" fill="#654321"/>
  <!-- Window left -->
  <rect x="145" y="165" width="30" height="25" fill="#87ceeb" stroke="#654321" stroke-width="2"/>
  <!-- Window right -->
  <rect x="225" y="165" width="30" height="25" fill="#87ceeb" stroke="#654321" stroke-width="2"/>
  <!-- Tree trunk -->
  <rect x="58" y="190" width="14" height="40" fill="#8b4513"/>
  <!-- Tree top -->
  <circle cx="65" cy="175" r="30" fill="#228b22"/>
  <!-- Cloud 1 -->
  <ellipse cx="100" cy="80" rx="40" ry="22" fill="white"/>
  <ellipse cx="130" cy="70" rx="30" ry="20" fill="white"/>
  <!-- Path: winding path to door -->
  <path d="M200 300 Q195 280 198 260 Q200 248 200 240" stroke="#a0522d" stroke-width="6" fill="none"/>
</svg>`,

  complex: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500">
  <defs>
    <linearGradient id="bg-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f0c29"/>
      <stop offset="100%" stop-color="#302b63"/>
    </linearGradient>
    <linearGradient id="orb-grad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ff6b6b"/>
      <stop offset="100%" stop-color="#feca57"/>
    </linearGradient>
  </defs>
  <rect width="500" height="500" fill="url(#bg-grad)"/>
  <!-- Complex star field paths -->
  <g id="stars">
    <path d="M50,30 L53,40 L63,40 L55,47 L58,57 L50,50 L42,57 L45,47 L37,40 L47,40 Z" fill="#fff" opacity="0.8"/>
    <path d="M150,80 L152,87 L159,87 L153,92 L156,99 L150,94 L144,99 L147,92 L141,87 L148,87 Z" fill="#fff" opacity="0.6"/>
    <path d="M300,50 L303,60 L313,60 L305,67 L308,77 L300,70 L292,77 L295,67 L287,60 L297,60 Z" fill="#ffd700" opacity="0.9"/>
    <path d="M420,120 L423,130 L433,130 L425,137 L428,147 L420,140 L412,147 L415,137 L407,130 L417,130 Z" fill="#fff" opacity="0.7"/>
    <path d="M80,200 L82,207 L89,207 L83,212 L86,219 L80,214 L74,219 L77,212 L71,207 L78,207 Z" fill="#87ceeb" opacity="0.5"/>
  </g>
  <!-- Intricate mandala-like group with many path points -->
  <g id="mandala" transform="translate(250,250)">
    <path d="M0,-120 C20,-120 40,-100 50,-80 C60,-60 55,-30 40,-15 C25,0 0,10 0,10 C0,10 -25,0 -40,-15 C-55,-30 -60,-60 -50,-80 C-40,-100 -20,-120 0,-120 Z" fill="none" stroke="#ff6b6b" stroke-width="1.5" opacity="0.7"/>
    <path d="M0,-100 C15,-100 30,-85 38,-68 C46,-51 42,-26 30,-13 C18,0 0,8 0,8 C0,8 -18,0 -30,-13 C-42,-26 -46,-51 -38,-68 C-30,-85 -15,-100 0,-100 Z" fill="none" stroke="#ff9f43" stroke-width="1.5" opacity="0.7"/>
    <path d="M0,-80 C12,-80 24,-68 30,-54 C36,-40 33,-20 22,-10 C11,0 0,6 0,6 C0,6 -11,0 -22,-10 C-33,-20 -36,-40 -30,-54 C-24,-68 -12,-80 0,-80 Z" fill="none" stroke="#feca57" stroke-width="1.5" opacity="0.7"/>
    <circle cx="0" cy="0" r="60" fill="url(#orb-grad)" opacity="0.4"/>
    <circle cx="0" cy="0" r="40" fill="url(#orb-grad)" opacity="0.6"/>
    <circle cx="0" cy="0" r="20" fill="#fff" opacity="0.9"/>
    <!-- Spokes -->
    <line x1="0" y1="-120" x2="0" y2="120" stroke="#ffffff22" stroke-width="1"/>
    <line x1="-120" y1="0" x2="120" y2="0" stroke="#ffffff22" stroke-width="1"/>
    <line x1="-85" y1="-85" x2="85" y2="85" stroke="#ffffff22" stroke-width="1"/>
    <line x1="85" y1="-85" x2="-85" y2="85" stroke="#ffffff22" stroke-width="1"/>
    <!-- Petal paths (high point count) -->
    <path d="M0,-60 C10,-50 20,-35 25,-20 C30,-5 28,10 20,20 C12,30 5,35 0,35 C-5,35 -12,30 -20,20 C-28,10 -30,-5 -25,-20 C-20,-35 -10,-50 0,-60 Z" fill="#ff6b6b33" stroke="#ff6b6b" stroke-width="0.8" transform="rotate(0)"/>
    <path d="M0,-60 C10,-50 20,-35 25,-20 C30,-5 28,10 20,20 C12,30 5,35 0,35 C-5,35 -12,30 -20,20 C-28,10 -30,-5 -25,-20 C-20,-35 -10,-50 0,-60 Z" fill="#feca5733" stroke="#feca57" stroke-width="0.8" transform="rotate(45)"/>
    <path d="M0,-60 C10,-50 20,-35 25,-20 C30,-5 28,10 20,20 C12,30 5,35 0,35 C-5,35 -12,30 -20,20 C-28,10 -30,-5 -25,-20 C-20,-35 -10,-50 0,-60 Z" fill="#54a0ff33" stroke="#54a0ff" stroke-width="0.8" transform="rotate(90)"/>
    <path d="M0,-60 C10,-50 20,-35 25,-20 C30,-5 28,10 20,20 C12,30 5,35 0,35 C-5,35 -12,30 -20,20 C-28,10 -30,-5 -25,-20 C-20,-35 -10,-50 0,-60 Z" fill="#5f27cd33" stroke="#5f27cd" stroke-width="0.8" transform="rotate(135)"/>
  </g>
  <!-- Background detail paths with many control points -->
  <path d="M0,500 Q50,460 100,480 Q150,500 200,470 Q250,440 300,460 Q350,480 400,450 Q450,420 500,440 L500,500 Z" fill="#1a1a4e" opacity="0.8"/>
  <path d="M0,490 Q60,465 120,478 Q180,490 240,462 Q300,434 360,455 Q420,476 480,448 L500,460 L500,500 L0,500 Z" fill="#24245a" opacity="0.6"/>
</svg>`,

  filtered: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  <defs>
    <!-- Expensive blur filter -->
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <!-- Drop shadow filter -->
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="4" dy="4" stdDeviation="6" flood-color="#000" flood-opacity="0.5"/>
    </filter>
    <!-- Noise/texture filter -->
    <filter id="noise">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feBlend in="SourceGraphic" mode="multiply"/>
    </filter>
    <!-- Composite filter: blur + color matrix + composite -->
    <filter id="dream" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="4" result="b"/>
      <feColorMatrix type="hueRotate" values="180" in="b" result="hue"/>
      <feComposite in="SourceGraphic" in2="hue" operator="over"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="400" height="400" fill="#1a0533"/>

  <!-- Heavy: circle with glow filter -->
  <circle cx="200" cy="200" r="80" fill="#9b59b6" filter="url(#glow)"/>

  <!-- Heavy: nested group with glow + shapes inside -->
  <g filter="url(#glow)" opacity="0.9">
    <circle cx="200" cy="200" r="55" fill="#e74c3c"/>
    <circle cx="200" cy="200" r="35" fill="#e67e22"/>
    <circle cx="200" cy="200" r="18" fill="#f1c40f"/>
  </g>

  <!-- Medium: drop shadow on path -->
  <path d="M60,300 Q100,260 140,300 Q180,340 220,300 Q260,260 300,300 Q340,340 380,300"
        stroke="#3498db" stroke-width="3" fill="none" filter="url(#shadow)"/>

  <!-- Low: plain shapes no filter -->
  <rect x="20" y="20" width="60" height="60" fill="#2ecc71" rx="8"/>
  <rect x="320" y="20" width="60" height="60" fill="#e74c3c" rx="8"/>
  <rect x="20" y="320" width="60" height="60" fill="#f39c12" rx="8"/>
  <rect x="320" y="320" width="60" height="60" fill="#9b59b6" rx="8"/>

  <!-- High: noise filter on entire overlay rect -->
  <rect width="400" height="400" fill="transparent" filter="url(#noise)" opacity="0.15"/>

  <!-- Medium: dream filter on text-like path -->
  <path d="M100,360 L300,360" stroke="#fff" stroke-width="2" filter="url(#dream)" opacity="0.6"/>

  <!-- Nested groups (accumulate complexity) -->
  <g id="nest1">
    <g id="nest2">
      <g id="nest3">
        <circle cx="200" cy="200" r="10" fill="white" opacity="0.5"/>
        <circle cx="200" cy="200" r="6" fill="white" opacity="0.8"/>
        <circle cx="200" cy="200" r="3" fill="white"/>
      </g>
    </g>
  </g>
</svg>`,
};

// ─────────────────────────────────────────────────────────────
//  DOM references
// ─────────────────────────────────────────────────────────────

const svgInput       = document.getElementById('svg-input');
const btnProfile     = document.getElementById('btn-profile');
const legendArea     = document.getElementById('legend-area');
const profilerMain   = document.getElementById('profiler-main');
const previewHost    = document.getElementById('preview-svg-host');
const statTotal      = document.getElementById('stat-total');
const statPoints     = document.getElementById('stat-points');
const statFilters    = document.getElementById('stat-filters');
const statWeight     = document.getElementById('stat-weight');
const elemList       = document.getElementById('elem-list');
const elemCountLabel = document.getElementById('elem-count-label');
const suggestionList = document.getElementById('suggestion-list');
const tooltip        = document.getElementById('heat-tooltip');
const ttTag          = document.getElementById('ht-tag');
const ttScore        = document.getElementById('ht-score');
const ttReason       = document.getElementById('ht-reason');

// ─────────────────────────────────────────────────────────────
//  Complexity scoring
// ─────────────────────────────────────────────────────────────

/**
 * Count the number of coordinate commands in a path `d` attribute.
 * Each M/L/C/S/Q/A letter counts as one point-group.
 */
function countPathPoints(d) {
  if (!d) return 0;
  const commands = d.match(/[MLHVCSQTAZmlhvcsqtaz]/g);
  return commands ? commands.length : 0;
}

/**
 * Check whether an element uses a filter (via filter attribute or CSS).
 */
function usesFilter(el) {
  const attr = el.getAttribute('filter');
  if (attr && attr.includes('url(')) return true;
  const style = el.getAttribute('style') || '';
  if (style.includes('filter:')) return true;
  return false;
}

/**
 * Count nesting depth of an element within the SVG.
 */
function nestingDepth(el, svgRoot) {
  let depth = 0;
  let cur = el.parentElement;
  while (cur && cur !== svgRoot) {
    if (cur.tagName.toLowerCase() === 'g') depth++;
    cur = cur.parentElement;
  }
  return depth;
}

/**
 * Estimate rendering complexity score for a single SVG element.
 * Returns { score, reasons[] }.
 */
function scoreElement(el, svgRoot) {
  const tag = el.tagName.toLowerCase();
  let score = 0;
  const reasons = [];

  // Base score by element type
  switch (tag) {
    case 'filter':
      score += 50;
      reasons.push('filter definition (+50)');
      break;
    case 'fegaussianblur':
    case 'feturbulence':
      score += 40;
      reasons.push(`${tag} primitive (+40)`);
      break;
    case 'fecomposite':
    case 'feblend':
    case 'fecolourmatrix':
    case 'fecolormatrix':
      score += 20;
      reasons.push(`${tag} primitive (+20)`);
      break;
    case 'path': {
      const d = el.getAttribute('d') || '';
      const pts = countPathPoints(d);
      const pathScore = Math.min(60, Math.ceil(pts * 1.2));
      score += pathScore;
      reasons.push(`${pts} path commands (+${pathScore})`);
      break;
    }
    case 'text':
    case 'textpath':
      score += 15;
      reasons.push('text element (+15)');
      break;
    case 'use':
      score += 10;
      reasons.push('use reference (+10)');
      break;
    case 'image':
      score += 20;
      reasons.push('raster image (+20)');
      break;
    case 'circle':
    case 'ellipse':
      score += 5;
      reasons.push('curved shape (+5)');
      break;
    case 'polygon':
    case 'polyline': {
      const pts = el.getAttribute('points') || '';
      const pointCount = pts.trim().split(/\s+|,/).filter(Boolean).length / 2;
      const polyScore = Math.min(20, Math.ceil(pointCount));
      score += polyScore;
      reasons.push(`${Math.round(pointCount)} polygon points (+${polyScore})`);
      break;
    }
    case 'rect':
    case 'line':
      score += 2;
      reasons.push('basic shape (+2)');
      break;
    case 'g':
      score += 3;
      reasons.push('group (+3)');
      break;
    case 'defs':
    case 'symbol':
      score += 1;
      break;
    default:
      score += 1;
  }

  // Filter usage bonus (very expensive)
  if (usesFilter(el)) {
    score += 60;
    reasons.push('uses filter (+60)');
  }

  // Nesting depth accumulation
  const depth = nestingDepth(el, svgRoot);
  if (depth > 0) {
    const nestBonus = depth * 2;
    score += nestBonus;
    if (nestBonus > 2) reasons.push(`nesting depth ${depth} (+${nestBonus})`);
  }

  // Opacity creates a compositing layer
  const opacity = parseFloat(el.getAttribute('opacity') || '1');
  if (opacity > 0 && opacity < 1) {
    score += 5;
    reasons.push('partial opacity layer (+5)');
  }

  // clip-path and mask are expensive
  if (el.getAttribute('clip-path')) {
    score += 15;
    reasons.push('clip-path (+15)');
  }
  if (el.getAttribute('mask')) {
    score += 15;
    reasons.push('mask (+15)');
  }

  return { score, reasons };
}

// ─────────────────────────────────────────────────────────────
//  Heat map color
// ─────────────────────────────────────────────────────────────

const HEAT_THRESHOLDS = [
  { min: 0,  max: 10,  color: '#4ade80', cls: 'low',  label: 'Low' },
  { min: 10, max: 30,  color: '#facc15', cls: 'med',  label: 'Medium' },
  { min: 30, max: 60,  color: '#f87171', cls: 'high', label: 'High' },
  { min: 60, max: Infinity, color: '#c084fc', cls: 'high', label: 'Very high' },
];

function heatColor(score) {
  for (const t of HEAT_THRESHOLDS) {
    if (score >= t.min && score < t.max) return t.color;
  }
  return '#c084fc';
}

function heatClass(score) {
  if (score < 10) return 'score-low';
  if (score < 30) return 'score-med';
  return 'score-high';
}

// ─────────────────────────────────────────────────────────────
//  SVG profiler
// ─────────────────────────────────────────────────────────────

// Map from element index → SVG element in the live DOM
let liveElements = [];
let activeItem = null;

function profile(svgString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const parseErr = doc.querySelector('parsererror');
  if (parseErr) return null;

  return doc.documentElement;
}

function getAllScoredElements(svgRoot) {
  // Walk all elements (excluding defs children for inner filter primitives — we include those)
  const all = Array.from(svgRoot.querySelectorAll('*'));
  // Also score the root svg itself
  const elements = [svgRoot, ...all];

  return elements.map((el, idx) => {
    const { score, reasons } = scoreElement(el, svgRoot);
    return {
      idx,
      el,
      tag: el.tagName.toLowerCase(),
      score,
      reasons,
      id: el.getAttribute('id') || '',
      label: buildLabel(el),
    };
  });
}

function buildLabel(el) {
  const tag = el.tagName.toLowerCase();
  const id = el.getAttribute('id');
  const cls = el.getAttribute('class');
  if (id) return `#${id}`;
  if (cls) return `.${cls.split(' ')[0]}`;
  // For paths show first few d chars
  if (tag === 'path') {
    const d = (el.getAttribute('d') || '').slice(0, 18);
    return `d="${d}…"`;
  }
  return '';
}

// ─────────────────────────────────────────────────────────────
//  Render heat overlay
// ─────────────────────────────────────────────────────────────

/**
 * Inject outline overlays onto each element in the live SVG DOM.
 * We use an overlay <g> with colored <rect> bounding boxes drawn via JS getBBox.
 */
function applyHeatOverlays(svgEl, scoredElements, maxScore) {
  // Remove any existing overlay group
  const oldOverlay = svgEl.querySelector('#heat-overlay');
  if (oldOverlay) oldOverlay.remove();

  const NS = 'http://www.w3.org/2000/svg';
  const overlayG = document.createElementNS(NS, 'g');
  overlayG.setAttribute('id', 'heat-overlay');
  overlayG.setAttribute('pointer-events', 'none');
  svgEl.appendChild(overlayG);

  scoredElements.forEach(({ el, score, idx }) => {
    // Skip svg root, defs, filter primitives for overlay (they have no bbox)
    const tag = el.tagName.toLowerCase();
    if (['svg', 'defs', 'lineargradient', 'radialgradient', 'stop',
         'filter', 'fegaussianblur', 'feturbulence', 'fecomposite',
         'feblend', 'fecolormatrix', 'femerge', 'femergenode',
         'fedropshadow', 'symbol'].includes(tag)) return;

    if (score === 0) return;

    let bbox;
    try {
      if (typeof el.getBBox === 'function') {
        bbox = el.getBBox();
      }
    } catch (_) {
      return;
    }

    if (!bbox || bbox.width === 0 || bbox.height === 0) return;

    const color = heatColor(score);
    const opacity = Math.min(0.75, 0.15 + (score / maxScore) * 0.6);

    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('x', bbox.x - 2);
    rect.setAttribute('y', bbox.y - 2);
    rect.setAttribute('width', bbox.width + 4);
    rect.setAttribute('height', bbox.height + 4);
    rect.setAttribute('fill', 'none');
    rect.setAttribute('stroke', color);
    rect.setAttribute('stroke-width', '1.5');
    rect.setAttribute('stroke-opacity', String(opacity));
    rect.setAttribute('rx', '2');
    rect.dataset.elemIdx = idx;

    overlayG.appendChild(rect);
  });
}

// ─────────────────────────────────────────────────────────────
//  Suggestions
// ─────────────────────────────────────────────────────────────

function buildSuggestions(scoredElements, svgRoot) {
  const suggestions = [];

  const filterUsers = scoredElements.filter(e => usesFilter(e.el));
  if (filterUsers.length > 0) {
    suggestions.push({
      icon: '!',
      text: `${filterUsers.length} element(s) use SVG filters. Filters force a full rasterization pass — consider CSS box-shadow or drop-shadow() for simple shadows instead.`,
    });
  }

  const heavyPaths = scoredElements.filter(e => e.tag === 'path' && countPathPoints(e.el.getAttribute('d') || '') > 20);
  if (heavyPaths.length > 0) {
    suggestions.push({
      icon: '!',
      text: `${heavyPaths.length} path(s) have more than 20 commands. Consider simplifying curves or splitting into reusable <symbol> elements.`,
    });
  }

  const deepNesting = scoredElements.filter(e => nestingDepth(e.el, svgRoot) > 4);
  if (deepNesting.length > 0) {
    suggestions.push({
      icon: '!',
      text: `${deepNesting.length} element(s) are nested more than 4 levels deep. Flatten unnecessary <g> wrappers to reduce compositing overhead.`,
    });
  }

  const imageEls = scoredElements.filter(e => e.tag === 'image');
  if (imageEls.length > 0) {
    suggestions.push({
      icon: '!',
      text: `${imageEls.length} raster <image> element(s) found. Embedded bitmaps defeat SVG's scalability — use only where vector is impractical.`,
    });
  }

  const useEls = scoredElements.filter(e => e.tag === 'use');
  if (useEls.length === 0 && scoredElements.length > 20) {
    suggestions.push({
      icon: 'i',
      text: 'No <use> elements detected. If shapes repeat, define them in <defs> as <symbol> and reference with <use> to reduce file size and DOM nodes.',
    });
  }

  const partialOpacity = scoredElements.filter(e => {
    const op = parseFloat(e.el.getAttribute('opacity') || '1');
    return op > 0 && op < 1;
  });
  if (partialOpacity.length > 3) {
    suggestions.push({
      icon: 'i',
      text: `${partialOpacity.length} elements use partial opacity. Each creates a compositing layer. Where possible, bake opacity into fill/stroke colors using rgba() or stop-opacity.`,
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      icon: 'ok',
      text: 'No major issues detected. This SVG looks well-structured.',
    });
  }

  return suggestions;
}

// ─────────────────────────────────────────────────────────────
//  Render sidebar list
// ─────────────────────────────────────────────────────────────

function renderElemList(scoredElements, maxScore) {
  // Sort descending by score, take top 40
  const sorted = [...scoredElements].sort((a, b) => b.score - a.score).slice(0, 40);

  elemCountLabel.textContent = `${Math.min(scoredElements.length, 40)} of ${scoredElements.length}`;

  elemList.innerHTML = sorted.map((item, listIdx) => {
    const barPct = maxScore > 0 ? Math.round((item.score / maxScore) * 100) : 0;
    const cls    = heatClass(item.score);
    const desc   = item.label ? escapeHtml(item.label) : '';
    return `
      <li class="elem-item" data-list-idx="${listIdx}" data-elem-idx="${item.idx}">
        <span class="elem-tag">&lt;${escapeHtml(item.tag)}&gt;</span>
        <span class="elem-desc">${desc}</span>
        <div class="elem-score-bar-wrap">
          <div class="elem-score-bg">
            <div class="elem-score-fill ${cls}" style="width:${barPct}%"></div>
          </div>
          <div class="elem-score-num">${item.score}</div>
        </div>
      </li>
    `;
  }).join('');

  return sorted;
}

// ─────────────────────────────────────────────────────────────
//  Highlight element in preview
// ─────────────────────────────────────────────────────────────

function highlightElement(elemIdx) {
  if (!liveElements[elemIdx]) return;

  // Remove previous highlight
  previewHost.querySelectorAll('.heat-highlight').forEach(el => {
    el.setAttribute('stroke', el.dataset.origStroke || 'none');
    el.setAttribute('stroke-width', el.dataset.origStrokeWidth || '1');
    el.removeAttribute('data-orig-stroke');
    el.removeAttribute('data-orig-stroke-width');
    el.classList.remove('heat-highlight');
  });

  const target = liveElements[elemIdx];
  const tag = target.tagName.toLowerCase();

  // Only highlightable visual elements
  if (['g', 'defs', 'svg', 'filter'].includes(tag)) return;

  target.dataset.origStroke = target.getAttribute('stroke') || 'none';
  target.dataset.origStrokeWidth = target.getAttribute('stroke-width') || '1';
  target.setAttribute('stroke', '#00d4ff');
  target.setAttribute('stroke-width', '3');
  target.classList.add('heat-highlight');
}

// ─────────────────────────────────────────────────────────────
//  Main profile run
// ─────────────────────────────────────────────────────────────

function runProfile() {
  const input = svgInput.value.trim();
  if (!input) return;

  const svgRoot = profile(input);
  if (!svgRoot) {
    previewHost.innerHTML = '<span class="preview-placeholder" style="color:#f87171">Invalid SVG — cannot parse</span>';
    return;
  }

  // Clone for live DOM display
  const liveSvg = document.importNode(svgRoot, true);
  liveSvg.removeAttribute('width');
  liveSvg.removeAttribute('height');
  liveSvg.style.maxWidth = '100%';
  liveSvg.style.maxHeight = '480px';

  // Get scored elements from parsed (detached) DOM first
  const scoredFromParsed = getAllScoredElements(svgRoot);
  const maxScore = Math.max(...scoredFromParsed.map(e => e.score), 1);

  // Show the profiler UI
  legendArea.style.display = '';
  profilerMain.style.display = '';

  // Put live SVG into DOM
  previewHost.innerHTML = '';
  previewHost.appendChild(liveSvg);

  // Now build liveElements array from the live SVG (same order as parsed)
  const liveAll = Array.from(liveSvg.querySelectorAll('*'));
  liveElements = [liveSvg, ...liveAll];

  // Mirror scores onto live elements (by index correspondence)
  const scoredElements = scoredFromParsed.map((item, idx) => ({
    ...item,
    el: liveElements[idx] || item.el,
  }));

  // Apply heat overlays (after SVG is in DOM so getBBox works)
  requestAnimationFrame(() => {
    applyHeatOverlays(liveSvg, scoredElements, maxScore);
  });

  // Stats
  const totalElements = scoredElements.length;
  const totalPoints   = scoredElements
    .filter(e => e.tag === 'path')
    .reduce((sum, e) => sum + countPathPoints(e.el.getAttribute('d') || ''), 0);
  const filterCount = scoredElements.filter(e =>
    e.tag === 'filter' || usesFilter(e.el)
  ).length;
  const totalWeight = scoredElements.reduce((s, e) => s + e.score, 0);

  statTotal.textContent  = totalElements;
  statPoints.textContent = totalPoints;
  statFilters.textContent = filterCount;
  statFilters.className = filterCount > 0 ? 's-val high' : 's-val low';
  statWeight.textContent = totalWeight;
  statWeight.className = totalWeight > 200 ? 's-val high' : totalWeight > 80 ? 's-val med' : 's-val low';

  // Element list
  const sortedItems = renderElemList(scoredElements, maxScore);

  // Suggestions
  const suggestions = buildSuggestions(scoredElements, liveSvg);
  renderSuggestions(suggestions);

  // List click → highlight
  elemList.querySelectorAll('.elem-item').forEach((li) => {
    li.addEventListener('click', () => {
      const elemIdx = parseInt(li.dataset.elemIdx, 10);

      // Update active state
      elemList.querySelectorAll('.elem-item').forEach(el => el.classList.remove('active'));
      li.classList.add('active');

      highlightElement(elemIdx);
      activeItem = elemIdx;
    });
  });

  // Hover tooltip on list items
  elemList.querySelectorAll('.elem-item').forEach((li, listIdx) => {
    const item = sortedItems[listIdx];
    li.addEventListener('mouseenter', (e) => {
      showTooltip(e, item);
    });
    li.addEventListener('mousemove', (e) => {
      positionTooltip(e);
    });
    li.addEventListener('mouseleave', () => {
      hideTooltip();
    });
  });
}

// ─────────────────────────────────────────────────────────────
//  Tooltip
// ─────────────────────────────────────────────────────────────

function showTooltip(e, item) {
  ttTag.textContent    = `<${item.tag}>${item.label ? ' ' + item.label : ''}`;
  ttScore.textContent  = item.score;
  ttReason.textContent = item.reasons.slice(0, 3).join(', ') || 'base element';
  tooltip.style.display = 'block';
  positionTooltip(e);
}

function positionTooltip(e) {
  const x = e.clientX + 14;
  const y = e.clientY - 10;
  tooltip.style.left = `${x}px`;
  tooltip.style.top  = `${y}px`;
}

function hideTooltip() {
  tooltip.style.display = 'none';
}

// ─────────────────────────────────────────────────────────────
//  Suggestions render
// ─────────────────────────────────────────────────────────────

function renderSuggestions(suggestions) {
  if (!suggestions.length) {
    suggestionList.innerHTML = '<li class="no-suggestions">No suggestions.</li>';
    return;
  }
  suggestionList.innerHTML = suggestions.map(s => {
    const iconColor = s.icon === 'ok' ? '#4ade80' : s.icon === '!' ? '#f87171' : '#facc15';
    const iconChar  = s.icon === 'ok' ? '✓' : s.icon === '!' ? '!' : 'i';
    return `
      <li class="suggestion-item">
        <span class="sug-icon" style="color:${iconColor}">${iconChar}</span>
        <span>${escapeHtml(s.text)}</span>
      </li>
    `;
  }).join('');
}

// ─────────────────────────────────────────────────────────────
//  Utilities
// ─────────────────────────────────────────────────────────────

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ─────────────────────────────────────────────────────────────
//  Event bindings
// ─────────────────────────────────────────────────────────────

btnProfile.addEventListener('click', runProfile);

document.querySelectorAll('[data-sample]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sample;
    if (SAMPLES[key]) {
      svgInput.value = SAMPLES[key];
    }
  });
});

// Load first sample automatically and profile it
svgInput.value = SAMPLES.filtered;
// Defer so the DOM is fully ready
requestAnimationFrame(() => runProfile());
