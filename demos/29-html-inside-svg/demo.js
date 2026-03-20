import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ── Live clock ────────────────────────────────────────────────────────────────

const clockTime = document.getElementById('clock-time');
const clockDate = document.getElementById('clock-date');

const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function updateClock() {
  const now = new Date();
  const h  = now.getHours().toString().padStart(2, '0');
  const m  = now.getMinutes().toString().padStart(2, '0');
  const s  = now.getSeconds().toString().padStart(2, '0');
  clockTime.textContent = `${h}:${m}:${s}`;
  clockDate.textContent = `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;
}

updateClock();
setInterval(updateClock, 1000);

// ── SVG orbit animation (native SVG element next to foreignObject) ────────────

const orbitDot = document.getElementById('orbit-dot');
const orbitCX  = 750;
const orbitCY  = 420;
const orbitR   = 50;
let orbitAngle = 0;

function animateOrbit() {
  orbitAngle += 1.2;
  const rad = (orbitAngle * Math.PI) / 180;
  const x = orbitCX + Math.cos(rad) * orbitR;
  const y = orbitCY + Math.sin(rad) * orbitR;
  orbitDot.setAttribute('cx', x.toFixed(2));
  orbitDot.setAttribute('cy', y.toFixed(2));
  requestAnimationFrame(animateOrbit);
}
animateOrbit();

// ── Form submission → updates SVG text ───────────────────────────────────────

const foSubmit = document.getElementById('fo-submit');
const foResult = document.getElementById('fo-result');
const foName   = document.getElementById('fo-name');
const foShape  = document.getElementById('fo-shape');
const foTheme  = document.getElementById('fo-theme');

// Store the response text element reference
let responseTextEl = null;

foSubmit.addEventListener('click', () => {
  const name  = foName.value.trim() || 'Anonymous';
  const shape = foShape.value;
  const color = foTheme.value;

  foResult.textContent = `${name} loves ${shape}!`;
  foResult.style.color = color;

  // Update the SVG scene: change a frame's stroke color
  const frame1 = document.getElementById('fo-frame-1');
  if (frame1) {
    frame1.setAttribute('stroke', color);
  }

  // Add or update a response text in the SVG
  const svg = document.getElementById('main-svg');
  if (responseTextEl) {
    responseTextEl.textContent = `${name} says hi from HTML!`;
    responseTextEl.setAttribute('fill', color);
  } else {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    responseTextEl = document.createElementNS(SVG_NS, 'text');
    responseTextEl.setAttribute('x', '150');
    responseTextEl.setAttribute('y', '540');
    responseTextEl.setAttribute('text-anchor', 'middle');
    responseTextEl.setAttribute('font-size', '13');
    responseTextEl.setAttribute('font-family', 'system-ui');
    responseTextEl.setAttribute('fill', color);
    responseTextEl.textContent = `${name} says hi from HTML!`;
    svg.appendChild(responseTextEl);
  }
});

// ── Resize controls for foreignObject regions ─────────────────────────────────

function bindResize(inputId, valId, applyFn) {
  const input = document.getElementById(inputId);
  const val   = document.getElementById(valId);
  if (!input || !val) return;
  input.addEventListener('input', () => {
    val.textContent = input.value;
    applyFn(Number(input.value));
  });
}

// fo1 (form): width and height
bindResize('fo1-w', 'fo1-w-val', (w) => {
  const fo = document.getElementById('fo1');
  if (!fo) return;
  fo.setAttribute('width', w);
  // Also resize the frame rect
  const frame = document.getElementById('fo-frame-1');
  if (frame) frame.setAttribute('width', w);
});

bindResize('fo1-h', 'fo1-h-val', (h) => {
  const fo = document.getElementById('fo1');
  if (!fo) return;
  fo.setAttribute('height', h);
  const frame = document.getElementById('fo-frame-1');
  if (frame) frame.setAttribute('height', h + 36);
});

// fo2 (scrollable text): width and height
bindResize('fo2-w', 'fo2-w-val', (w) => {
  const fo = document.getElementById('fo2');
  if (!fo) return;
  fo.setAttribute('width', w);
});

bindResize('fo2-h', 'fo2-h-val', (h) => {
  const fo = document.getElementById('fo2');
  if (!fo) return;
  fo.setAttribute('height', h);
});

// fo3 (clock): radius of circle frame
bindResize('fo3-r', 'fo3-r-val', (r) => {
  const frame = document.getElementById('fo-frame-3');
  if (frame) {
    frame.setAttribute('r', r);
  }
  const fo = document.getElementById('fo3');
  if (fo) {
    const size = r * 2;
    fo.setAttribute('x', 745 - r);
    fo.setAttribute('y', 155 - r + 10);
    fo.setAttribute('width', size);
    fo.setAttribute('height', size - 20);
  }
});

// fo4 (animations): height
bindResize('fo4-h', 'fo4-h-val', (h) => {
  const fo = document.getElementById('fo4');
  if (!fo) return;
  fo.setAttribute('height', h);
  const frame = document.getElementById('fo-frame-4');
  if (frame) frame.setAttribute('height', h + 36);
});
