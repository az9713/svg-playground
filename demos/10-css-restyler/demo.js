import { initDemo } from '../../shared/demo-contract.js';

// ── Shell integration ────────────────────────────────────────────────────────
initDemo({
  onSkinChange(_skin, _variables) {
    // CSS custom properties applied to :root automatically by initDemo.
    // Nothing extra to do — the illustration inherits through the cascade.
  },
});

// ── Theme definitions ────────────────────────────────────────────────────────
// Each theme object contains:
//   id       – CSS class added to .scene-root  ("" = Day, the baseline)
//   label    – Button label
//   accent   – Accent colour for the active-button tint
//   insight  – Educational caption shown below the illustration
//   css      – Representative CSS shown in the panel (condensed for readability)

const THEMES = [
  {
    id: '',
    label: 'Day',
    accent: '#87ceeb',
    insight: '<strong>Day</strong>: the baseline theme. CSS variables are declared on <strong>.scene-root</strong> with no extra class — every other theme just overrides those variables.',
    css: `/* No extra class — these are the defaults
   declared directly on .scene-root */

.scene-root {
  --sky-top:     #87ceeb;
  --sky-bottom:  #c9e8f5;
  --ground:      #5a9e4a;
  --building-a:  #c8bfb0;
  --window-fill: #cce8ff;
  --window-lit:  #ffe988;
  --tree-top:    #3a8c3a;
  --moon:        transparent; /* hidden */
  --cloud:       rgba(255,255,255,0.90);
  --star:        transparent; /* hidden */
}

/* Class selector targets every element */
.scene-root .sky-rect-top    { fill: var(--sky-top);    }
.scene-root .window          { fill: var(--window-fill); }
.scene-root .window.lit      { fill: var(--window-lit);  }`,
  },

  {
    id: 'theme-night',
    label: 'Night',
    accent: '#fffde0',
    insight: '<strong>Night</strong>: deep navy sky, lit windows glow amber. The moon uses <strong>--moon</strong> (transparent by day) — the same <code>&lt;circle&gt;</code> is always in the SVG; CSS controls visibility.',
    css: `.scene-root.theme-night {
  --sky-top:     #0a0a1f;
  --sky-bottom:  #12123a;
  --ground:      #1a2e1a;
  --building-a:  #1c2240;
  --window-fill: #0a0a1f;  /* dark, unlit */
  --window-lit:  #ffe055;  /* bright amber */
  --tree-top:    #0d2a0d;
  --moon:        #fffde0;  /* NOW visible */
  --moon-stroke: #e8e090;
  --cloud:       rgba(20,25,60,0.7);
  --star:        #fffde0;  /* NOW visible */
}

/* Moon circle — same element, different fill */
.scene-root .moon-fill {
  fill:   var(--moon);
  stroke: var(--moon-stroke);
}`,
  },

  {
    id: 'theme-sunset',
    label: 'Sunset',
    accent: '#ff6030',
    insight: '<strong>Sunset</strong>: silhouette skyline — buildings go near-black against a warm orange-to-violet gradient sky. The same building <code>&lt;rect&gt;</code>s become dramatic silhouettes purely through CSS.',
    css: `.scene-root.theme-sunset {
  --sky-top:     #1a0a2e;  /* deep violet */
  --sky-bottom:  #ff6030;  /* hot orange  */
  --ground:      #3d2010;
  --building-a:  #2a1a0a;  /* near-black  */
  --building-c:  #301e0c;  /* silhouette  */
  --window-fill: #ff9933;  /* orange glow */
  --window-lit:  #ffdd55;
  --moon:        #ff9922;  /* large sun   */
  --moon-stroke: #ff6600;
  --star:        #ffdd88;
  --cloud:       rgba(255,80,20,0.45);
}`,
  },

  {
    id: 'theme-neon',
    label: 'Neon',
    accent: '#ff00ff',
    insight: '<strong>Neon</strong>: pure CSS achieves glowing windows with <code>filter: drop-shadow()</code> applied via a theme + class selector combination. No JS, no SVG filter elements — just CSS.',
    css: `.scene-root.theme-neon {
  --sky-top:      #050510;
  --sky-bottom:   #0a0520;
  --building-a:   #0a0520;
  --window-fill:  #000000;
  --window-stroke:#ff00ff;
  --window-lit:   #00ffff;
  --moon:         #ff00ff;
  --ground-line:  #00ff88;
  --road-mark:    #ff00ff;
  --star:         #00ffff;
}

/* Glow effect — only active when .theme-neon is set */
.scene-root.theme-neon .window.lit {
  filter:
    drop-shadow(0 0 4px var(--window-lit))
    drop-shadow(0 0 10px var(--window-lit));
}

.scene-root.theme-neon .building {
  filter: drop-shadow(0 0 6px #ff00ff44);
}`,
  },

  {
    id: 'theme-winter',
    label: 'Winter',
    accent: '#b8d8f0',
    insight: '<strong>Winter</strong>: snow-white ground, frosted tree tops, pale blue sky. The trees use <strong>--tree-top</strong> to swap from deep green to icy white — same <code>&lt;ellipse&gt;</code>, different colour.',
    css: `.scene-root.theme-winter {
  --sky-top:     #b8d4e8;
  --sky-bottom:  #deedf7;
  --ground:      #e8f0f8;  /* snow         */
  --ground-line: #c8d8e8;
  --building-a:  #d0ccc8;
  --roof:        #f0f4f8;  /* snow on roof */
  --window-lit:  #fffcc0;
  --tree-top:    #d0e4f0;  /* snow-covered */
  --tree-top-2:  #b8d0e4;
  --moon:        transparent;
  --star:        transparent;
  --cloud:       rgba(255,255,255,0.95);
}`,
  },

  {
    id: 'theme-blueprint',
    label: 'Blueprint',
    accent: '#4488ff',
    insight: '<strong>Blueprint</strong>: technical drawing aesthetic using a single blue palette. Every colour in the scene — sky, buildings, windows, trees — is a tint of the same hue, proving how far a CSS variable swap can go.',
    css: `.scene-root.theme-blueprint {
  --sky-top:      #003080;
  --sky-bottom:   #0040a0;
  --ground:       #002060;
  --ground-line:  #4488ff;
  --building-a:   #002878;
  --building-c:   #003088;
  --window-fill:  #003898;
  --window-stroke:#66aaff;
  --window-lit:   #66aaff;  /* same as stroke */
  --tree-top:     #002878;
  --tree-trunk:   #4488ff;
  --moon:         #4488ff;
  --moon-stroke:  #66aaff;
  --cloud:        rgba(0,56,150,0.6);
  --cloud-stroke: rgba(68,136,255,0.8);
  --star:         #66aaff;
  --road-mark:    #4488ff;
}`,
  },
];

// ── State ────────────────────────────────────────────────────────────────────
let activeThemeIndex = 0;

// ── DOM refs ─────────────────────────────────────────────────────────────────
const themeBar     = document.getElementById('themeBar');
const sceneRoot    = document.getElementById('sceneRoot');
const cssOutput    = document.getElementById('cssOutput');
const copyHint     = document.getElementById('copyHint');
const insightStrip = document.getElementById('insightStrip');

// ── Build theme buttons ──────────────────────────────────────────────────────
function buildThemeBar() {
  themeBar.innerHTML = '';
  THEMES.forEach((theme, i) => {
    const btn = document.createElement('button');
    btn.className = 'theme-btn' + (i === activeThemeIndex ? ' active' : '');
    btn.textContent = theme.label;
    btn.setAttribute('aria-pressed', i === activeThemeIndex);
    btn.dataset.index = i;
    btn.addEventListener('click', () => applyTheme(i));
    themeBar.appendChild(btn);
  });
}

// ── Apply a theme ────────────────────────────────────────────────────────────
function applyTheme(index) {
  const prev = THEMES[activeThemeIndex];
  const next = THEMES[index];
  activeThemeIndex = index;

  // Swap class on scene-root
  if (prev.id) sceneRoot.classList.remove(prev.id);
  if (next.id) sceneRoot.classList.add(next.id);

  // Update accent token so button tint matches the theme colour
  document.documentElement.style.setProperty('--theme-accent', next.accent);

  // Refresh button states
  themeBar.querySelectorAll('.theme-btn').forEach((btn, i) => {
    const active = i === activeThemeIndex;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
  });

  // Update CSS panel and insight
  renderCssPanel(next);
  insightStrip.innerHTML = next.insight;
}

// ── Render the CSS panel ─────────────────────────────────────────────────────
function renderCssPanel(theme) {
  const highlighted = syntaxHighlight(theme.css);
  cssOutput.innerHTML = highlighted;
}

// ── Minimal CSS syntax highlighter ──────────────────────────────────────────
// Tokenises the CSS text into selectors, properties, values, and comments.
function syntaxHighlight(css) {
  // Escape HTML entities first
  const escaped = css
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped
    // Comments: /* ... */
    .replace(/(\/\*[\s\S]*?\*\/)/g,
      '<span class="tok-comment">$1</span>')
    // Selectors: lines that end with { (not inside a comment)
    .replace(/^([^{}\n/][^{}\n]*)\{/gm,
      '<span class="tok-selector">$1</span><span class="tok-brace">{</span>')
    // Closing brace
    .replace(/\}/g,
      '<span class="tok-brace">}</span>')
    // Property: value; pairs
    .replace(/^(\s*)(--?[\w-]+|[\w-]+)(\s*:\s*)([^;\n]+)(;?)/gm,
      (_, indent, prop, colon, val, semi) =>
        `${indent}<span class="tok-prop">${prop}</span>` +
        `<span class="tok-colon">${colon}</span>` +
        `<span class="tok-val">${val}</span>` +
        `<span class="tok-semi">${semi}</span>`
    );
}

// ── Copy CSS to clipboard ────────────────────────────────────────────────────
function copyCss() {
  const text = THEMES[activeThemeIndex].css;
  navigator.clipboard.writeText(text).then(() => {
    copyHint.textContent = 'copied!';
    copyHint.classList.add('copied');
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
      copyHint.classList.remove('copied');
    }, 1800);
  }).catch(() => {
    copyHint.textContent = 'copy failed';
    setTimeout(() => {
      copyHint.textContent = 'click to copy';
    }, 1800);
  });
}

cssOutput.addEventListener('click', copyCss);
cssOutput.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    copyCss();
  }
});

copyHint.addEventListener('click', copyCss);
copyHint.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    copyCss();
  }
});

// ── Bootstrap ────────────────────────────────────────────────────────────────
buildThemeBar();
applyTheme(0);
