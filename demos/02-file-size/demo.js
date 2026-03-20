import { initDemo } from '../../shared/demo-contract.js';

// ─────────────────────────────────────────────────────────────────────────────
// SVG source definitions for the three example images
// ─────────────────────────────────────────────────────────────────────────────

const EXAMPLES = [
  {
    id: 'icon',
    label: 'Simple Icon',
    description: 'Star icon',
    rasterDimensions: { w: 64, h: 64 },
    svgSource: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="30" fill="#1a1a2e" stroke="#00d4ff" stroke-width="2"/>
  <path d="M32 8 l5.5 17h17.9l-14.5 10.5 5.5 17L32 43 17.6 52.5l5.5-17L8.6 25h17.9Z"
        fill="#00d4ff"/>
</svg>`,
  },
  {
    id: 'logo',
    label: 'Medium Logo',
    description: 'Layered badge',
    rasterDimensions: { w: 200, h: 200 },
    svgSource: `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00d4ff"/>
      <stop offset="100%" stop-color="#0066ff"/>
    </linearGradient>
  </defs>
  <rect width="200" height="200" rx="24" fill="#16213e"/>
  <circle cx="100" cy="100" r="72" fill="url(#lg1)" opacity="0.15"/>
  <circle cx="100" cy="100" r="72" fill="none" stroke="url(#lg1)" stroke-width="3"/>
  <polygon points="100,34 118,82 170,82 128,112 144,160 100,132 56,160 72,112 30,82 82,82"
           fill="url(#lg1)" opacity="0.9"/>
  <circle cx="100" cy="100" r="20" fill="#16213e"/>
  <circle cx="100" cy="100" r="12" fill="url(#lg1)"/>
  <text x="100" y="180" text-anchor="middle" font-size="14" font-family="sans-serif"
        fill="#00d4ff" font-weight="700" letter-spacing="3">BADGE</text>
</svg>`,
  },
  {
    id: 'illustration',
    label: 'Complex Illustration',
    description: 'Scene with shapes',
    rasterDimensions: { w: 800, h: 600 },
    svgSource: `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0a0a2e"/>
      <stop offset="100%" stop-color="#1a1a4e"/>
    </linearGradient>
    <linearGradient id="mount" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2a2a5e"/>
      <stop offset="100%" stop-color="#16213e"/>
    </linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#sky)"/>
  <!-- Stars -->
  <circle cx="30" cy="20" r="1.2" fill="white" opacity="0.8"/>
  <circle cx="80" cy="12" r="0.9" fill="white" opacity="0.7"/>
  <circle cx="140" cy="25" r="1.4" fill="white" opacity="0.9"/>
  <circle cx="200" cy="8"  r="1.0" fill="white" opacity="0.6"/>
  <circle cx="260" cy="18" r="1.2" fill="white" opacity="0.8"/>
  <circle cx="300" cy="30" r="0.8" fill="white" opacity="0.5"/>
  <circle cx="55"  cy="40" r="0.9" fill="white" opacity="0.6"/>
  <circle cx="170" cy="15" r="1.1" fill="white" opacity="0.75"/>
  <!-- Moon -->
  <circle cx="270" cy="35" r="18" fill="#e0e8ff" opacity="0.9"/>
  <circle cx="278" cy="29" r="15" fill="#1a1a4e"/>
  <!-- Mountains back -->
  <polygon points="0,140 60,60 120,140" fill="url(#mount)" opacity="0.7"/>
  <polygon points="80,140 160,50 240,140" fill="url(#mount)" opacity="0.9"/>
  <polygon points="180,140 260,70 320,140" fill="url(#mount)" opacity="0.7"/>
  <!-- Ground -->
  <rect x="0" y="138" width="320" height="62" fill="#0d1117"/>
  <!-- Trees -->
  <rect x="18" y="118" width="5" height="22" fill="#2a1a0a"/>
  <polygon points="20,80 8,120 32,120" fill="#1a3a1a"/>
  <polygon points="20,95 10,118 30,118" fill="#1f461f"/>
  <rect x="50" y="122" width="4" height="18" fill="#2a1a0a"/>
  <polygon points="52,88 42,124 62,124" fill="#1a3a1a"/>
  <rect x="288" y="118" width="5" height="22" fill="#2a1a0a"/>
  <polygon points="290,82 278,120 302,120" fill="#1a3a1a"/>
  <!-- Water reflection -->
  <rect x="80" y="148" width="160" height="30" fill="#1a2a4e" opacity="0.6" rx="2"/>
  <path d="M90,155 Q130,152 160,156 Q190,160 230,155" stroke="#00d4ff" stroke-width="0.7"
        fill="none" opacity="0.4"/>
  <path d="M100,163 Q140,160 170,164 Q200,168 220,163" stroke="#00d4ff" stroke-width="0.5"
        fill="none" opacity="0.3"/>
  <!-- Foreground plants -->
  <path d="M0,180 Q10,155 20,180" fill="#1a3a1a"/>
  <path d="M300,180 Q310,155 320,180" fill="#1a3a1a"/>
  <path d="M10,200 Q22,168 30,200" fill="#1f461f"/>
  <path d="M290,200 Q300,168 314,200" fill="#1f461f"/>
</svg>`,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Size estimation utilities
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns the byte count of a UTF-8 encoded string.
 * In practice SVG files are UTF-8 so this is accurate.
 */
function byteCount(str) {
  return new TextEncoder().encode(str).length;
}

/**
 * Estimates a PNG file size for a given pixel dimension.
 * PNG uses lossless DEFLATE compression. For typical vector-like content
 * (flat colours, sharp edges) compression ratio is roughly 3:1 to 6:1
 * over raw RGBA. We use 4:1 as a conservative middle estimate.
 *
 * Raw RGBA = w * h * 4 bytes
 * PNG header + filter bytes overhead ≈ 200 bytes
 * We apply a 4:1 compression ratio for vector-like content.
 */
function estimatePngBytes(w, h, compressionRatio = 4) {
  const rawRGBA = w * h * 4;
  return Math.round(rawRGBA / compressionRatio) + 200;
}

/**
 * Estimates a JPEG file size for photographic content at medium quality (~75).
 * JPEG typically achieves 10:1 to 20:1 over raw RGB for photos.
 * We use 15:1 as representative.
 */
function estimateJpegBytes(w, h, ratio = 15) {
  const rawRGB = w * h * 3;
  return Math.round(rawRGB / ratio) + 500; // 500 byte JFIF header
}

/** Format a byte count as a human-readable string. */
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Compute how much smaller A is than B (e.g. "8x smaller"). */
function ratio(a, b) {
  if (b === 0 || a === 0) return '—';
  const r = b / a;
  if (r >= 2) return `${r.toFixed(1)}x smaller`;
  if (r < 1) return `${(1 / r).toFixed(1)}x larger`;
  return 'similar size';
}

// ─────────────────────────────────────────────────────────────────────────────
// Complexity slider — procedural SVG generation
// ─────────────────────────────────────────────────────────────────────────────

const SHAPE_COLOURS = [
  '#00d4ff', '#0066ff', '#ff7850', '#a0ffa0', '#ffcc00',
  '#cc44ff', '#ff4499', '#44ffcc', '#ff9933', '#66aaff',
];

/**
 * Generates a deterministic set of N shapes inside a 600x180 viewBox.
 * Uses a simple LCG-style sequence so the output is stable per count.
 */
function generateComplexityShapes(count) {
  const shapes = [];
  // Stable pseudo-random values from index
  function fakeRand(seed, offset) {
    // Simple deterministic hash: good enough for visual randomness
    const x = Math.sin(seed * 9301 + offset * 49297 + 233720) * 10000;
    return x - Math.floor(x);
  }

  for (let i = 0; i < count; i++) {
    const type = Math.floor(fakeRand(i, 0) * 3); // 0=rect, 1=circle, 2=path
    const x = fakeRand(i, 1) * 580 + 10;
    const y = fakeRand(i, 2) * 160 + 10;
    const size = fakeRand(i, 3) * 28 + 6;
    const colour = SHAPE_COLOURS[Math.floor(fakeRand(i, 4) * SHAPE_COLOURS.length)];
    const opacity = (fakeRand(i, 5) * 0.5 + 0.4).toFixed(2);

    if (type === 0) {
      shapes.push(
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${size.toFixed(1)}" ` +
        `height="${(size * (fakeRand(i, 6) * 1.5 + 0.5)).toFixed(1)}" ` +
        `rx="${(size * 0.2).toFixed(1)}" fill="${colour}" opacity="${opacity}"/>`
      );
    } else if (type === 1) {
      shapes.push(
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(size / 2).toFixed(1)}" ` +
        `fill="${colour}" opacity="${opacity}"/>`
      );
    } else {
      // Simple triangle-ish path
      const x2 = (x + size * (fakeRand(i, 7) - 0.5) * 2).toFixed(1);
      const y2 = (y - size).toFixed(1);
      const x3 = (x + size).toFixed(1);
      shapes.push(
        `<path d="M${x.toFixed(1)},${y.toFixed(1)} L${x2},${y2} L${x3},${y.toFixed(1)}Z" ` +
        `fill="${colour}" opacity="${opacity}"/>`
      );
    }
  }
  return shapes;
}

function buildComplexitySvgSource(count) {
  const shapes = generateComplexityShapes(count);
  return (
    `<svg viewBox="0 0 600 180" xmlns="http://www.w3.org/2000/svg">\n` +
    `  <rect width="600" height="180" fill="#0d1117"/>\n` +
    shapes.map(s => `  ${s}`).join('\n') +
    `\n</svg>`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Photo comparison SVG (approximating a photo with tiled rectangles)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds an SVG that "approximates" a sunset photo using large tile rectangles.
 * This is intentionally rough — demonstrating that SVG is the wrong tool here.
 * The tile size controls quality vs file size trade-off.
 */
function buildPhotoSvgApproximation(tileSize = 16) {
  // A hard-coded palette that mimics a sunset gradient across a grid
  // We'll define 20x14 colour zones (320x224 px)
  const W = 320;
  const H = 224;
  const cols = Math.ceil(W / tileSize);
  const rows = Math.ceil(H / tileSize);
  const rects = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const nx = col / cols; // 0..1
      const ny = row / rows; // 0..1 (0=top)

      // Sky gradient: deep blue → orange-pink at horizon → dark ground
      let r, g, b;
      if (ny < 0.55) {
        // Sky: interpolate blue → warm orange
        const t = ny / 0.55;
        r = Math.round(10 + t * 220 + Math.sin(nx * 3.14) * 20);
        g = Math.round(10 + t * 100 + Math.sin(nx * 2.7) * 15);
        b = Math.round(60 + (1 - t) * 160 + Math.sin(nx * 4) * 10);
      } else if (ny < 0.65) {
        // Horizon glow
        const t = (ny - 0.55) / 0.1;
        r = Math.round(230 - t * 100);
        g = Math.round(110 - t * 80);
        b = Math.round(30 + t * 20);
      } else {
        // Ground: dark with slight colour variation
        const t = (ny - 0.65) / 0.35;
        r = Math.round(20 + Math.sin(nx * 7 + 1) * 8);
        g = Math.round(12 + Math.sin(nx * 5 + 2) * 5);
        b = Math.round(8 + Math.sin(nx * 9) * 4);
      }

      // Clamp
      r = Math.min(255, Math.max(0, r));
      g = Math.min(255, Math.max(0, g));
      b = Math.min(255, Math.max(0, b));

      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      rects.push(
        `<rect x="${col * tileSize}" y="${row * tileSize}" width="${tileSize}" height="${tileSize}" fill="${hex}"/>`
      );
    }
  }

  return (
    `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">\n` +
    rects.map(r => `  ${r}`).join('\n') +
    `\n</svg>`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Bar chart rendering
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders bar chart rows into #chart-bars.
 * Each entry: { label, svgBytes, rasterBytes, rasterLabel }
 */
function renderBarChart(entries) {
  const container = document.getElementById('chart-bars');
  const maxBytes = Math.max(...entries.flatMap(e => [e.svgBytes, e.rasterBytes]));

  container.innerHTML = entries.flatMap(entry => {
    const svgPct = Math.max(1, (entry.svgBytes / maxBytes) * 100).toFixed(1);
    const rasterPct = Math.max(1, (entry.rasterBytes / maxBytes) * 100).toFixed(1);
    const svgWins = entry.svgBytes < entry.rasterBytes;

    return [
      `<div class="bar-row">
        <span class="bar-label">${entry.label} — SVG</span>
        <div class="bar-track">
          <div class="bar-fill svg-fill" style="width:${svgPct}%"></div>
        </div>
        <span class="bar-value">${formatBytes(entry.svgBytes)}</span>
      </div>`,
      `<div class="bar-row">
        <span class="bar-label">${entry.label} — ${entry.rasterLabel}</span>
        <div class="bar-track">
          <div class="bar-fill raster-fill" style="width:${rasterPct}%"></div>
        </div>
        <span class="bar-value">${formatBytes(entry.rasterBytes)}
          <span class="winner-tag ${svgWins ? 'svg-wins' : 'raster-wins'}" style="margin-left:0.3rem">
            ${svgWins ? 'SVG wins' : 'PNG wins'}
          </span>
        </span>
      </div>`,
    ];
  }).join('');
}

// ─────────────────────────────────────────────────────────────────────────────
// Example cards rendering
// ─────────────────────────────────────────────────────────────────────────────

function renderExampleCards() {
  const row = document.getElementById('examples-row');
  const chartEntries = [];

  row.innerHTML = EXAMPLES.map(ex => {
    const svgBytes = byteCount(ex.svgSource);
    const { w, h } = ex.rasterDimensions;
    const pngBytes = estimatePngBytes(w, h);
    const svgWins = svgBytes < pngBytes;

    chartEntries.push({
      label: ex.label,
      svgBytes,
      rasterBytes: pngBytes,
      rasterLabel: `PNG ${w}×${h}`,
    });

    return `
      <div class="example-card">
        <h3>${ex.label}</h3>
        <div class="svg-preview">${ex.svgSource}</div>
        <div class="size-badges">
          <div class="size-badge svg-badge">
            <span class="label">SVG</span>
            <span class="bytes">${formatBytes(svgBytes)}</span>
          </div>
          <div class="size-badge raster-badge">
            <span class="label">PNG ${w}×${h}</span>
            <span class="bytes">${formatBytes(pngBytes)}</span>
            <span class="winner-tag ${svgWins ? 'svg-wins' : 'raster-wins'}">
              ${svgWins ? 'SVG wins' : 'PNG wins'}
            </span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return chartEntries;
}

// ─────────────────────────────────────────────────────────────────────────────
// Complexity slider update
// ─────────────────────────────────────────────────────────────────────────────

// PNG size for a 600x180 canvas at various shape counts is CONSTANT —
// it only depends on pixel dimensions. SVG grows with shape count.
const COMPLEXITY_CANVAS_W = 600;
const COMPLEXITY_CANVAS_H = 180;
const COMPLEXITY_PNG_BYTES = estimatePngBytes(COMPLEXITY_CANVAS_W, COMPLEXITY_CANVAS_H);

function updateComplexity(count) {
  const svgSource = buildComplexitySvgSource(count);
  const svgBytes = byteCount(svgSource);

  // Update the live preview
  const svgEl = document.getElementById('complexity-svg');
  // Parse and replace children to avoid full replace (keeps the element stable for demo-contract)
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgSource, 'image/svg+xml');
  const newSvg = doc.documentElement;
  // Transfer children
  while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
  Array.from(newSvg.childNodes).forEach(node => {
    svgEl.appendChild(document.importNode(node, true));
  });

  document.getElementById('stat-svg-size').textContent = formatBytes(svgBytes);
  document.getElementById('stat-raster-size').textContent = formatBytes(COMPLEXITY_PNG_BYTES);
  document.getElementById('stat-ratio').textContent = ratio(svgBytes, COMPLEXITY_PNG_BYTES);
}

// ─────────────────────────────────────────────────────────────────────────────
// Photo comparison mode
// ─────────────────────────────────────────────────────────────────────────────

function initPhotoComparison() {
  const svgPreview = document.getElementById('photo-svg-preview');
  const jpegPreview = document.getElementById('photo-jpeg-preview');

  // SVG approximation using 16px tiles (coarse, but not absurdly large)
  const photoSvgSource = buildPhotoSvgApproximation(16);
  const photoSvgBytes = byteCount(photoSvgSource);

  svgPreview.innerHTML = photoSvgSource;
  document.getElementById('photo-svg-bytes').textContent = formatBytes(photoSvgBytes);

  // JPEG equivalent: 320x224 photo at quality 75
  const jpegBytes = estimateJpegBytes(320, 224);
  document.getElementById('photo-jpeg-bytes').textContent = `~${formatBytes(jpegBytes)}`;

  // Draw JPEG "canvas" simulation — smooth gradient rendered in a canvas
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 224;
  canvas.style.cssText = 'width:100%;height:100%;object-fit:cover;';
  const ctx = canvas.getContext('2d');

  // Draw a sunset gradient that matches the SVG approximation intent
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 224);
  skyGrad.addColorStop(0, '#0a0a3c');
  skyGrad.addColorStop(0.4, '#2244aa');
  skyGrad.addColorStop(0.55, '#dd6611');
  skyGrad.addColorStop(0.65, '#881100');
  skyGrad.addColorStop(1, '#140c08');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 320, 224);

  // Sun
  const sunGrad = ctx.createRadialGradient(160, 123, 2, 160, 123, 40);
  sunGrad.addColorStop(0, '#fff8aa');
  sunGrad.addColorStop(0.3, '#ffcc44');
  sunGrad.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, 320, 224);

  jpegPreview.appendChild(canvas);
}

// ─────────────────────────────────────────────────────────────────────────────
// Mode toggle
// ─────────────────────────────────────────────────────────────────────────────

let photoInitialised = false;

function setMode(mode) {
  const vectorSection = document.getElementById('vector-section');
  const photoComparison = document.getElementById('photo-comparison');
  const insightBanner = document.getElementById('insight-banner');
  const insightText = document.getElementById('insight-text');
  const btnVector = document.getElementById('btn-vector');
  const btnPhoto = document.getElementById('btn-photo');

  if (mode === 'vector') {
    vectorSection.classList.remove('hidden');
    photoComparison.classList.remove('visible');
    insightBanner.classList.remove('photo-mode');
    btnVector.classList.add('active');
    btnPhoto.classList.remove('active');
    insightText.innerHTML = `<strong>Key insight:</strong> SVG encodes <em>instructions</em> ("draw a circle here") — a few dozen bytes per shape.
      A 200×200 PNG encodes <em>every pixel</em> — 160,000 bytes of raw data before compression.
      For logos, icons, and illustrations, SVG wins by a massive margin.`;
  } else {
    vectorSection.classList.add('hidden');
    photoComparison.classList.add('visible');
    insightBanner.classList.add('photo-mode');
    btnVector.classList.remove('active');
    btnPhoto.classList.add('active');
    insightText.innerHTML = `<strong>Key insight:</strong> Photos are the opposite story.
      Representing a photo in SVG requires one <code>&lt;rect&gt;</code> per pixel-block — the file size explodes.
      JPEG's DCT compression is designed for photographic content and beats SVG by <strong style="color:#ff7850">10–50x</strong>.
      Always use the right format for the content type.`;

    if (!photoInitialised) {
      initPhotoComparison();
      photoInitialised = true;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────────────────────────────────────

function init() {
  // Render example cards and collect chart data
  const chartEntries = renderExampleCards();
  renderBarChart(chartEntries);

  // Initial complexity render
  const slider = document.getElementById('complexity-slider');
  const valueDisplay = document.getElementById('complexity-value');
  updateComplexity(parseInt(slider.value, 10));

  slider.addEventListener('input', () => {
    const count = parseInt(slider.value, 10);
    valueDisplay.textContent = count;
    updateComplexity(count);
  });

  // Mode toggle buttons
  document.getElementById('btn-vector').addEventListener('click', () => setMode('vector'));
  document.getElementById('btn-photo').addEventListener('click', () => setMode('photo'));
}

// Run after DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ─────────────────────────────────────────────────────────────────────────────
// Shell integration
// ─────────────────────────────────────────────────────────────────────────────

initDemo({
  onSkinChange(_skin, _variables) {
    // CSS variables are applied automatically by initDemo
  },
});
