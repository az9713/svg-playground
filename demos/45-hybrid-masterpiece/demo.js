import { initDemo } from '../../shared/demo-contract.js';

const NS = 'http://www.w3.org/2000/svg';

// ─── Embedded base64 raster image (128x128 gradient photo-like pattern) ──
// Generated programmatically: a canvas-based gradient that looks like a sunset
// photo, then base64 encoded. We generate it at startup.
function generateRasterDataURL(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, '#0a1628');
  sky.addColorStop(0.3, '#1a2e5a');
  sky.addColorStop(0.6, '#ff6b35');
  sky.addColorStop(0.8, '#ff2d55');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun
  const sun = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, w * 0.18);
  sun.addColorStop(0, '#fffbe6');
  sun.addColorStop(0.3, '#ffe066');
  sun.addColorStop(0.7, '#ff9f43');
  sun.addColorStop(1, 'rgba(255,99,0,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Horizon glow
  const glow = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.75);
  glow.addColorStop(0, 'rgba(255,200,50,0.4)');
  glow.addColorStop(1, 'rgba(255,100,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, h * 0.55, w, h * 0.2);

  // Water / land
  const land = ctx.createLinearGradient(0, h * 0.65, 0, h);
  land.addColorStop(0, '#1a1a3a');
  land.addColorStop(0.5, '#0d0d25');
  land.addColorStop(1, '#050510');
  ctx.fillStyle = land;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);

  // Water reflections (horizontal lines)
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 8; i++) {
    const y = h * 0.68 + i * (h * 0.04);
    const rg = ctx.createLinearGradient(0, 0, w, 0);
    rg.addColorStop(0, 'rgba(255,160,0,0)');
    rg.addColorStop(0.3, 'rgba(255,200,50,0.8)');
    rg.addColorStop(0.5, 'rgba(255,230,100,1)');
    rg.addColorStop(0.7, 'rgba(255,200,50,0.8)');
    rg.addColorStop(1, 'rgba(255,160,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, y, w, Math.max(1, 3 - i * 0.2));
  }
  ctx.globalAlpha = 1;

  // Stars
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  const stars = [[0.1,0.05],[0.22,0.12],[0.78,0.08],[0.88,0.18],[0.65,0.06],
                  [0.35,0.15],[0.5,0.03],[0.92,0.04],[0.04,0.22],[0.72,0.25]];
  stars.forEach(([sx,sy]) => {
    ctx.beginPath();
    ctx.arc(sx*w, sy*h, 0.8, 0, Math.PI*2);
    ctx.fill();
  });

  // Silhouette hills
  ctx.fillStyle = '#0d0d1a';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.67);
  ctx.quadraticCurveTo(w * 0.15, h * 0.58, w * 0.28, h * 0.65);
  ctx.quadraticCurveTo(w * 0.42, h * 0.53, w * 0.55, h * 0.62);
  ctx.quadraticCurveTo(w * 0.7,  h * 0.50, w * 0.85, h * 0.60);
  ctx.quadraticCurveTo(w * 0.94, h * 0.56, w, h * 0.62);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  return canvas.toDataURL('image/png');
}

const RASTER_DATA_URL = generateRasterDataURL(128, 128);

// ─── State ────────────────────────────────────────────────────────────────
let clipShape = 'rect';
let showLabels = true;
let showArrows = true;
let showBorder = true;
let showOrnaments = true;
let filterBlur = 0;
let filterSepia = 0;
let filterContrast = 1;
let filterBrightness = 1;
let filterSaturate = 1;
let zoomLevel = 1;

const IMAGE_X = 60;
const IMAGE_Y = 80;
const IMAGE_W = 220;
const IMAGE_H = 220;
const IMAGE_CX = IMAGE_X + IMAGE_W / 2;
const IMAGE_CY = IMAGE_Y + IMAGE_H / 2;

// ─── Clip paths ───────────────────────────────────────────────────────────
function buildClipPath(shape) {
  const cx = IMAGE_CX, cy = IMAGE_CY, r = IMAGE_W / 2 - 5;
  switch (shape) {
    case 'circle':
      return `<clipPath id="imgClip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
    case 'star': {
      const pts = starPoints(cx, cy, 5, r, r * 0.42);
      return `<clipPath id="imgClip"><polygon points="${pts}"/></clipPath>`;
    }
    case 'hexagon': {
      const pts = hexPoints(cx, cy, r);
      return `<clipPath id="imgClip"><polygon points="${pts}"/></clipPath>`;
    }
    case 'diamond':
      return `<clipPath id="imgClip"><polygon points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}"/></clipPath>`;
    case 'none':
      return `<clipPath id="imgClip"><rect x="${IMAGE_X}" y="${IMAGE_Y}" width="${IMAGE_W}" height="${IMAGE_H}"/></clipPath>`;
    default: // rect
      return `<clipPath id="imgClip"><rect x="${IMAGE_X + 10}" y="${IMAGE_Y + 10}" width="${IMAGE_W - 20}" height="${IMAGE_H - 20}" rx="12"/></clipPath>`;
  }
}

function starPoints(cx, cy, n, outerR, innerR) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const angle = (i * Math.PI) / n - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

function hexPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3 - Math.PI / 6;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

// ─── Render ───────────────────────────────────────────────────────────────
function render() {
  const svg = document.getElementById('main-svg');

  // Build filter string for image
  const filterId = 'img-filter';

  // Sepia as feColorMatrix
  const sepiaVal = filterSepia / 100;
  const sR = 0.393 + (1 - 0.393) * (1 - sepiaVal);
  const sG = 0.769 * sepiaVal;
  const sB = 0.189 * sepiaVal;
  const sepiaMatrix = [
    sR.toFixed(3), sG.toFixed(3), sB.toFixed(3), '0 0',
    (0.349 * sepiaVal).toFixed(3), (0.686 + (1 - 0.686) * (1 - sepiaVal)).toFixed(3), (0.168 * sepiaVal).toFixed(3), '0 0',
    (0.272 * sepiaVal).toFixed(3), (0.534 * sepiaVal).toFixed(3), (0.131 + (1 - 0.131) * (1 - sepiaVal)).toFixed(3), '0 0',
    '0 0 0 1 0'
  ].join(' ');

  const hasFilter = filterBlur > 0 || filterSepia > 0 || filterContrast !== 1 || filterBrightness !== 1 || filterSaturate !== 1;

  const filterDef = hasFilter ? `
    <filter id="${filterId}" color-interpolation-filters="sRGB">
      ${filterBlur > 0 ? `<feGaussianBlur stdDeviation="${filterBlur}" result="blurred"/>` : ''}
      ${filterSepia > 0 ? `<feColorMatrix type="matrix" values="${sepiaMatrix}" result="sepia"/>` : ''}
      ${(filterContrast !== 1 || filterBrightness !== 1 || filterSaturate !== 1) ? `
      <feComponentTransfer result="adjusted">
        <feFuncR type="linear" slope="${(filterContrast * filterBrightness).toFixed(3)}" intercept="${((1 - filterContrast) * 0.5 * filterBrightness).toFixed(3)}"/>
        <feFuncG type="linear" slope="${(filterContrast * filterBrightness).toFixed(3)}" intercept="${((1 - filterContrast) * 0.5 * filterBrightness).toFixed(3)}"/>
        <feFuncB type="linear" slope="${(filterContrast * filterBrightness).toFixed(3)}" intercept="${((1 - filterContrast) * 0.5 * filterBrightness).toFixed(3)}"/>
      </feComponentTransfer>` : ''}
    </filter>` : '';

  const imgFilter = hasFilter ? `filter="url(#${filterId})"` : '';
  const clipPathDef = buildClipPath(clipShape);
  const imgClip = clipShape !== 'none' ? 'clip-path="url(#imgClip)"' : '';

  // Zoom transform
  const zx = IMAGE_CX, zy = IMAGE_CY;
  const zoomTransform = zoomLevel > 1
    ? `transform="translate(${zx},${zy}) scale(${zoomLevel}) translate(${-zx},${-zy})"`
    : '';

  // Decorative border path around image area
  const borderPath = `M${IMAGE_X - 8},${IMAGE_Y - 8} L${IMAGE_X + IMAGE_W + 8},${IMAGE_Y - 8} L${IMAGE_X + IMAGE_W + 8},${IMAGE_Y + IMAGE_H + 8} L${IMAGE_X - 8},${IMAGE_Y + IMAGE_H + 8} Z`;

  // Corner ornament paths
  function corner(ox, oy, sx, sy) {
    return `M${ox},${oy + sy * 20} L${ox},${oy} L${ox + sx * 20},${oy}`;
  }
  const c1 = corner(IMAGE_X - 14, IMAGE_Y - 14,  1,  1);
  const c2 = corner(IMAGE_X + IMAGE_W + 14, IMAGE_Y - 14, -1,  1);
  const c3 = corner(IMAGE_X + IMAGE_W + 14, IMAGE_Y + IMAGE_H + 14, -1, -1);
  const c4 = corner(IMAGE_X - 14, IMAGE_Y + IMAGE_H + 14,  1, -1);

  // Label and annotation positions
  const labelPanel = { x: 310, y: 80, w: 220, h: 220 };

  svg.innerHTML = `
<defs>
  ${filterDef}
  ${clipPathDef}
  <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
    <polygon points="0 0, 8 3, 0 6" fill="#00d4ff"/>
  </marker>
</defs>

<!-- Background -->
<rect width="560" height="400" fill="#0a0a1a"/>

<!-- Grid lines (subtle) -->
<line x1="0" y1="200" x2="560" y2="200" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>
<line x1="280" y1="0" x2="280" y2="400" stroke="rgba(255,255,255,0.03)" stroke-width="1"/>

<!-- Decorative border (SVG vector — always crisp) -->
${showBorder ? `
<rect x="${IMAGE_X - 10}" y="${IMAGE_Y - 10}" width="${IMAGE_W + 20}" height="${IMAGE_H + 20}"
  rx="4" fill="none" stroke="rgba(0,212,255,0.3)" stroke-width="1" stroke-dasharray="4 4"/>
<rect x="${IMAGE_X - 5}" y="${IMAGE_Y - 5}" width="${IMAGE_W + 10}" height="${IMAGE_H + 10}"
  rx="2" fill="none" stroke="rgba(0,212,255,0.15)" stroke-width="0.5"/>
` : ''}

<!-- Embedded raster image -->
<g ${zoomTransform}>
  <image href="${RASTER_DATA_URL}"
    x="${IMAGE_X}" y="${IMAGE_Y}" width="${IMAGE_W}" height="${IMAGE_H}"
    preserveAspectRatio="xMidYMid slice"
    ${imgClip} ${imgFilter}/>
</g>

<!-- Corner ornaments (SVG vectors — stay crisp when zoomed) -->
${showOrnaments ? `
<path d="${c1}" fill="none" stroke="#00d4ff" stroke-width="2" stroke-linecap="round"/>
<path d="${c2}" fill="none" stroke="#00d4ff" stroke-width="2" stroke-linecap="round"/>
<path d="${c3}" fill="none" stroke="#00d4ff" stroke-width="2" stroke-linecap="round"/>
<path d="${c4}" fill="none" stroke="#00d4ff" stroke-width="2" stroke-linecap="round"/>
` : ''}

<!-- SVG Vector Overlay Panel -->
<rect x="${labelPanel.x}" y="${labelPanel.y}" width="${labelPanel.w}" height="${labelPanel.h}"
  rx="6" fill="rgba(10,10,26,0.82)" stroke="rgba(0,212,255,0.2)" stroke-width="1"/>

<!-- Panel title -->
<text x="${labelPanel.x + 12}" y="${labelPanel.y + 28}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="13" font-weight="700"
  fill="#00d4ff">SVG Overlay Panel</text>
<line x1="${labelPanel.x + 12}" y1="${labelPanel.y + 36}" x2="${labelPanel.x + labelPanel.w - 12}" y2="${labelPanel.y + 36}"
  stroke="rgba(0,212,255,0.3)" stroke-width="1"/>

${showLabels ? `
<!-- Labels pointing to image features -->
<text x="${labelPanel.x + 12}" y="${labelPanel.y + 60}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="10" fill="rgba(255,255,255,0.7)">
  Elements in this SVG:
</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 80}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#c792ea">raster</text>
<text x="${labelPanel.x + 65}" y="${labelPanel.y + 80}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">128x128 PNG (base64)</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 98}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#80cbc4">&lt;image&gt;</text>
<text x="${labelPanel.x + 65}" y="${labelPanel.y + 98}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">embeds the raster</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 116}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#80cbc4">&lt;clipPath&gt;</text>
<text x="${labelPanel.x + 75}" y="${labelPanel.y + 116}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">clips to shape</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 134}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#80cbc4">&lt;filter&gt;</text>
<text x="${labelPanel.x + 65}" y="${labelPanel.y + 134}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">blur/sepia/contrast</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 152}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#80cbc4">&lt;text&gt;</text>
<text x="${labelPanel.x + 55}" y="${labelPanel.y + 152}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">crisp at any scale</text>

<text x="${labelPanel.x + 18}" y="${labelPanel.y + 170}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9" fill="#80cbc4">&lt;path&gt;</text>
<text x="${labelPanel.x + 55}" y="${labelPanel.y + 170}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="9" fill="rgba(255,255,255,0.55)">vector arrows &amp; borders</text>
` : `
<text x="${labelPanel.x + 12}" y="${labelPanel.y + 80}"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="10" fill="rgba(255,255,255,0.35)"
  font-style="italic">(labels hidden)</text>
`}

${showArrows ? `
<!-- Arrows from panel to image features (pure SVG paths) -->
<line x1="${labelPanel.x}" y1="${labelPanel.y + 115}"
  x2="${IMAGE_X + IMAGE_W + 12}" y2="${IMAGE_CY - 20}"
  stroke="#00d4ff" stroke-width="1" stroke-dasharray="3 2"
  marker-end="url(#arrowhead)"/>
<line x1="${labelPanel.x}" y1="${labelPanel.y + 170}"
  x2="${IMAGE_X + IMAGE_W + 12}" y2="${IMAGE_CY + 60}"
  stroke="#00d4ff" stroke-width="1" stroke-dasharray="3 2"
  marker-end="url(#arrowhead)"/>
` : ''}

<!-- Zoom indicator badge (vector) -->
<rect x="${IMAGE_X + IMAGE_W - 48}" y="${IMAGE_Y + IMAGE_H - 26}" width="50" height="20"
  rx="3" fill="rgba(0,0,0,0.7)" stroke="rgba(0,212,255,0.4)" stroke-width="1"/>
<text x="${IMAGE_X + IMAGE_W - 23}" y="${IMAGE_Y + IMAGE_H - 13}"
  font-family="'Cascadia Code','Fira Code',monospace" font-size="9.5" fill="#00d4ff"
  text-anchor="middle">${zoomLevel.toFixed(1)}x</text>

<!-- Bottom caption (always crisp) -->
<text x="280" y="385"
  font-family="'Segoe UI', system-ui, sans-serif" font-size="10"
  fill="rgba(255,255,255,0.3)" text-anchor="middle">
  Raster image: pixelates on zoom · SVG overlays: infinitely crisp
</text>
`;
}

// ─── Controls wiring ──────────────────────────────────────────────────────
document.querySelectorAll('#shape-buttons button').forEach(btn => {
  btn.addEventListener('click', () => {
    clipShape = btn.dataset.shape;
    document.querySelectorAll('#shape-buttons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

function wireToggle(id, setter) {
  document.getElementById(id).addEventListener('change', (e) => {
    setter(e.target.checked);
    render();
  });
}
wireToggle('tog-labels', v => showLabels = v);
wireToggle('tog-arrows', v => showArrows = v);
wireToggle('tog-border', v => showBorder = v);
wireToggle('tog-ornaments', v => showOrnaments = v);

function wireSlider(id, valId, setter, fmt) {
  const input = document.getElementById(id);
  const display = document.getElementById(valId);
  input.addEventListener('input', () => {
    const val = parseFloat(input.value);
    setter(val);
    display.textContent = fmt(val);
    render();
  });
}

wireSlider('f-blur', 'f-blur-val', v => filterBlur = v, v => v.toFixed(2));
wireSlider('f-sepia', 'f-sepia-val', v => filterSepia = v, v => Math.round(v) + '%');
wireSlider('f-contrast', 'f-contrast-val', v => filterContrast = v, v => v.toFixed(2));
wireSlider('f-brightness', 'f-brightness-val', v => filterBrightness = v, v => v.toFixed(2));
wireSlider('f-saturate', 'f-saturate-val', v => filterSaturate = v, v => v.toFixed(2));

const zoomSlider = document.getElementById('zoom-slider');
const zoomValEl = document.getElementById('zoom-val');
const zoomLabel = document.getElementById('zoom-label');
zoomSlider.addEventListener('input', () => {
  zoomLevel = parseFloat(zoomSlider.value);
  zoomValEl.textContent = zoomLevel.toFixed(1) + 'x';
  zoomLabel.textContent = zoomLevel.toFixed(1) + 'x';
  render();
});

// ─── Init ─────────────────────────────────────────────────────────────────
render();

initDemo({
  onSkinChange() {},
  onCodeUpdate() {},
});
