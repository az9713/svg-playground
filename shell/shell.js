/**
 * Shell — the main orchestrator. Handles routing, demo loading,
 * layout, and communication between demos and code panel.
 */

import { initSkins, applySkin, getSkins } from './skin-system.js';
import { initCodePanel, setSource, getSource, togglePanel } from './code-panel.js';
import { initInspector, toggleInspector, isInspectorActive, onDemoLoad } from './inspector.js';
import { initInspectorPanel, showElementInfo } from './inspector-panel.js';

let currentDemoId = null;
let demoIframe = null;

/** Initialize the shell */
export function initShell() {
  demoIframe = document.getElementById('demo-frame');
  const codeContainer = document.getElementById('code-panel-editor');
  const codeToggle = document.getElementById('code-toggle');
  const skinSelect = document.getElementById('skin-select');
  const backBtn = document.getElementById('back-btn');
  const codePanel = document.getElementById('code-panel');

  // Code panel
  initCodePanel(codeContainer, (code) => {
    // Live edit: send updated code to demo
    if (demoIframe?.contentWindow) {
      demoIframe.contentWindow.postMessage({
        protocol: 'svg-playground',
        version: 1,
        type: 'code-update',
        code
      }, '*');
    }
  });

  // Code toggle
  codeToggle?.addEventListener('click', () => {
    const open = togglePanel(codePanel);
    codeToggle.textContent = open ? '< />' : '</>';
    codeToggle.setAttribute('aria-expanded', open);
  });

  // Skin selector
  if (skinSelect) {
    const skins = getSkins();
    skinSelect.innerHTML = skins.map(s =>
      `<option value="${s.id}" ${s.active ? 'selected' : ''}>${s.name}</option>`
    ).join('');
    skinSelect.addEventListener('change', () => applySkin(skinSelect.value));
  }

  // Inspector
  const inspectorToggle = document.getElementById('inspector-toggle');
  const inspectorPanel = document.getElementById('inspector-panel');
  const inspectorPanelContent = document.getElementById('inspector-panel-content');

  initInspector(demoIframe, {
    onSelect: (data) => showElementInfo(data),
    onHover: () => {},
  });
  initInspectorPanel(inspectorPanelContent);

  inspectorToggle?.addEventListener('click', () => {
    const on = toggleInspector();
    inspectorToggle.classList.toggle('active', on);
    inspectorToggle.setAttribute('aria-pressed', on);
    inspectorPanel?.classList.toggle('open', on);
    if (on) showElementInfo(null); // show empty state
  });

  // Back button
  backBtn?.addEventListener('click', () => {
    window.location.hash = '';
    showHub();
  });

  // Listen for demo messages
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (data?.protocol !== 'svg-playground') return;

    switch (data.type) {
      case 'demo-ready':
        if (data.source) setSource(data.source);
        break;
      case 'source-response':
        if (data.source) setSource(data.source);
        break;
    }
  });

  // Initialize skins
  initSkins(demoIframe);

  // Route
  handleRoute();
  window.addEventListener('hashchange', handleRoute);
}

/** Handle hash routing */
function handleRoute() {
  const hash = window.location.hash.slice(1);
  if (hash && hash !== '/') {
    loadDemo(hash);
  } else {
    showHub();
  }
}

/** Show the hub/gallery view */
function showHub() {
  currentDemoId = null;
  document.getElementById('hub-view').classList.remove('hidden');
  document.getElementById('demo-view').classList.add('hidden');
  document.getElementById('code-panel')?.classList.remove('open');
  document.getElementById('back-btn').style.display = 'none';
  if (demoIframe) demoIframe.src = 'about:blank';
}

/** Load a demo into the iframe */
function loadDemo(demoId) {
  currentDemoId = demoId;
  document.getElementById('hub-view').classList.add('hidden');
  document.getElementById('demo-view').classList.remove('hidden');
  document.getElementById('back-btn').style.display = 'inline-flex';

  const demoPath = `demos/${demoId}/index.html`;
  demoIframe.src = demoPath;

  // Request source after load + re-inject inspector
  demoIframe.onload = () => {
    setTimeout(() => {
      demoIframe.contentWindow?.postMessage({
        protocol: 'svg-playground',
        version: 1,
        type: 'request-source'
      }, '*');
      onDemoLoad();
    }, 300);
  };
}

/** Build the hub gallery from catalog */
export async function buildHub() {
  const container = document.getElementById('demo-grid');
  if (!container) return;

  let demos = [];
  try {
    const resp = await fetch('/demos-catalog.json');
    demos = await resp.json();
  } catch {
    // Fallback: hardcoded MVP demos
    demos = getHardcodedDemos();
  }

  container.innerHTML = demos.map(demo => `
    <a href="#${demo.id}" class="demo-card" data-category="${demo.category}" data-difficulty="${demo.difficulty}">
      <div class="card-preview">
        <svg viewBox="0 0 300 200" class="card-thumb">
          ${getCardThumbnail(demo.id)}
        </svg>
      </div>
      <div class="card-info">
        <h3>${demo.title}</h3>
        <p>${demo.description}</p>
        <div class="card-meta">
          <span class="difficulty">${'●'.repeat(demo.difficulty)}${'○'.repeat(3 - demo.difficulty)}</span>
          <span class="category">${formatCategory(demo.category)}</span>
        </div>
      </div>
    </a>
  `).join('');

  // Search/filter
  const search = document.getElementById('demo-search');
  const categoryFilter = document.getElementById('category-filter');

  search?.addEventListener('input', () => filterDemos(search.value, categoryFilter?.value));
  categoryFilter?.addEventListener('change', () => filterDemos(search?.value, categoryFilter.value));
}

function filterDemos(query = '', category = 'all') {
  const cards = document.querySelectorAll('.demo-card');
  const q = query.toLowerCase();

  cards.forEach(card => {
    const matchesQuery = !q || card.textContent.toLowerCase().includes(q);
    const matchesCat = category === 'all' || card.dataset.category === category;
    card.classList.toggle('hidden', !(matchesQuery && matchesCat));
  });
}

function formatCategory(cat) {
  return cat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function getHardcodedDemos() {
  return [
    { id: '01-infinite-scaling', title: 'Infinite Scaling', category: 'core', difficulty: 1, description: 'Zoom SVG vs PNG side-by-side — zero pixelation' },
    { id: '06-shape-primitives', title: 'Shape Primitives Lab', category: 'shapes-paths', difficulty: 1, description: 'Tweak rect/circle/ellipse/polygon parameters with sliders' },
    { id: '14-viewbox-explorer', title: 'ViewBox Explorer', category: 'transforms', difficulty: 2, description: 'Interactive viewBox + preserveAspectRatio visualizer' },
    { id: '22-smil-animation', title: 'SMIL Animator', category: 'animation', difficulty: 2, description: 'Declarative animation — no JS required' },
    { id: '34-generative-art', title: 'Generative Art Engine', category: 'data-driven', difficulty: 2, description: 'Algorithmic art with parameter sliders' },
  ];
}

function getCardThumbnail(demoId) {
  const A = 'var(--accent, #00d4ff)';
  const thumbs = {
    '01-infinite-scaling': `<rect x="20" y="30" width="120" height="140" rx="4" fill="none" stroke="${A}" stroke-width="2" opacity="0.5"/><text x="80" y="100" text-anchor="middle" fill="${A}" font-size="40" font-weight="bold">SVG</text><rect x="160" y="30" width="120" height="140" rx="4" fill="none" stroke="#ff6b6b" stroke-width="2" opacity="0.5"/><text x="220" y="100" text-anchor="middle" fill="#ff6b6b" font-size="40" font-weight="bold" opacity="0.4">PNG</text><text x="220" y="130" text-anchor="middle" fill="#ff6b6b" font-size="10">pixelated</text>`,
    '02-file-size': `<rect x="40" y="40" width="90" height="120" rx="6" fill="none" stroke="${A}" stroke-width="2"/><text x="85" y="95" text-anchor="middle" fill="${A}" font-size="11">2 KB</text><rect x="170" y="40" width="90" height="120" rx="6" fill="none" stroke="#ff6b6b" stroke-width="2"/><text x="215" y="95" text-anchor="middle" fill="#ff6b6b" font-size="11">48 KB</text><text x="150" y="185" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">same image, different size</text>`,
    '03-view-source': `<rect x="30" y="30" width="240" height="140" rx="6" fill="none" stroke="${A}" stroke-width="1.5" opacity="0.4"/><text x="50" y="60" fill="#ff79c6" font-size="11" font-family="monospace">&lt;svg&gt;</text><text x="70" y="80" fill="${A}" font-size="10" font-family="monospace">&lt;circle r="40"/&gt;</text><text x="70" y="100" fill="#6bcb77" font-size="10" font-family="monospace">&lt;path d="M10.."/&gt;</text><text x="50" y="120" fill="#ff79c6" font-size="11" font-family="monospace">&lt;/svg&gt;</text><circle cx="230" cy="100" r="20" fill="none" stroke="${A}" stroke-width="2" stroke-dasharray="4,2"/>`,
    '04-resolution-independence': `<rect x="30" y="70" width="30" height="30" rx="3" fill="none" stroke="${A}" stroke-width="1.5"/><rect x="75" y="55" width="50" height="50" rx="4" fill="none" stroke="${A}" stroke-width="1.5"/><rect x="140" y="35" width="80" height="80" rx="5" fill="none" stroke="${A}" stroke-width="1.5"/><text x="42" y="140" text-anchor="middle" fill="var(--text-muted,#888)" font-size="8">32px</text><text x="100" y="140" text-anchor="middle" fill="var(--text-muted,#888)" font-size="8">64px</text><text x="180" y="140" text-anchor="middle" fill="var(--text-muted,#888)" font-size="8">128px</text><text x="150" y="180" text-anchor="middle" fill="${A}" font-size="10">All crisp!</text>`,
    '05-path-commands': `<path d="M40,150 L100,50 Q150,20 200,80 C220,120 250,60 270,100" fill="none" stroke="${A}" stroke-width="2.5" stroke-linecap="round"/><circle cx="40" cy="150" r="5" fill="#ff6b6b"/><circle cx="100" cy="50" r="5" fill="#ff6b6b"/><circle cx="200" cy="80" r="5" fill="#ff6b6b"/><circle cx="270" cy="100" r="5" fill="#ff6b6b"/><circle cx="150" cy="20" r="3" fill="#ffd93d" opacity="0.6"/><line x1="100" y1="50" x2="150" y2="20" stroke="#ffd93d" stroke-width="1" stroke-dasharray="3,2" opacity="0.5"/>`,
    '06-shape-primitives': `<rect x="30" y="50" width="60" height="60" rx="8" fill="none" stroke="#ff6b6b" stroke-width="2"/><circle cx="150" cy="80" r="35" fill="none" stroke="#ffd93d" stroke-width="2"/><ellipse cx="245" cy="80" rx="40" ry="25" fill="none" stroke="#6bcb77" stroke-width="2"/><polygon points="150,140 130,180 170,180" fill="none" stroke="${A}" stroke-width="2"/>`,
    '07-gradient-studio': `<defs><linearGradient id="t7g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b6b"/><stop offset="50%" stop-color="#ffd93d"/><stop offset="100%" stop-color="${A}"/></linearGradient></defs><rect x="60" y="30" width="180" height="140" rx="12" fill="url(#t7g)"/><circle cx="100" cy="80" r="6" fill="white" opacity="0.8"/><circle cx="200" cy="140" r="6" fill="white" opacity="0.8"/><line x1="100" y1="80" x2="200" y2="140" stroke="white" stroke-width="1" stroke-dasharray="4,3" opacity="0.5"/>`,
    '08-pattern-creator': `<defs><pattern id="t8p" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="3" fill="${A}" opacity="0.5"/></pattern></defs><rect x="40" y="30" width="220" height="140" rx="8" fill="url(#t8p)" stroke="${A}" stroke-width="1" opacity="0.8"/>`,
    '09-stroke-explorer': `<line x1="40" y1="60" x2="260" y2="60" stroke="${A}" stroke-width="8" stroke-linecap="round"/><line x1="40" y1="100" x2="260" y2="100" stroke="#ff6b6b" stroke-width="8" stroke-dasharray="20,10"/><path d="M40,140 L100,160 L160,140 L220,160 L260,140" fill="none" stroke="#ffd93d" stroke-width="6" stroke-linejoin="round"/>`,
    '10-css-restyler': `<rect x="40" y="100" width="220" height="70" rx="0" fill="#5a9e4a"/><rect x="60" y="50" width="40" height="70" fill="#c8bfb0"/><rect x="120" y="30" width="50" height="90" fill="#b0a090"/><rect x="200" y="60" width="35" height="60" fill="#a08878"/><circle cx="240" cy="40" r="20" fill="#ffd93d"/><rect x="70" y="70" width="10" height="12" fill="#ffe088"/><rect x="135" y="55" width="10" height="12" fill="#ffe088"/>`,
    '11-text-on-path': `<path id="t11p" d="M30,140 Q150,20 270,140" fill="none" stroke="${A}" stroke-width="1" stroke-dasharray="4,3" opacity="0.4"/><text font-size="16" fill="${A}" font-weight="bold"><textPath href="#t11p">Text flows along paths</textPath></text>`,
    '12-living-text': `<text x="150" y="80" text-anchor="middle" fill="${A}" font-size="28" font-weight="bold">Select me!</text><text x="150" y="115" text-anchor="middle" fill="var(--text-muted,#888)" font-size="12">SVG text is real text</text><rect x="60" y="130" width="180" height="40" rx="4" fill="none" stroke="#ff6b6b" stroke-width="1.5" opacity="0.4"/><text x="150" y="155" text-anchor="middle" fill="#ff6b6b" font-size="11" opacity="0.5">raster: not selectable</text>`,
    '13-text-animation': `<text x="150" y="90" text-anchor="middle" fill="none" stroke="${A}" stroke-width="1.5" font-size="36" font-weight="bold" stroke-dasharray="200" stroke-dashoffset="200"><animate attributeName="stroke-dashoffset" from="200" to="0" dur="3s" repeatCount="indefinite"/> SVG</text><text x="150" y="140" text-anchor="middle" fill="#ffd93d" font-size="12" opacity="0.6">stroke drawing effect</text>`,
    '14-viewbox-explorer': `<rect x="30" y="30" width="240" height="140" fill="none" stroke="${A}" stroke-width="2" stroke-dasharray="6,3"/><rect x="60" y="50" width="100" height="80" fill="${A}" opacity="0.15" stroke="${A}" stroke-width="1.5"/><text x="110" y="95" text-anchor="middle" fill="${A}" font-size="11">viewBox</text>`,
    '15-transform-playground': `<g transform="translate(150,100)"><rect x="-30" y="-40" width="60" height="80" rx="4" fill="none" stroke="var(--text-muted,#888)" stroke-width="1" stroke-dasharray="4,2"/><rect x="-30" y="-40" width="60" height="80" rx="4" fill="${A}" opacity="0.3" transform="rotate(25) scale(1.2)"/></g><text x="150" y="170" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">rotate + scale</text>`,
    '16-nested-worlds': `<rect x="30" y="30" width="240" height="140" rx="6" fill="none" stroke="${A}" stroke-width="1.5"/><rect x="45" y="45" width="95" height="55" rx="3" fill="none" stroke="#ff6b6b" stroke-width="1"/><rect x="160" y="45" width="95" height="55" rx="3" fill="none" stroke="#6bcb77" stroke-width="1"/><rect x="45" y="110" width="210" height="45" rx="3" fill="none" stroke="#ffd93d" stroke-width="1"/><text x="92" y="75" text-anchor="middle" fill="#ff6b6b" font-size="8">SVG 1</text><text x="207" y="75" text-anchor="middle" fill="#6bcb77" font-size="8">SVG 2</text>`,
    '17-filter-pipeline': `<rect x="50" y="30" width="60" height="30" rx="4" fill="${A}" opacity="0.7"/><text x="80" y="50" text-anchor="middle" fill="white" font-size="8">Blur</text><line x1="80" y1="60" x2="80" y2="75" stroke="var(--text-muted,#888)" stroke-width="1.5"/><rect x="50" y="75" width="60" height="30" rx="4" fill="#ff6b6b" opacity="0.7"/><text x="80" y="95" text-anchor="middle" fill="white" font-size="8">Shadow</text><line x1="80" y1="105" x2="80" y2="120" stroke="var(--text-muted,#888)" stroke-width="1.5"/><rect x="50" y="120" width="60" height="30" rx="4" fill="#6bcb77" opacity="0.7"/><text x="80" y="140" text-anchor="middle" fill="white" font-size="8">Color</text><rect x="160" y="50" width="100" height="100" rx="12" fill="${A}" opacity="0.2" filter="blur(3px)"/>`,
    '18-turbulence-lab': `<defs><filter id="t18f"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4"/></filter></defs><rect x="50" y="30" width="200" height="140" rx="8" filter="url(#t18f)" opacity="0.8"/>`,
    '19-lighting-studio': `<defs><filter id="t19f"><feTurbulence baseFrequency="0.05" numOctaves="3" seed="2"/><feDiffuseLighting surfaceScale="8" diffuseConstant="1.2"><fePointLight x="200" y="60" z="120"/></feDiffuseLighting></filter></defs><rect x="50" y="30" width="200" height="140" rx="8" filter="url(#t19f)"/><circle cx="200" cy="60" r="8" fill="#ffd93d" opacity="0.9"/>`,
    '20-blend-modes': `<circle cx="120" cy="80" r="45" fill="#ff6b6b" opacity="0.8"/><circle cx="160" cy="80" r="45" fill="#6bcb77" opacity="0.8" style="mix-blend-mode:screen"/><circle cx="140" cy="120" r="45" fill="#4488ff" opacity="0.8" style="mix-blend-mode:screen"/>`,
    '21-displacement-warper': `<text x="150" y="110" text-anchor="middle" fill="${A}" font-size="42" font-weight="bold" opacity="0.7">SVG</text><text x="153" y="113" text-anchor="middle" fill="#ff6b6b" font-size="42" font-weight="bold" opacity="0.3">SVG</text><text x="150" y="150" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">displacement warp</text>`,
    '22-smil-animation': `<circle cx="80" cy="100" r="20" fill="#ff6b6b" opacity="0.8"><animate attributeName="cx" values="80;220;80" dur="3s" repeatCount="indefinite"/></circle><rect x="120" y="60" width="60" height="60" rx="4" fill="#6bcb77" opacity="0.6"><animateTransform attributeName="transform" type="rotate" values="0 150 90;360 150 90" dur="4s" repeatCount="indefinite"/></rect>`,
    '23-css-motion': `<circle cx="150" cy="100" r="25" fill="${A}" opacity="0.3"><animate attributeName="r" values="25;35;25" dur="2s" repeatCount="indefinite"/></circle><rect x="90" y="60" width="30" height="30" rx="4" fill="#ff6b6b" opacity="0.7"><animateTransform attributeName="transform" type="rotate" values="0 105 75;360 105 75" dur="3s" repeatCount="indefinite"/></rect><text x="150" y="160" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">CSS @keyframes</text>`,
    '24-motion-path': `<path d="M40,100 C80,30 220,30 260,100 C220,170 80,170 40,100" fill="none" stroke="${A}" stroke-width="1.5" stroke-dasharray="5,3" opacity="0.5"/><circle cx="40" cy="100" r="8" fill="#ff6b6b"><animateMotion dur="4s" repeatCount="indefinite" path="M0,0 C40,-70 180,-70 220,0 C180,70 40,70 0,0"/></circle>`,
    '25-shape-shifter': `<circle cx="100" cy="100" r="40" fill="none" stroke="${A}" stroke-width="2" opacity="0.5"/><polygon points="200,60 240,85 230,130 170,130 160,85" fill="none" stroke="#ff6b6b" stroke-width="2" opacity="0.5"/><path d="M140,100 L160,100" stroke="#ffd93d" stroke-width="2" stroke-dasharray="3,2"><animate attributeName="d" values="M140,100 L160,100;M130,100 L170,100;M140,100 L160,100" dur="2s" repeatCount="indefinite"/></path>`,
    '26-dom-surgery': `<circle cx="150" cy="90" r="50" fill="#ffd93d"/><circle cx="132" cy="78" r="8" fill="#1a1a2e"/><circle cx="168" cy="78" r="8" fill="#1a1a2e"/><path d="M125,105 Q150,130 175,105" stroke="#1a1a2e" stroke-width="3" fill="none"/><text x="150" y="170" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">DOM manipulation</text>`,
    '27-event-playground': `<circle cx="80" cy="80" r="30" fill="${A}" opacity="0.6"/><circle cx="200" cy="80" r="30" fill="#ff6b6b" opacity="0.6"/><rect x="110" y="120" width="80" height="50" rx="6" fill="#6bcb77" opacity="0.6"/><text x="150" y="195" text-anchor="middle" fill="var(--text-muted,#888)" font-size="9">click, hover, drag</text><line x1="120" y1="80" x2="160" y2="80" stroke="#ffd93d" stroke-width="1" stroke-dasharray="3,2" opacity="0.6"/>`,
    '28-drag-drop-builder': `<rect x="40" y="50" width="70" height="50" rx="6" fill="#ff6b6b" opacity="0.7"/><circle cx="200" cy="75" r="30" fill="${A}" opacity="0.7"/><polygon points="150,130 130,170 170,170" fill="#ffd93d" opacity="0.7"/><path d="M110,75 L140,75" stroke="var(--text-muted,#888)" stroke-width="1.5" stroke-dasharray="3,2" marker-end="none"/>`,
    '29-html-inside-svg': `<rect x="50" y="35" width="200" height="130" rx="8" fill="none" stroke="${A}" stroke-width="1.5"/><rect x="70" y="55" width="80" height="20" rx="3" fill="var(--text-muted,#888)" opacity="0.3"/><rect x="70" y="85" width="120" height="20" rx="3" fill="var(--text-muted,#888)" opacity="0.3"/><rect x="70" y="115" width="50" height="22" rx="4" fill="${A}" opacity="0.5"/><text x="95" y="130" text-anchor="middle" fill="white" font-size="8">Submit</text><text x="150" y="185" text-anchor="middle" fill="var(--text-muted,#888)" font-size="9">foreignObject</text>`,
    '30-symbol-library': `<rect x="50" y="40" width="35" height="35" rx="4" fill="none" stroke="${A}" stroke-width="1.5"/><rect x="100" y="40" width="35" height="35" rx="4" fill="none" stroke="#ff6b6b" stroke-width="1.5"/><rect x="150" y="40" width="35" height="35" rx="4" fill="none" stroke="#6bcb77" stroke-width="1.5"/><rect x="200" y="40" width="35" height="35" rx="4" fill="none" stroke="#ffd93d" stroke-width="1.5"/><text x="67" y="62" text-anchor="middle" fill="${A}" font-size="16">★</text><text x="117" y="62" text-anchor="middle" fill="#ff6b6b" font-size="16">♥</text><text x="167" y="62" text-anchor="middle" fill="#6bcb77" font-size="16">⌂</text><text x="217" y="62" text-anchor="middle" fill="#ffd93d" font-size="16">✓</text><text x="150" y="120" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">define once, &lt;use&gt; many</text>`,
    '31-clip-path': `<defs><clipPath id="t31c"><circle cx="150" cy="90" r="55"/></clipPath></defs><rect x="50" y="30" width="200" height="140" fill="${A}" opacity="0.15"/><rect x="50" y="30" width="200" height="140" fill="${A}" opacity="0.5" clip-path="url(#t31c)"/><circle cx="150" cy="90" r="55" fill="none" stroke="${A}" stroke-width="2" stroke-dasharray="5,3"/>`,
    '32-mask-workshop': `<defs><mask id="t32m"><radialGradient id="t32g"><stop offset="0%" stop-color="white"/><stop offset="100%" stop-color="black"/></radialGradient><rect width="300" height="200" fill="url(#t32g)"/></mask></defs><rect x="30" y="20" width="240" height="160" fill="${A}" mask="url(#t32m)" opacity="0.8"/>`,
    '33-data-chart': `<line x1="60" y1="160" x2="260" y2="160" stroke="var(--text-muted,#888)" stroke-width="1"/><line x1="60" y1="40" x2="60" y2="160" stroke="var(--text-muted,#888)" stroke-width="1"/><rect x="80" y="70" width="30" height="90" rx="3" fill="${A}" opacity="0.8"/><rect x="125" y="50" width="30" height="110" rx="3" fill="#ff6b6b" opacity="0.8"/><rect x="170" y="90" width="30" height="70" rx="3" fill="#ffd93d" opacity="0.8"/><rect x="215" y="60" width="30" height="100" rx="3" fill="#6bcb77" opacity="0.8"/>`,
    '34-generative-art': `<circle cx="150" cy="100" r="5" fill="none" stroke="${A}" stroke-width="0.5" opacity="0.6"><animate attributeName="r" values="5;80;5" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.8;0.1;0.8" dur="5s" repeatCount="indefinite"/></circle><circle cx="150" cy="100" r="30" fill="none" stroke="#ff6b6b" stroke-width="0.5" opacity="0.4"><animate attributeName="r" values="30;60;30" dur="3s" repeatCount="indefinite"/></circle><circle cx="150" cy="100" r="50" fill="none" stroke="#ffd93d" stroke-width="0.5" opacity="0.3"><animate attributeName="r" values="50;40;50" dur="4s" repeatCount="indefinite"/></circle>`,
    '35-interactive-map': `<path d="M60,80 L90,60 L130,65 L140,90 L110,110 L70,100Z" fill="${A}" opacity="0.4" stroke="${A}" stroke-width="1"/><path d="M160,50 L210,45 L240,70 L230,100 L190,110 L160,90Z" fill="#6bcb77" opacity="0.4" stroke="#6bcb77" stroke-width="1"/><path d="M100,130 L150,120 L180,140 L160,165 L110,160Z" fill="#ffd93d" opacity="0.4" stroke="#ffd93d" stroke-width="1"/>`,
    '36-screen-reader': `<text x="150" y="60" text-anchor="middle" fill="${A}" font-size="14" font-weight="bold">a11y</text><rect x="50" y="80" width="200" height="80" rx="6" fill="none" stroke="${A}" stroke-width="1.5" opacity="0.5"/><text x="75" y="105" fill="var(--text-muted,#888)" font-size="9">role="img"</text><text x="75" y="120" fill="var(--text-muted,#888)" font-size="9">aria-label="..."</text><text x="75" y="135" fill="var(--text-muted,#888)" font-size="9">&lt;title&gt; + &lt;desc&gt;</text><rect x="60" y="100" width="8" height="8" rx="1" fill="#6bcb77"/><rect x="60" y="115" width="8" height="8" rx="1" fill="#6bcb77"/><rect x="60" y="130" width="8" height="8" rx="1" fill="#6bcb77"/>`,
    '37-motion-respect': `<circle cx="100" cy="90" r="25" fill="${A}" opacity="0.6"><animate attributeName="r" values="25;30;25" dur="2s" repeatCount="indefinite"/></circle><circle cx="200" cy="90" r="25" fill="var(--text-muted,#888)" opacity="0.4"/><text x="100" y="145" text-anchor="middle" fill="${A}" font-size="9">motion on</text><text x="200" y="145" text-anchor="middle" fill="var(--text-muted,#888)" font-size="9">reduced</text>`,
    '38-svg-optimizer': `<text x="80" y="80" text-anchor="middle" fill="var(--text-muted,#888)" font-size="32">42</text><text x="80" y="100" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">KB</text><text x="150" y="90" text-anchor="middle" fill="${A}" font-size="20">→</text><text x="220" y="80" text-anchor="middle" fill="#6bcb77" font-size="32">18</text><text x="220" y="100" text-anchor="middle" fill="#6bcb77" font-size="10">KB</text><text x="150" y="150" text-anchor="middle" fill="#6bcb77" font-size="11">57% smaller</text>`,
    '39-complexity-profiler': `<rect x="50" y="40" width="200" height="120" rx="6" fill="none" stroke="var(--text-muted,#888)" stroke-width="1"/><rect x="60" y="55" width="40" height="12" rx="2" fill="#6bcb77" opacity="0.7"/><rect x="60" y="75" width="100" height="12" rx="2" fill="#ffd93d" opacity="0.7"/><rect x="60" y="95" width="160" height="12" rx="2" fill="#ff6b6b" opacity="0.7"/><rect x="60" y="115" width="80" height="12" rx="2" fill="#ffd93d" opacity="0.7"/><text x="150" y="165" text-anchor="middle" fill="var(--text-muted,#888)" font-size="9">render cost heatmap</text>`,
    '40-skin-editor': `<rect x="40" y="30" width="220" height="140" rx="8" fill="none" stroke="${A}" stroke-width="1.5"/><circle cx="70" cy="60" r="12" fill="${A}"/><circle cx="110" cy="60" r="12" fill="#ff6b6b"/><circle cx="150" cy="60" r="12" fill="#ffd93d"/><circle cx="190" cy="60" r="12" fill="#6bcb77"/><rect x="60" y="90" width="80" height="8" rx="2" fill="${A}" opacity="0.4"/><rect x="60" y="108" width="120" height="8" rx="2" fill="var(--text-muted,#888)" opacity="0.3"/><rect x="60" y="126" width="60" height="8" rx="2" fill="var(--text-muted,#888)" opacity="0.3"/><text x="150" y="190" text-anchor="middle" fill="var(--text-muted,#888)" font-size="9">edit the playground skin</text>`,
    '41-gradient-painting': `<defs><radialGradient id="t41g" cx="40%" cy="35%"><stop offset="0%" stop-color="#ff8888"/><stop offset="50%" stop-color="#cc3333"/><stop offset="100%" stop-color="#661111"/></radialGradient></defs><circle cx="150" cy="95" r="60" fill="url(#t41g)"/><ellipse cx="130" cy="75" rx="15" ry="10" fill="white" opacity="0.25"/>`,
    '42-path-stacking': `<path d="M0,160 Q75,100 150,130 Q225,160 300,120 L300,200 L0,200Z" fill="#2d5a3d" opacity="0.7"/><path d="M0,140 Q100,90 200,120 Q250,140 300,100 L300,200 L0,200Z" fill="#1a3a2a" opacity="0.6"/><path d="M0,170 Q150,140 300,160 L300,200 L0,200Z" fill="#3a7a4a" opacity="0.8"/><circle cx="230" cy="50" r="20" fill="#ffd93d" opacity="0.6"/>`,
    '43-filter-photorealism': `<defs><filter id="t43f"><feTurbulence baseFrequency="0.02" numOctaves="5"/><feSpecularLighting surfaceScale="6" specularConstant="1" specularExponent="30"><fePointLight x="150" y="50" z="100"/></feSpecularLighting></filter></defs><rect x="40" y="30" width="220" height="140" rx="8" filter="url(#t43f)" opacity="0.7"/>`,
    '44-mesh-gradient': `<defs><radialGradient id="t44a" cx="30%" cy="30%"><stop offset="0%" stop-color="#ff6b6b" stop-opacity="0.8"/><stop offset="100%" stop-color="transparent"/></radialGradient><radialGradient id="t44b" cx="70%" cy="60%"><stop offset="0%" stop-color="${A}" stop-opacity="0.8"/><stop offset="100%" stop-color="transparent"/></radialGradient><radialGradient id="t44c" cx="50%" cy="80%"><stop offset="0%" stop-color="#6bcb77" stop-opacity="0.6"/><stop offset="100%" stop-color="transparent"/></radialGradient></defs><rect x="40" y="25" width="220" height="150" rx="10" fill="#1a1a2e"/><rect x="40" y="25" width="220" height="150" rx="10" fill="url(#t44a)"/><rect x="40" y="25" width="220" height="150" rx="10" fill="url(#t44b)"/><rect x="40" y="25" width="220" height="150" rx="10" fill="url(#t44c)"/>`,
    '45-hybrid-masterpiece': `<rect x="50" y="35" width="200" height="130" rx="6" fill="var(--text-muted,#888)" opacity="0.2"/><rect x="50" y="35" width="100" height="130" rx="6 0 0 6" fill="#ff6b6b" opacity="0.15"/><text x="100" y="105" text-anchor="middle" fill="var(--text-muted,#888)" font-size="10">raster</text><text x="200" y="105" text-anchor="middle" fill="${A}" font-size="10">vector</text><line x1="150" y1="35" x2="150" y2="165" stroke="${A}" stroke-width="1" stroke-dasharray="4,3"/>`,
    '46-svg-vs-photo': `<rect x="30" y="40" width="110" height="120" rx="6" fill="none" stroke="var(--text-muted,#888)" stroke-width="1.5"/><rect x="160" y="40" width="110" height="120" rx="6" fill="none" stroke="${A}" stroke-width="1.5"/><text x="85" y="105" text-anchor="middle" fill="var(--text-muted,#888)" font-size="11">Photo?</text><text x="215" y="105" text-anchor="middle" fill="${A}" font-size="11">SVG?</text><text x="150" y="185" text-anchor="middle" fill="#ffd93d" font-size="10">Which is which?</text>`,
  };
  return thumbs[demoId] || `<text x="150" y="105" text-anchor="middle" fill="var(--text-muted, #888)" font-size="14">Preview</text>`;
}
