import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Constants ─────────────────────────────────────────────────────────────────

const SVG_NS = 'http://www.w3.org/2000/svg';

const SYMBOLS = [
  { id: 'icon-home',     label: 'Home' },
  { id: 'icon-star',     label: 'Star' },
  { id: 'icon-heart',    label: 'Heart' },
  { id: 'icon-arrow',    label: 'Arrow' },
  { id: 'icon-check',    label: 'Check' },
  { id: 'icon-settings', label: 'Settings' },
];

const COLORS = [
  '#00d4ff', '#ff4477', '#f6c90e', '#44cc88',
  '#c792ea', '#ff8844', '#ffffff', '#aaaacc',
];

// ── State ─────────────────────────────────────────────────────────────────────

let selectedSymbol = 'icon-star';
let stampColor     = '#00d4ff';
let stampSize      = 40;
let instanceCount  = 0;
let animating      = false;
let animFrameId    = null;

// Track instances for animation: { el, cx, cy, vx, vy }
const instanceData = [];

// ── DOM refs ──────────────────────────────────────────────────────────────────

const symbolGrid    = document.getElementById('symbol-grid');
const stampColors   = document.getElementById('stamp-colors');
const canvasSvg     = document.getElementById('canvas-svg');
const instancesLayer = document.getElementById('instances-layer');
const canvasHint    = document.getElementById('canvas-hint');
const domView       = document.getElementById('dom-view');
const countDefs     = document.getElementById('count-defs');
const countInstances = document.getElementById('count-instances');
const countSavings  = document.getElementById('count-savings');
const effNote       = document.getElementById('efficiency-note');
const editBtnRow    = document.getElementById('edit-btn-row');

// ── Build symbol grid ─────────────────────────────────────────────────────────

SYMBOLS.forEach(sym => {
  const tile = document.createElement('div');
  tile.className = 'symbol-tile';
  tile.dataset.id = sym.id;
  if (sym.id === selectedSymbol) tile.classList.add('active');

  tile.innerHTML = `
    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <use href="#${sym.id}" width="24" height="24" color="#00d4ff"/>
    </svg>
    <span class="symbol-tile-label">${sym.label}</span>
  `;

  tile.addEventListener('click', () => {
    selectedSymbol = sym.id;
    symbolGrid.querySelectorAll('.symbol-tile').forEach(t =>
      t.classList.toggle('active', t.dataset.id === sym.id)
    );
    updateEditButtons();
  });

  symbolGrid.appendChild(tile);
});

// ── Build color picker ────────────────────────────────────────────────────────

COLORS.forEach(color => {
  const dot = document.createElement('div');
  dot.className = 'color-dot' + (color === stampColor ? ' active' : '');
  dot.style.background = color;
  dot.title = color;
  dot.addEventListener('click', () => {
    stampColor = color;
    stampColors.querySelectorAll('.color-dot').forEach(d =>
      d.classList.toggle('active', d.style.background === color ||
        d.style.backgroundColor === color)
    );
  });
  stampColors.appendChild(dot);
});

// ── Size slider ───────────────────────────────────────────────────────────────

const stampSizeInput = document.getElementById('stamp-size');
const stampSizeVal   = document.getElementById('stamp-size-val');
stampSizeInput.addEventListener('input', () => {
  stampSize = Number(stampSizeInput.value);
  stampSizeVal.textContent = stampSize;
});

// ── Stamp a symbol instance ───────────────────────────────────────────────────

function stampInstance(x, y, symbolId, color, size) {
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#${symbolId}`);
  use.setAttribute('x', x - size / 2);
  use.setAttribute('y', y - size / 2);
  use.setAttribute('width', size);
  use.setAttribute('height', size);
  use.style.color = color;
  use.style.cursor = 'move';
  instancesLayer.appendChild(use);

  instanceCount++;
  instanceData.push({
    el: use,
    cx: x, cy: y,
    vx: (Math.random() - 0.5) * 1.5,
    vy: (Math.random() - 0.5) * 1.5,
    size,
  });

  canvasHint.style.display = 'none';
  updateCounters();
  updateDomView();
  return use;
}

document.getElementById('btn-stamp').addEventListener('click', () => {
  const vb = canvasSvg.viewBox.baseVal;
  const x  = vb.width  / 2 + (Math.random() - 0.5) * 80;
  const y  = vb.height / 2 + (Math.random() - 0.5) * 80;
  stampInstance(x, y, selectedSymbol, stampColor, stampSize);
});

// Click canvas to stamp at that position
canvasSvg.addEventListener('click', (e) => {
  const rect = canvasSvg.getBoundingClientRect();
  const vb   = canvasSvg.viewBox.baseVal;
  const x = (e.clientX - rect.left) / rect.width  * vb.width;
  const y = (e.clientY - rect.top)  / rect.height * vb.height;
  stampInstance(x, y, selectedSymbol, stampColor, stampSize);
});

// ── Scatter 10 random ─────────────────────────────────────────────────────────

document.getElementById('btn-scatter').addEventListener('click', () => {
  const vb = canvasSvg.viewBox.baseVal;
  for (let i = 0; i < 10; i++) {
    const sym   = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const size  = 20 + Math.floor(Math.random() * 50);
    const x     = 30 + Math.random() * (vb.width  - 60);
    const y     = 30 + Math.random() * (vb.height - 60);
    stampInstance(x, y, sym.id, color, size);
  }
});

// ── Clear canvas ──────────────────────────────────────────────────────────────

document.getElementById('btn-clear').addEventListener('click', () => {
  instancesLayer.innerHTML = '';
  instanceData.length = 0;
  instanceCount = 0;
  canvasHint.style.display = '';
  updateCounters();
  updateDomView();
});

// ── Animate instances ─────────────────────────────────────────────────────────

const btnAnimToggle = document.getElementById('btn-animate-toggle');

btnAnimToggle.addEventListener('click', () => {
  animating = !animating;
  btnAnimToggle.textContent = animating ? 'Stop Animation' : 'Animate Instances';
  btnAnimToggle.classList.toggle('active', animating);
  if (animating) runAnimation();
  else if (animFrameId) { cancelAnimationFrame(animFrameId); animFrameId = null; }
});

function runAnimation() {
  if (!animating) return;
  const vb = canvasSvg.viewBox.baseVal;

  instanceData.forEach(inst => {
    inst.cx += inst.vx;
    inst.cy += inst.vy;

    // Bounce off walls
    if (inst.cx - inst.size / 2 < 0 || inst.cx + inst.size / 2 > vb.width)  inst.vx *= -1;
    if (inst.cy - inst.size / 2 < 0 || inst.cy + inst.size / 2 > vb.height) inst.vy *= -1;

    inst.cx = Math.max(inst.size / 2, Math.min(vb.width  - inst.size / 2, inst.cx));
    inst.cy = Math.max(inst.size / 2, Math.min(vb.height - inst.size / 2, inst.cy));

    inst.el.setAttribute('x', inst.cx - inst.size / 2);
    inst.el.setAttribute('y', inst.cy - inst.size / 2);
  });

  animFrameId = requestAnimationFrame(runAnimation);
}

// ── Edit symbol buttons ───────────────────────────────────────────────────────

// Mutation variants for each symbol
const MUTATIONS = {
  'icon-home': [
    { label: 'Round roof', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M3,12 Q12,2 21,12 L21,21 L15,21 L15,15 Q12,11 9,15 L9,21 L3,21 Z');
    }},
    { label: 'Original', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M3,12 L12,3 L21,12 L21,21 L15,21 L15,15 L9,15 L9,21 L3,21 Z');
    }},
    { label: 'Thick stroke', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('stroke-width', '2');
    }},
  ],
  'icon-star': [
    { label: '5-point', fn: (sym) => {
      sym.querySelector('polygon')?.setAttribute('points',
        '12,2 15.1,8.3 22,9.3 17,14.1 18.2,21 12,17.8 5.8,21 7,14.1 2,9.3 8.9,8.3');
    }},
    { label: 'Big star', fn: (sym) => {
      sym.querySelector('polygon')?.setAttribute('points',
        '12,1 14.5,8.5 22,9 16.5,14 18.5,21.5 12,17.5 5.5,21.5 7.5,14 2,9 9.5,8.5');
    }},
    { label: 'Outline', fn: (sym) => {
      const p = sym.querySelector('polygon');
      if (p) { p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '1.5'); }
    }},
    { label: 'Filled', fn: (sym) => {
      const p = sym.querySelector('polygon');
      if (p) { p.setAttribute('fill', 'currentColor'); p.setAttribute('stroke-width', '0.5'); }
    }},
  ],
  'icon-heart': [
    { label: 'Outline', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('fill', 'none');
      sym.querySelector('path')?.setAttribute('stroke-width', '2');
    }},
    { label: 'Filled', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('fill', 'currentColor');
      sym.querySelector('path')?.setAttribute('stroke-width', '0.3');
    }},
    { label: 'Broken', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M20.84,4.61 C19.1,3 16,3 14,5.5 L12,8 L10,5.5 L12,9 L10,9 L10,11 L12,8 L14,11 L12,8 L21.31,9.93 C22.52,8.28 22.32,6.02 20.84,4.61 Z');
    }},
    { label: 'Restore', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M20.84,4.61 C20.3,4.09 19.6,3.73 18.85,3.57 C18.1,3.41 17.33,3.46 16.61,3.71 C15.89,3.96 15.25,4.4 14.76,5 L12,8 L9.24,5 C8.75,4.4 8.11,3.96 7.39,3.71 C6.67,3.46 5.9,3.41 5.15,3.57 C4.4,3.73 3.7,4.09 3.16,4.61 C1.68,6.02 1.48,8.28 2.69,9.93 L12,21 L21.31,9.93 C22.52,8.28 22.32,6.02 20.84,4.61 Z');
    }},
  ],
  'icon-arrow': [
    { label: 'Down', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M12,5 L12,19 M6,13 L12,19 L18,13');
    }},
    { label: 'Right', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M5,12 L19,12 M13,6 L19,12 L13,18');
    }},
    { label: 'Double', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M3,12 L10,6 M3,12 L10,18 M3,12 L21,12 M21,12 L14,6 M21,12 L14,18');
    }},
    { label: 'Up', fn: (sym) => {
      sym.querySelector('path')?.setAttribute('d',
        'M12,19 L12,5 M6,11 L12,5 L18,11');
    }},
  ],
  'icon-check': [
    { label: 'Bold', fn: (sym) => {
      sym.querySelectorAll('path,circle').forEach(el => {
        if (el.tagName === 'path') el.setAttribute('stroke-width', '3');
        else el.setAttribute('stroke-width', '2.5');
      });
    }},
    { label: 'Normal', fn: (sym) => {
      sym.querySelectorAll('path,circle').forEach(el => {
        if (el.tagName === 'path') el.setAttribute('stroke-width', '2.2');
        else el.setAttribute('stroke-width', '1.8');
      });
    }},
    { label: 'No circle', fn: (sym) => {
      sym.querySelector('circle')?.setAttribute('opacity', '0');
    }},
    { label: 'With circle', fn: (sym) => {
      sym.querySelector('circle')?.setAttribute('opacity', '1');
    }},
  ],
  'icon-settings': [
    { label: 'Hide gear', fn: (sym) => {
      sym.querySelectorAll('path').forEach(p => {
        if (p.getAttribute('opacity') === '0.5') p.setAttribute('opacity', '0');
      });
    }},
    { label: 'Show gear', fn: (sym) => {
      sym.querySelectorAll('path').forEach(p => {
        if (p.getAttribute('opacity') === '0') p.setAttribute('opacity', '0.5');
      });
    }},
    { label: 'Big dot', fn: (sym) => {
      sym.querySelector('circle')?.setAttribute('r', '5');
    }},
    { label: 'Small dot', fn: (sym) => {
      sym.querySelector('circle')?.setAttribute('r', '3');
    }},
  ],
};

function updateEditButtons() {
  editBtnRow.innerHTML = '';
  const mutations = MUTATIONS[selectedSymbol] || [];
  mutations.forEach(mutation => {
    const btn = document.createElement('button');
    btn.className = 'edit-btn';
    btn.textContent = mutation.label;
    btn.addEventListener('click', () => {
      const sym = document.getElementById(selectedSymbol);
      if (sym) {
        mutation.fn(sym);
        updateDomView();
      }
    });
    editBtnRow.appendChild(btn);
  });
}

updateEditButtons();

// ── Counters ──────────────────────────────────────────────────────────────────

function updateCounters() {
  const defs = SYMBOLS.length;
  const inst = instanceCount;
  countDefs.textContent      = defs;
  countInstances.textContent = inst;

  if (inst === 0) {
    countSavings.textContent = '0%';
    effNote.textContent = 'Add instances to see savings';
    return;
  }

  // Without symbols: each instance would need its own full path data
  // Average SVG icon ~300 bytes per definition
  // With symbols: 6 defs + N lightweight <use> references (~40 bytes each)
  const avgDefBytes = 280;
  const useBytes    = 40;
  const withoutSymbols = inst * avgDefBytes;
  const withSymbols    = defs * avgDefBytes + inst * useBytes;
  const savings = Math.round((1 - withSymbols / withoutSymbols) * 100);

  countSavings.textContent = `${Math.max(0, savings)}%`;
  effNote.textContent = `~${withoutSymbols} bytes without vs ~${withSymbols} with symbols`;
}

// ── DOM view ──────────────────────────────────────────────────────────────────

function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function updateDomView() {
  const lines = [];
  lines.push(`<span class="dom-tag">&lt;defs&gt;</span> <span class="dom-cm">/* ${SYMBOLS.length} symbols defined — shared by all instances */</span>`);

  SYMBOLS.forEach(sym => {
    const symEl = document.getElementById(sym.id);
    const childCount = symEl ? symEl.childElementCount : '?';
    lines.push(`  <span class="dom-tag">&lt;symbol</span> <span class="dom-attr">id</span>=<span class="dom-val">"${sym.id}"</span> <span class="dom-attr">viewBox</span>=<span class="dom-val">"0 0 24 24"</span><span class="dom-tag">&gt;</span> <span class="dom-cm">${childCount} child nodes</span>`);
    lines.push(`  <span class="dom-tag">&lt;/symbol&gt;</span>`);
  });

  lines.push(`<span class="dom-tag">&lt;/defs&gt;</span>`);
  lines.push('');
  lines.push(`<span class="dom-cm">/* ${instanceCount} &lt;use&gt; instances — each is ONE lightweight node */</span>`);

  // Show first 6 instances
  const uses = instancesLayer.querySelectorAll('use');
  const showCount = Math.min(uses.length, 6);
  for (let i = 0; i < showCount; i++) {
    const use = uses[i];
    const href = use.getAttribute('href');
    const x    = Math.round(Number(use.getAttribute('x')));
    const y    = Math.round(Number(use.getAttribute('y')));
    const w    = use.getAttribute('width');
    const h    = use.getAttribute('height');
    lines.push(`<span class="dom-tag">&lt;use</span> <span class="dom-attr">href</span>=<span class="dom-val">"${escHtml(href)}"</span> <span class="dom-attr">x</span>=<span class="dom-val">"${x}"</span> <span class="dom-attr">y</span>=<span class="dom-val">"${y}"</span> <span class="dom-attr">width</span>=<span class="dom-val">"${w}"</span> <span class="dom-attr">height</span>=<span class="dom-val">"${h}"</span><span class="dom-tag">/&gt;</span>`);
  }
  if (uses.length > 6) {
    lines.push(`<span class="dom-cm">... and ${uses.length - 6} more &lt;use&gt; elements</span>`);
  }

  domView.innerHTML = lines.join('\n');
}

updateDomView();

// ── Initial stamps to show the concept immediately ────────────────────────────

// Place a few instances of each symbol to show variety
const initPlacements = [
  { sym: 'icon-home',     x: 80,  y: 80,  size: 36, color: '#00d4ff' },
  { sym: 'icon-star',     x: 180, y: 60,  size: 48, color: '#f6c90e' },
  { sym: 'icon-heart',    x: 280, y: 80,  size: 36, color: '#ff4477' },
  { sym: 'icon-arrow',    x: 370, y: 70,  size: 40, color: '#44cc88' },
  { sym: 'icon-check',    x: 460, y: 80,  size: 36, color: '#00d4ff' },
  { sym: 'icon-settings', x: 550, y: 70,  size: 40, color: '#c792ea' },
  { sym: 'icon-star',     x: 100, y: 200, size: 28, color: '#ff8844' },
  { sym: 'icon-star',     x: 160, y: 220, size: 22, color: '#f6c90e' },
  { sym: 'icon-star',     x: 220, y: 200, size: 34, color: '#ffffff' },
  { sym: 'icon-heart',    x: 350, y: 210, size: 44, color: '#ff4477' },
  { sym: 'icon-heart',    x: 430, y: 230, size: 26, color: '#c792ea' },
  { sym: 'icon-check',    x: 520, y: 210, size: 38, color: '#44cc88' },
];

initPlacements.forEach(p => stampInstance(p.x, p.y, p.sym, p.color, p.size));
