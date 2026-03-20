import { initDemo } from '../../shared/demo-contract.js';

// ── Constants ────────────────────────────────────────────────────────────────

/**
 * The canvas is rasterized at this pixel resolution, then CSS-scaled up to
 * DISPLAY_SIZE. Keeping it low deliberately simulates a real PNG captured at
 * a fixed resolution — at 1× zoom it looks fine; at higher zoom the pixel
 * grid becomes glaringly visible.
 */
const RASTER_SIZE = 80;   // internal canvas resolution (the "PNG" resolution)
const DISPLAY_SIZE = 200; // CSS size both panels use at 1× zoom

/** Zoom level at which we start calling the raster result "Pixelated" */
const PIXELATED_THRESHOLD = 2.5;

// ── Element refs ─────────────────────────────────────────────────────────────

const slider       = document.getElementById('zoom-slider');
const zoomValueEl  = document.getElementById('zoom-value');
const svgWrapper   = document.getElementById('svg-wrapper');
const canvas       = document.getElementById('raster-canvas');
const readout      = document.getElementById('readout');
const pixelHint    = document.getElementById('pixel-hint');
const rasterBadge  = document.getElementById('raster-badge');
const svgBadge     = document.getElementById('svg-badge');

// ── Canvas setup ─────────────────────────────────────────────────────────────

/**
 * Set the canvas's *intrinsic* pixel dimensions to RASTER_SIZE.
 * The CSS width/height stays at DISPLAY_SIZE, so the browser must upscale
 * (with pixelated rendering) every time the zoom level increases.
 */
canvas.width  = RASTER_SIZE;
canvas.height = RASTER_SIZE;
canvas.style.width  = `${DISPLAY_SIZE}px`;
canvas.style.height = `${DISPLAY_SIZE}px`;

// ── Draw the graphic onto the canvas ─────────────────────────────────────────

/**
 * Draws the same starburst composition onto a 2D canvas context.
 * The context is sized RASTER_SIZE × RASTER_SIZE, so all coordinates are
 * scaled down by RASTER_SIZE/200 relative to the SVG viewBox (-100 to 100).
 *
 * We deliberately do NOT draw at high DPR — the whole point is to have a
 * fixed, low-resolution raster that falls apart when scaled up.
 */
function drawRaster() {
  const ctx = canvas.getContext('2d');
  const S = RASTER_SIZE;

  // Map SVG viewBox coordinates (−100..100) → canvas pixel space (0..S)
  // cx = (svgX + 100) / 200 * S
  function x(svgX) { return (svgX + 100) / 200 * S; }
  function y(svgY) { return (svgY + 100) / 200 * S; }
  function r(svgR) { return svgR / 200 * S; }

  ctx.clearRect(0, 0, S, S);

  // ── Background circle ──────────────────────────────────────────────────────
  const bgGrad = ctx.createRadialGradient(x(0), y(0), 0, x(0), y(0), r(98));
  bgGrad.addColorStop(0,   '#1a1a4e');
  bgGrad.addColorStop(1,   '#0d0d1a');
  ctx.beginPath();
  ctx.arc(x(0), y(0), r(98), 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // ── Concentric rings ───────────────────────────────────────────────────────
  const ringRadii  = [90, 72, 54, 36];
  const ringOpacity = [0.3, 0.25, 0.2, 0.18];
  ringRadii.forEach((radius, i) => {
    ctx.beginPath();
    ctx.arc(x(0), y(0), r(radius), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0,212,255,${ringOpacity[i]})`;
    ctx.lineWidth = 0.4 * S / 200;
    ctx.stroke();
  });

  // ── Tick marks (every 30°) ─────────────────────────────────────────────────
  const cx = x(0), cy = y(0);
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg - 90) * Math.PI / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    ctx.beginPath();
    ctx.moveTo(cx + cos * r(90), cy + sin * r(90));
    ctx.lineTo(cx + cos * r(82), cy + sin * r(82));
    ctx.strokeStyle = 'rgba(0,212,255,0.45)';
    ctx.lineWidth = 0.8 * S / 200;
    ctx.stroke();
  }

  // ── Cross/diagonal fine lines ──────────────────────────────────────────────
  ctx.strokeStyle = 'rgba(255,170,0,0.5)';
  ctx.lineWidth = 0.3 * S / 200;
  [
    [x(-90), y(0),   x(90), y(0)],
    [x(0),   y(-90), x(0),  y(90)],
    [x(-63), y(-63), x(63), y(63)],
    [x(63),  y(-63), x(-63),y(63)],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // ── 8-point starburst ──────────────────────────────────────────────────────
  const starGrad = ctx.createLinearGradient(x(-78), y(-78), x(78), y(78));
  starGrad.addColorStop(0,    '#ffe066');
  starGrad.addColorStop(0.5,  '#ffaa00');
  starGrad.addColorStop(1,    '#ff6600');

  // Draw a single spike: tip at (tx,ty), base-left (lx,ly), waist (wx,wy), base-right (rx,ry)
  function spike(tx, ty, lx, ly, wx, wy, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(x(tx), y(ty));
    ctx.lineTo(x(lx), y(ly));
    ctx.lineTo(x(wx), y(wy));
    ctx.lineTo(x(rx), y(ry));
    ctx.closePath();
    ctx.fillStyle = starGrad;
    ctx.globalAlpha = 0.95;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Cardinal spikes
  spike(  0, -78,   8, -20,  0,  -8,  -8, -20);
  spike(  0,  78,   8,  20,  0,   8,  -8,  20);
  spike(-78,   0, -20,   8, -8,   0, -20,  -8);
  spike( 78,   0,  20,   8,  8,   0,  20,  -8);

  // Diagonal spikes
  ctx.globalAlpha = 0.7;
  spike(-55, -55,  -8, -12,   0, -18, -12,  -8);
  spike( 55, -55,   8, -12,   0, -18,  12,  -8);
  spike(-55,  55,  -8,  12,   0,  18, -12,   8);
  spike( 55,  55,   8,  12,   0,  18,  12,   8);
  ctx.globalAlpha = 1;

  // ── Hex accent dots ────────────────────────────────────────────────────────
  const hexDots = [
    [0, -42], [36, -21], [36, 21], [0, 42], [-36, 21], [-36, -21]
  ];
  hexDots.forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(x(dx), y(dy), r(2.2), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,212,255,0.6)';
    ctx.fill();
  });

  // ── Core circles ──────────────────────────────────────────────────────────
  ctx.beginPath();
  ctx.arc(x(0), y(0), r(16), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,212,255,0.18)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x(0), y(0), r(10), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,212,255,0.35)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x(0), y(0), r(5), 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();

  // ── "SVG" text label ───────────────────────────────────────────────────────
  // Font size scaled proportionally from SVG viewBox
  const fontSize = 14 * S / 200;
  ctx.font = `900 ${fontSize}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Cyan glow shadow (approximate the SVG filter)
  ctx.shadowColor   = '#00d4ff';
  ctx.shadowBlur    = 3 * S / 200;
  ctx.fillStyle     = '#00d4ff';
  ctx.letterSpacing = `${3 * S / 200}px`;
  ctx.fillText('SVG', x(0), y(72));
  ctx.shadowBlur    = 0;
}

// ── Zoom logic ────────────────────────────────────────────────────────────────

/**
 * Apply the current zoom level to both panels.
 *
 * SVG panel: CSS transform scale on the wrapper div — the browser re-renders
 *   the SVG at full quality at any scale because SVG is resolution-independent.
 *
 * Raster panel: CSS transform scale on the canvas element — the browser
 *   enlarges the fixed pixel grid, making individual pixels visible.
 *   `image-rendering: pixelated` prevents any smoothing, emphasising the
 *   block-pixel look that a real PNG would show.
 */
function applyZoom(zoom) {
  // Both wrappers scale identically — the difference is purely SVG vs raster
  svgWrapper.style.transform = `scale(${zoom})`;
  canvas.style.transform     = `scale(${zoom})`;

  // ── Update text elements ─────────────────────────────────────────────────
  zoomValueEl.textContent = `${zoom.toFixed(1)}×`;

  const isPixelated = zoom >= PIXELATED_THRESHOLD;

  // Pixel hint overlay on raster panel
  pixelHint.classList.toggle('visible', isPixelated);

  // Badges
  if (isPixelated) {
    rasterBadge.textContent = 'Pixelated ✗';
    rasterBadge.className   = 'badge badge-pixelated';
  } else {
    rasterBadge.textContent = 'Sharp ✓';
    rasterBadge.className   = 'badge badge-sharp';
  }

  // SVG badge is always sharp
  svgBadge.textContent = 'Sharp ✓';
  svgBadge.className   = 'badge badge-sharp';

  // ── Readout line ─────────────────────────────────────────────────────────
  const rasterStatus = isPixelated
    ? '<span class="blurry">Pixelated ✗</span>'
    : '<span class="sharp">Sharp ✓</span>';

  readout.innerHTML =
    `Zoom: <span class="zoom-n">${zoom.toFixed(1)}×</span>` +
    ` — SVG: <span class="sharp">Sharp ✓</span>` +
    ` | Raster: ${rasterStatus}`;
}

// ── Wire up slider ────────────────────────────────────────────────────────────

slider.addEventListener('input', () => {
  applyZoom(parseFloat(slider.value));
});

// ── Initialise ────────────────────────────────────────────────────────────────

// Draw the raster graphic once (it never needs to be redrawn — it's a fixed
// pixel grid that we scale up with CSS transforms)
drawRaster();

// Set initial zoom state
applyZoom(parseFloat(slider.value));

// Notify the shell that this demo is ready
initDemo({
  onSkinChange(_skin, variables) {
    // The demo uses CSS custom properties from demo-chrome.css.
    // applySkinVariables (called automatically by initDemo) updates :root,
    // so the SVG elements that reference var(--accent) etc. update for free.
    // The canvas graphic uses hard-coded colours matching the default skin,
    // so we redraw it when the skin changes.
    if (variables) drawRaster();
  },
});
