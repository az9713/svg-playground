import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ---------------------------------------------------------------------------
// Simplified world region data
// Each path uses a crude but recognisable outline on a 900×500 canvas
// Coordinates are hand-crafted simplified polygons (not geodetically accurate)
// ---------------------------------------------------------------------------
const REGIONS = [
  {
    id: 'north-america',
    name: 'North America',
    labelX: 190, labelY: 175,
    population: 592,   // millions
    area: 24709000,    // km²
    gdp: 28.5,         // trillion USD
    d: 'M 75 60 L 130 50 L 200 55 L 260 60 L 290 80 L 310 110 L 305 140 L 280 160 L 270 185 L 250 200 L 235 215 L 215 210 L 200 230 L 185 225 L 175 240 L 160 235 L 150 220 L 140 205 L 125 200 L 115 185 L 100 175 L 85 160 L 70 145 L 60 120 L 65 90 Z',
  },
  {
    id: 'south-america',
    name: 'South America',
    labelX: 215, labelY: 350,
    population: 434,
    area: 17840000,
    gdp: 3.8,
    d: 'M 190 255 L 225 245 L 255 255 L 270 275 L 275 305 L 270 335 L 260 365 L 245 395 L 225 415 L 200 420 L 180 405 L 165 380 L 160 350 L 165 320 L 170 295 L 178 270 Z',
  },
  {
    id: 'europe',
    name: 'Europe',
    labelX: 440, labelY: 135,
    population: 748,
    area: 10530000,
    gdp: 19.8,
    d: 'M 380 65 L 420 60 L 460 65 L 490 70 L 505 85 L 510 100 L 500 115 L 490 125 L 480 140 L 470 150 L 455 155 L 440 152 L 425 155 L 410 150 L 400 140 L 390 130 L 382 115 L 375 100 L 375 82 Z',
  },
  {
    id: 'africa',
    name: 'Africa',
    labelX: 448, labelY: 310,
    population: 1460,
    area: 30370000,
    gdp: 2.9,
    d: 'M 390 170 L 430 160 L 475 165 L 505 180 L 520 210 L 525 245 L 520 280 L 510 315 L 495 345 L 475 370 L 455 385 L 435 385 L 415 370 L 400 345 L 388 315 L 382 280 L 380 245 L 382 210 L 385 185 Z',
  },
  {
    id: 'russia',
    name: 'Russia',
    labelX: 590, labelY: 95,
    population: 145,
    area: 17098000,
    gdp: 2.2,
    d: 'M 510 50 L 580 45 L 650 48 L 720 52 L 790 55 L 830 65 L 845 80 L 835 95 L 810 105 L 775 110 L 740 115 L 700 118 L 660 120 L 620 122 L 585 118 L 555 112 L 530 105 L 515 90 L 508 72 Z',
  },
  {
    id: 'middle-east',
    name: 'Middle East',
    labelX: 545, labelY: 210,
    population: 370,
    area: 7200000,
    gdp: 3.2,
    d: 'M 510 155 L 545 150 L 580 155 L 600 170 L 608 190 L 605 215 L 590 235 L 570 248 L 548 250 L 525 245 L 510 230 L 505 210 L 506 185 Z',
  },
  {
    id: 'south-asia',
    name: 'South Asia',
    labelX: 635, labelY: 235,
    population: 1960,
    area: 5130000,
    gdp: 4.1,
    d: 'M 610 165 L 650 160 L 685 165 L 710 180 L 720 200 L 715 225 L 700 248 L 680 265 L 658 272 L 635 270 L 616 258 L 607 238 L 606 215 L 608 192 Z',
  },
  {
    id: 'east-asia',
    name: 'East Asia',
    labelX: 730, labelY: 185,
    population: 1670,
    area: 11840000,
    gdp: 22.1,
    d: 'M 720 115 L 770 110 L 815 115 L 845 130 L 850 155 L 840 178 L 820 198 L 795 212 L 768 218 L 742 215 L 720 205 L 706 188 L 704 165 L 710 142 Z',
  },
  {
    id: 'southeast-asia',
    name: 'Southeast Asia',
    labelX: 750, labelY: 280,
    population: 680,
    area: 4490000,
    gdp: 3.5,
    d: 'M 720 225 L 760 220 L 800 228 L 820 245 L 825 268 L 815 290 L 795 305 L 770 312 L 745 308 L 725 295 L 716 275 L 716 252 Z',
  },
  {
    id: 'central-asia',
    name: 'Central Asia',
    labelX: 615, labelY: 148,
    population: 75,
    area: 5900000,
    gdp: 0.5,
    d: 'M 555 115 L 610 110 L 660 112 L 700 118 L 718 135 L 720 155 L 712 168 L 688 172 L 655 168 L 618 165 L 590 162 L 565 155 L 550 140 L 548 125 Z',
  },
  {
    id: 'australia',
    name: 'Australia & Oceania',
    labelX: 775, labelY: 385,
    population: 45,
    area: 8526000,
    gdp: 1.6,
    d: 'M 720 330 L 770 320 L 820 325 L 855 340 L 865 365 L 858 390 L 840 410 L 810 420 L 778 420 L 748 410 L 728 390 L 718 365 L 718 345 Z',
  },
  {
    id: 'caribbean-central',
    name: 'Central America & Caribbean',
    labelX: 200, labelY: 262,
    population: 82,
    area: 745000,
    gdp: 0.8,
    d: 'M 195 245 L 215 240 L 235 245 L 248 258 L 248 272 L 235 280 L 215 282 L 198 275 L 192 262 Z',
  },
];

// ---------------------------------------------------------------------------
// Color scales
// ---------------------------------------------------------------------------
const COLOR_FIELDS = {
  population: {
    label: 'Population (millions)',
    get: r => r.population,
    fmt: v => `${v.toLocaleString()}M`,
    tickFmt: (min, max) => [
      `${min}M`, `${Math.round((min + max) / 2)}M`, `${max}M`
    ],
  },
  area: {
    label: 'Area (thousand km²)',
    get: r => r.area,
    fmt: v => `${(v / 1000).toFixed(0)}k km²`,
    tickFmt: (min, max) => [
      `${(min/1e6).toFixed(1)}M`, `${((min+max)/2/1e6).toFixed(1)}M`, `${(max/1e6).toFixed(1)}M km²`
    ],
  },
  gdp: {
    label: 'GDP (trillion USD)',
    get: r => r.gdp,
    fmt: v => `$${v.toFixed(1)}T`,
    tickFmt: (min, max) => [
      `$${min}T`, `$${((min+max)/2).toFixed(1)}T`, `$${max}T`
    ],
  },
};

// Interpolate between two hex colors
function lerpColor(hex1, hex2, t) {
  const parse = h => [
    parseInt(h.slice(1,3), 16),
    parseInt(h.slice(3,5), 16),
    parseInt(h.slice(5,7), 16),
  ];
  const [r1,g1,b1] = parse(hex1);
  const [r2,g2,b2] = parse(hex2);
  const r = Math.round(r1 + (r2-r1)*t);
  const g = Math.round(g1 + (g2-g1)*t);
  const b = Math.round(b1 + (b2-b1)*t);
  return `rgb(${r},${g},${b})`;
}

const COLOR_LOW  = '#16213e';
const COLOR_HIGH = '#00d4ff';

// ---------------------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------------------
const mapSvg       = document.getElementById('map-svg');
const regionsLayer = document.getElementById('regions-layer');
const labelsLayer  = document.getElementById('labels-layer');
const tooltip      = document.getElementById('tooltip');
const ttName       = document.getElementById('tt-name');
const ttPop        = document.getElementById('tt-pop');
const ttArea       = document.getElementById('tt-area');
const ttGdp        = document.getElementById('tt-gdp');
const regionInfo   = document.getElementById('region-info');
const colorByEl    = document.getElementById('color-by');
const btnZoomIn    = document.getElementById('btn-zoom-in');
const btnZoomOut   = document.getElementById('btn-zoom-out');
const btnReset     = document.getElementById('btn-reset');
const legendTitle  = document.getElementById('legend-title');
const legendMin    = document.getElementById('legend-min');
const legendMid    = document.getElementById('legend-mid');
const legendMax    = document.getElementById('legend-max');

const SVG_NS = 'http://www.w3.org/2000/svg';

// ---------------------------------------------------------------------------
// ViewBox state & animation
// ---------------------------------------------------------------------------
const DEFAULT_VB = { x: 0, y: 0, w: 900, h: 500 };
let currentVB = { ...DEFAULT_VB };
let targetVB  = { ...DEFAULT_VB };
let animRaf   = null;

function setViewBox(vb, animate = true) {
  targetVB = { ...vb };
  if (!animate) {
    currentVB = { ...vb };
    applyViewBox();
    return;
  }
  if (animRaf) cancelAnimationFrame(animRaf);
  animateViewBox();
}

function animateViewBox() {
  const ease = 0.12;
  currentVB.x += (targetVB.x - currentVB.x) * ease;
  currentVB.y += (targetVB.y - currentVB.y) * ease;
  currentVB.w += (targetVB.w - currentVB.w) * ease;
  currentVB.h += (targetVB.h - currentVB.h) * ease;
  applyViewBox();

  const dx = Math.abs(targetVB.x - currentVB.x);
  const dy = Math.abs(targetVB.y - currentVB.y);
  const dw = Math.abs(targetVB.w - currentVB.w);
  if (dx > 0.1 || dy > 0.1 || dw > 0.5) {
    animRaf = requestAnimationFrame(animateViewBox);
  }
}

function applyViewBox() {
  mapSvg.setAttribute('viewBox',
    `${currentVB.x.toFixed(2)} ${currentVB.y.toFixed(2)} ${currentVB.w.toFixed(2)} ${currentVB.h.toFixed(2)}`
  );
}

// ---------------------------------------------------------------------------
// Render regions
// ---------------------------------------------------------------------------
let selectedRegion = null;
let colorField = 'population';

function getColorScale() {
  const field = COLOR_FIELDS[colorField];
  const values = REGIONS.map(r => field.get(r));
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { field, min, max };
}

function regionColor(region) {
  const { field, min, max } = getColorScale();
  const val = field.get(region);
  const t = max === min ? 0.5 : (val - min) / (max - min);
  return lerpColor(COLOR_LOW, COLOR_HIGH, Math.pow(t, 0.5));
}

function renderRegions() {
  regionsLayer.innerHTML = '';
  labelsLayer.innerHTML  = '';

  for (const region of REGIONS) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', region.d);
    path.setAttribute('fill', regionColor(region));
    path.setAttribute('class', 'region');
    path.setAttribute('data-country', region.id);
    if (selectedRegion === region.id) path.classList.add('selected');

    path.addEventListener('mouseenter', (e) => showTooltip(e, region));
    path.addEventListener('mousemove',  (e) => moveTooltip(e));
    path.addEventListener('mouseleave', hideTooltip);
    path.addEventListener('click',      ()  => zoomToRegion(region));

    regionsLayer.appendChild(path);

    // Label
    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', String(region.labelX));
    label.setAttribute('y', String(region.labelY));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'middle');
    label.setAttribute('font-size', '9');
    label.setAttribute('font-weight', '600');
    label.setAttribute('fill', 'rgba(255,255,255,0.75)');
    label.setAttribute('font-family', 'Segoe UI, system-ui, sans-serif');
    label.setAttribute('pointer-events', 'none');
    label.textContent = region.name;
    labelsLayer.appendChild(label);
  }

  updateLegend();
}

function updateLegend() {
  const { field, min, max } = getColorScale();
  legendTitle.textContent = field.label + ':';
  const ticks = field.tickFmt(min, max);
  legendMin.textContent = ticks[0];
  legendMid.textContent = ticks[1];
  legendMax.textContent = ticks[2];
}

// ---------------------------------------------------------------------------
// Zoom to region
// ---------------------------------------------------------------------------
function zoomToRegion(region) {
  selectedRegion = selectedRegion === region.id ? null : region.id;
  renderRegions();

  if (selectedRegion === null) {
    setViewBox(DEFAULT_VB);
    return;
  }

  // Parse the region path to find bounding box
  const tempPath = document.createElementNS(SVG_NS, 'path');
  tempPath.setAttribute('d', region.d);
  mapSvg.appendChild(tempPath);
  const bb = tempPath.getBBox();
  mapSvg.removeChild(tempPath);

  const pad = 40;
  const newW = (bb.width  + pad * 2);
  const newH = newW * (500 / 900);
  const cx   = bb.x + bb.width  / 2;
  const cy   = bb.y + bb.height / 2;

  setViewBox({
    x: cx - newW / 2,
    y: cy - newH / 2,
    w: newW,
    h: newH,
  });

  // Show in region info panel
  showRegionInfo(region);
}

// ---------------------------------------------------------------------------
// Region info panel
// ---------------------------------------------------------------------------
function showRegionInfo(region) {
  regionInfo.innerHTML = `
    <div class="ri-name">${region.name}</div>
    <div class="ri-row">Population: <strong>${region.population.toLocaleString()}M</strong></div>
    <div class="ri-row">Area: <strong>${(region.area / 1000).toFixed(0)}k km²</strong></div>
    <div class="ri-row">GDP: <strong>$${region.gdp.toFixed(1)} trillion</strong></div>
    <div class="ri-row" style="margin-top:0.35rem;font-size:0.74rem;color:var(--text-muted)">
      Click again to reset zoom
    </div>`;
}

// ---------------------------------------------------------------------------
// Tooltip
// ---------------------------------------------------------------------------
function showTooltip(e, region) {
  ttName.textContent = region.name;
  ttPop.textContent  = `${region.population.toLocaleString()}M`;
  ttArea.textContent = `${(region.area / 1000).toFixed(0)}k km²`;
  ttGdp.textContent  = `$${region.gdp.toFixed(1)}T`;
  tooltip.style.display = 'block';
  moveTooltip(e);
}

function moveTooltip(e) {
  const pad = 14;
  let left = e.clientX + pad;
  let top  = e.clientY + pad;
  if (left + 180 > window.innerWidth)  left = e.clientX - 180 - pad;
  if (top  + 120 > window.innerHeight) top  = e.clientY - 120 - pad;
  tooltip.style.left = `${left}px`;
  tooltip.style.top  = `${top}px`;
}

function hideTooltip() {
  tooltip.style.display = 'none';
}

// ---------------------------------------------------------------------------
// Pan & zoom with mouse/scroll
// ---------------------------------------------------------------------------
let isPanning = false;
let panStart  = { x: 0, y: 0 };
let panVBStart = { ...DEFAULT_VB };

mapSvg.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  isPanning   = true;
  panStart    = { x: e.clientX, y: e.clientY };
  panVBStart  = { ...targetVB };
});

window.addEventListener('mouseup', () => { isPanning = false; });

window.addEventListener('mousemove', (e) => {
  if (!isPanning) return;
  const rect  = mapSvg.getBoundingClientRect();
  const scaleX = targetVB.w / rect.width;
  const scaleY = targetVB.h / rect.height;
  const dx = (e.clientX - panStart.x) * scaleX;
  const dy = (e.clientY - panStart.y) * scaleY;
  setViewBox({
    x: panVBStart.x - dx,
    y: panVBStart.y - dy,
    w: panVBStart.w,
    h: panVBStart.h,
  }, false);
});

mapSvg.addEventListener('wheel', (e) => {
  e.preventDefault();
  const factor = e.deltaY > 0 ? 1.12 : 0.88;
  const rect   = mapSvg.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width)  * targetVB.w + targetVB.x;
  const my = ((e.clientY - rect.top)  / rect.height) * targetVB.h + targetVB.y;
  const newW = Math.max(80, Math.min(1200, targetVB.w * factor));
  const newH = newW * (500 / 900);
  setViewBox({
    x: mx - (mx - targetVB.x) * (newW / targetVB.w),
    y: my - (my - targetVB.y) * (newH / targetVB.h),
    w: newW,
    h: newH,
  }, false);
}, { passive: false });

// ---------------------------------------------------------------------------
// Button controls
// ---------------------------------------------------------------------------
btnZoomIn.addEventListener('click', () => {
  const cx = targetVB.x + targetVB.w / 2;
  const cy = targetVB.y + targetVB.h / 2;
  const newW = targetVB.w * 0.7;
  const newH = newW * (500 / 900);
  setViewBox({ x: cx - newW/2, y: cy - newH/2, w: newW, h: newH });
});

btnZoomOut.addEventListener('click', () => {
  const cx = targetVB.x + targetVB.w / 2;
  const cy = targetVB.y + targetVB.h / 2;
  const newW = Math.min(1200, targetVB.w * 1.4);
  const newH = newW * (500 / 900);
  setViewBox({ x: cx - newW/2, y: cy - newH/2, w: newW, h: newH });
});

btnReset.addEventListener('click', () => {
  selectedRegion = null;
  renderRegions();
  setViewBox(DEFAULT_VB);
  regionInfo.innerHTML = `
    <div class="ri-name">Hover a region</div>
    <div class="ri-row" style="color:var(--text-muted);font-style:italic">
      Click to zoom into that region
    </div>`;
});

colorByEl.addEventListener('change', () => {
  colorField = colorByEl.value;
  renderRegions();
});

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------
renderRegions();
applyViewBox();
