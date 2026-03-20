import { initDemo } from '../../shared/demo-contract.js';

// ── Constants ─────────────────────────────────────────────────────────────────

/**
 * The canvas rasterized at this fixed resolution then CSS-scaled to
 * DISPLAY_SIZE.  Deliberately low so pixel breakdown is visible early.
 */
const RASTER_SIZE  = 80;   // internal canvas resolution — the "PNG" resolution
const DISPLAY_SIZE = 80;   // CSS size both comparison panels use at 1× zoom

/** Zoom above which the raster is considered "pixelated" */
const PIXELATED_THRESHOLD = 2.0;

/** The five sizes used in the size showcase strip */
const SHOWCASE_SIZES = [32, 64, 128, 256, 512];

/** Device definitions for the device-frame section */
const DEVICES = [
  { key: 'phone',   label: 'Phone',   res: '375 × 812',  cssClass: 'device-phone',   iconSize: 32 },
  { key: 'tablet',  label: 'Tablet',  res: '768 × 1024', cssClass: 'device-tablet',  iconSize: 40 },
  { key: 'desktop', label: 'Desktop', res: '1920 × 1080', cssClass: 'device-desktop', iconSize: 56 },
  { key: '4k',      label: '4K',      res: '3840 × 2160', cssClass: 'device-4k',      iconSize: 64 },
];

/**
 * Raster asset variants a PNG icon must ship (keyed by minimum DPR they cover).
 * Densities above the threshold require that variant.
 */
const RASTER_VARIANTS = [
  { label: 'icon.png    (1×)',  minDpr: 1 },
  { label: 'icon@2x.png (2×)', minDpr: 2 },
  { label: 'icon@3x.png (3×)', minDpr: 3 },
  { label: 'icon@4x.png (4×)', minDpr: 4 },
];

// ── SVG source string ─────────────────────────────────────────────────────────

/**
 * Returns the inner SVG markup (without the outer <svg> wrapper) that describes
 * the icon.  Caller supplies the width/height attributes so the same content
 * can be embedded at any size.
 *
 * The graphic is a circular badge with a thin-stroke arc ring, cross-hair
 * guide lines, "SVG" text and decorative tick marks — exactly the kind of
 * detail that shows up crisp in vector form and blocky in raster form.
 */
function buildSvg(size, idSuffix = '') {
  // Unique gradient/filter ids per instance so multiple SVGs on the page
  // don't share defs (which would cause rendering glitches).
  const bg   = `bgG${idSuffix}`;
  const arc  = `arcG${idSuffix}`;
  const shin = `shineG${idSuffix}`;
  const glow = `glowF${idSuffix}`;

  return `<svg
    viewBox="0 0 120 120"
    xmlns="http://www.w3.org/2000/svg"
    width="${size}"
    height="${size}"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="${bg}" cx="50%" cy="50%" r="50%">
        <stop offset="0%"   stop-color="#1e1e4a"/>
        <stop offset="100%" stop-color="#0d0d1a"/>
      </radialGradient>
      <linearGradient id="${arc}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%"   stop-color="#00d4ff"/>
        <stop offset="100%" stop-color="#0088cc"/>
      </linearGradient>
      <linearGradient id="${shin}" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%"   stop-color="#ffffff" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
      <filter id="${glow}" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>

    <circle cx="60" cy="60" r="58" fill="url(#${bg})"/>

    <circle cx="60" cy="60" r="54" fill="none" stroke="#00d4ff" stroke-width="0.4" opacity="0.25"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="#00d4ff" stroke-width="0.3" opacity="0.18"/>
    <circle cx="60" cy="60" r="38" fill="none" stroke="#00d4ff" stroke-width="0.25" opacity="0.15"/>

    <g stroke="#00d4ff" stroke-width="0.8" opacity="0.4">
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(0,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(45,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(90,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(135,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(180,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(225,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(270,60,60)"/>
      <line x1="60" y1="6" x2="60" y2="12" transform="rotate(315,60,60)"/>
    </g>

    <path
      d="M 60 16 A 44 44 0 1 1 16 60"
      fill="none"
      stroke="url(#${arc})"
      stroke-width="5"
      stroke-linecap="round"
      filter="url(#${glow})"
    />

    <line x1="60" y1="20" x2="60" y2="100" stroke="#00d4ff" stroke-width="0.35" opacity="0.3"/>
    <line x1="20" y1="60" x2="100" y2="60"  stroke="#00d4ff" stroke-width="0.35" opacity="0.3"/>
    <line x1="30" y1="30" x2="90"  y2="90"  stroke="#00d4ff" stroke-width="0.25" opacity="0.2"/>
    <line x1="90" y1="30" x2="30"  y2="90"  stroke="#00d4ff" stroke-width="0.25" opacity="0.2"/>

    <text
      x="60" y="60"
      text-anchor="middle"
      dominant-baseline="central"
      font-family="'Segoe UI', system-ui, sans-serif"
      font-size="28"
      font-weight="900"
      fill="#00d4ff"
      filter="url(#${glow})"
      letter-spacing="-1"
    >SVG</text>

    <text
      x="60" y="84"
      text-anchor="middle"
      dominant-baseline="central"
      font-family="'Segoe UI', system-ui, sans-serif"
      font-size="6.5"
      font-weight="600"
      fill="#00d4ff"
      opacity="0.6"
      letter-spacing="1.5"
    >VECTOR</text>

    <ellipse cx="60" cy="30" rx="30" ry="16" fill="url(#${shin})"/>
  </svg>`;
}

// ── Element refs ──────────────────────────────────────────────────────────────

const sizeStrip       = document.getElementById('size-strip');
const svgViewport     = document.getElementById('svg-viewport');
const rasterViewport  = document.getElementById('raster-viewport');
const canvas          = document.getElementById('raster-canvas');
const zoomSlider      = document.getElementById('zoom-slider');
const zoomValueEl     = document.getElementById('zoom-value');
const svgBadge        = document.getElementById('svg-badge');
const rasterBadge     = document.getElementById('raster-badge');
const pixelHint       = document.getElementById('pixel-hint');
const devicesRow      = document.getElementById('devices-row');
const densitySlider   = document.getElementById('density-slider');
const densityValueEl  = document.getElementById('density-value');
const rasterAssetList = document.getElementById('raster-asset-list');
const rZoom           = document.getElementById('r-zoom');
const rSvgStatus      = document.getElementById('r-svg-status');
const rRasterStatus   = document.getElementById('r-raster-status');
const rDensity        = document.getElementById('r-density');
const rAssets         = document.getElementById('r-assets');

// The live SVG element inside the compare viewport (already in the HTML)
const compareSvg = document.getElementById('demo-svg');

// ── Section 1: Size showcase strip ───────────────────────────────────────────

/**
 * Renders the same SVG at each size in SHOWCASE_SIZES side-by-side.
 * Each item shows the SVG rendered at the target size and a label
 * indicating how crisp it would be versus a same-size raster.
 */
function buildSizeStrip() {
  SHOWCASE_SIZES.forEach((size, i) => {
    const item = document.createElement('div');
    item.className = 'size-item';

    const box = document.createElement('div');
    box.className = 'svg-box';
    // Add 4px padding so the disc doesn't clip at the edges
    const padding = Math.max(4, Math.round(size * 0.06));
    box.style.width  = `${size + padding * 2}px`;
    box.style.height = `${size + padding * 2}px`;
    box.style.padding = `${padding}px`;
    box.innerHTML = buildSvg(size, `s${i}`);

    const lbl = document.createElement('div');
    lbl.className = 'size-label';
    lbl.innerHTML = `<strong>${size}px</strong>1 SVG file`;

    item.appendChild(box);
    item.appendChild(lbl);
    sizeStrip.appendChild(item);
  });
}

// ── Section 2: Canvas rasterization ──────────────────────────────────────────

/**
 * Draws the icon onto the canvas at RASTER_SIZE resolution.
 * The canvas is then CSS-sized to DISPLAY_SIZE and later CSS-transformed
 * by the zoom slider — exposing the block-pixel degradation.
 *
 * All coordinates map from the SVG viewBox (0 0 120 120) → canvas pixel space.
 */
function drawRaster() {
  const ctx = canvas.getContext('2d');
  const S = RASTER_SIZE;

  // Map viewBox (0..120) → canvas (0..S)
  function px(v) { return (v / 120) * S; }

  ctx.clearRect(0, 0, S, S);

  // ── Background disc ──────────────────────────────────────────────────────
  const bgG = ctx.createRadialGradient(px(60), px(60), 0, px(60), px(60), px(58));
  bgG.addColorStop(0, '#1e1e4a');
  bgG.addColorStop(1, '#0d0d1a');
  ctx.beginPath();
  ctx.arc(px(60), px(60), px(58), 0, Math.PI * 2);
  ctx.fillStyle = bgG;
  ctx.fill();

  // ── Concentric thin rings ────────────────────────────────────────────────
  [[54, 0.25], [46, 0.18], [38, 0.15]].forEach(([r, op]) => {
    ctx.beginPath();
    ctx.arc(px(60), px(60), px(r), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0,212,255,${op})`;
    ctx.lineWidth = px(0.4);
    ctx.stroke();
  });

  // ── Tick marks every 45° ─────────────────────────────────────────────────
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg - 90) * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(px(60) + Math.cos(rad) * px(54), px(60) + Math.sin(rad) * px(54));
    ctx.lineTo(px(60) + Math.cos(rad) * px(48), px(60) + Math.sin(rad) * px(48));
    ctx.strokeStyle = 'rgba(0,212,255,0.4)';
    ctx.lineWidth = px(0.8);
    ctx.stroke();
  }

  // ── Cross-hair guide lines ────────────────────────────────────────────────
  ctx.strokeStyle = 'rgba(0,212,255,0.3)';
  ctx.lineWidth = px(0.35);
  ctx.beginPath(); ctx.moveTo(px(60), px(20)); ctx.lineTo(px(60), px(100)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(20), px(60)); ctx.lineTo(px(100), px(60)); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,212,255,0.2)';
  ctx.lineWidth = px(0.25);
  ctx.beginPath(); ctx.moveTo(px(30), px(30)); ctx.lineTo(px(90), px(90)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px(90), px(30)); ctx.lineTo(px(30), px(90)); ctx.stroke();

  // ── Arc ring (approximated as a partial arc) ─────────────────────────────
  const arcG = ctx.createLinearGradient(px(16), px(16), px(104), px(104));
  arcG.addColorStop(0, '#00d4ff');
  arcG.addColorStop(1, '#0088cc');
  ctx.beginPath();
  ctx.arc(px(60), px(60), px(44), -Math.PI / 2, Math.PI, false);
  ctx.strokeStyle = arcG;
  ctx.lineWidth = px(5);
  ctx.lineCap = 'round';
  ctx.stroke();

  // ── "SVG" text ────────────────────────────────────────────────────────────
  const fontSize = px(28);
  ctx.font = `900 ${fontSize}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#00d4ff';
  ctx.shadowBlur  = px(3);
  ctx.fillStyle   = '#00d4ff';
  ctx.fillText('SVG', px(60), px(60));
  ctx.shadowBlur  = 0;

  // ── Sub-label "VECTOR" ────────────────────────────────────────────────────
  ctx.font = `600 ${px(6.5)}px 'Segoe UI', system-ui, sans-serif`;
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = '#00d4ff';
  ctx.fillText('VECTOR', px(60), px(84));
  ctx.globalAlpha = 1;

  // ── Shine ellipse (rough approximation) ──────────────────────────────────
  const shineG = ctx.createLinearGradient(px(60), px(22), px(60), px(38));
  shineG.addColorStop(0, 'rgba(255,255,255,0.18)');
  shineG.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  ctx.translate(px(60), px(30));
  ctx.scale(1, px(16) / px(30));
  ctx.beginPath();
  ctx.arc(0, 0, px(30), 0, Math.PI * 2);
  ctx.restore();
  ctx.fillStyle = shineG;
  ctx.fill();
}

// Configure canvas intrinsic size once; CSS size is set in HTML/CSS
canvas.width  = RASTER_SIZE;
canvas.height = RASTER_SIZE;
canvas.style.width  = `${DISPLAY_SIZE}px`;
canvas.style.height = `${DISPLAY_SIZE}px`;
canvas.style.imageRendering = 'pixelated';

drawRaster();

// ── Section 2: Zoom logic ─────────────────────────────────────────────────────

/**
 * Applies the zoom level to both compare viewports.
 *
 * SVG: The browser re-rasterizes the vector math at the new scale — always sharp.
 * Canvas: CSS enlarges the fixed pixel grid — degradation is proportional to zoom.
 */
function applyZoom(zoom) {
  const scale = `scale(${zoom})`;

  // Scale the SVG inside its viewport
  compareSvg.style.transform = scale;

  // Scale the raster canvas inside its viewport
  canvas.style.transform = scale;

  // Determine quality state
  const pixelated = zoom >= PIXELATED_THRESHOLD;

  // Update zoom display
  zoomValueEl.textContent = `${zoom.toFixed(1)}×`;

  // Update badges
  svgBadge.textContent  = 'Sharp';
  svgBadge.className    = 'badge badge-sharp';

  if (pixelated) {
    rasterBadge.textContent = 'Pixelated';
    rasterBadge.className   = 'badge badge-pixelated';
  } else {
    rasterBadge.textContent = 'Sharp';
    rasterBadge.className   = 'badge badge-sharp';
  }

  // Show / hide pixel degradation hint
  pixelHint.classList.toggle('visible', pixelated);

  // Update readout
  rZoom.textContent        = `${zoom.toFixed(1)}×`;
  rSvgStatus.textContent   = 'Sharp';
  rSvgStatus.className     = 'hi';
  rRasterStatus.textContent = pixelated ? 'Pixelated' : 'Sharp';
  rRasterStatus.className   = pixelated ? 'bad' : 'hi';
}

zoomSlider.addEventListener('input', () => {
  applyZoom(parseFloat(zoomSlider.value));
});

// ── Section 3: Device frames ──────────────────────────────────────────────────

/**
 * Builds the device simulation frames.  Each frame holds the same SVG
 * scaled to an icon size appropriate for that device type.
 * The frames themselves are CSS-scaled representations of the physical
 * device viewport proportions.
 */
function buildDeviceFrames() {
  DEVICES.forEach((dev, i) => {
    const frame = document.createElement('div');
    frame.className = `device-frame ${dev.cssClass}`;

    const screen = document.createElement('div');
    screen.className = 'device-screen';

    // Inject SVG at the appropriate icon size for that device
    screen.innerHTML = buildSvg(dev.iconSize, `dev${i}`);

    // Crisp green dot to reinforce "it works perfectly here"
    const dot = document.createElement('div');
    dot.className = 'crisp-dot';
    screen.appendChild(dot);

    const lbl = document.createElement('div');
    lbl.className = 'device-label';
    lbl.innerHTML = `<strong>${dev.label}</strong>${dev.res}`;

    frame.appendChild(screen);
    frame.appendChild(lbl);
    devicesRow.appendChild(frame);
  });
}

// ── Section 4: Pixel density logic ───────────────────────────────────────────

/**
 * Builds the raster asset list items from RASTER_VARIANTS.
 * Returns the li elements so updateDensity can toggle their state.
 */
function buildAssetList() {
  return RASTER_VARIANTS.map((variant) => {
    const li = document.createElement('li');
    const dot = document.createElement('span');
    dot.className = 'dot';
    li.appendChild(dot);
    li.appendChild(document.createTextNode(variant.label));
    rasterAssetList.appendChild(li);
    return { li, minDpr: variant.minDpr };
  });
}

const assetItems = buildAssetList();

/**
 * Updates the asset table to reflect which PNG variants are required
 * at the current pixel density.  A variant is "needed" if its minimum DPR
 * is <= the current density setting.
 */
function updateDensity(dpr) {
  const needed = assetItems.filter(item => item.minDpr <= dpr);
  const count  = needed.length;

  assetItems.forEach(({ li, minDpr }) => {
    if (minDpr <= dpr) {
      li.className = 'needed';
    } else {
      li.className = 'not-needed';
    }
  });

  densityValueEl.textContent = `${dpr}×`;
  rDensity.textContent       = `${dpr}×`;
  rAssets.textContent        = count;
}

densitySlider.addEventListener('input', () => {
  updateDensity(parseFloat(densitySlider.value));
});

// ── Initialise ────────────────────────────────────────────────────────────────

buildSizeStrip();
buildDeviceFrames();
applyZoom(parseFloat(zoomSlider.value));
updateDensity(parseFloat(densitySlider.value));

initDemo({
  onSkinChange(_skin, variables) {
    // CSS custom properties are applied automatically by initDemo.
    // Redraw the canvas because it uses hard-coded colours.
    if (variables) drawRaster();
  },
});
