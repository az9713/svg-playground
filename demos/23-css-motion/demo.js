import { initDemo } from '../../shared/demo-contract.js';

// Initialize shell communication (skin changes, source requests, etc.)
initDemo();

// ── "View Code" toggles ────────────────────────────────────────────────────
// Each button carries data-target="<id-of-code-panel>".
// Clicking reveals/hides the panel and updates the button label.

document.querySelectorAll('.view-code-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const panel = document.getElementById(targetId);
    if (!panel) return;

    const isVisible = panel.classList.toggle('visible');
    btn.textContent = isVisible ? '{ } Hide Code' : '{ } View Code';
  });
});

// ── Day / Night toggle ─────────────────────────────────────────────────────
// CSS transitions handle every visual change — JS only flips the class.

const sceneSvg = document.getElementById('scene-svg');
const dayNightBtn = document.getElementById('btn-day-night');

dayNightBtn.addEventListener('click', () => {
  const isNight = sceneSvg.classList.toggle('scene-night');
  dayNightBtn.classList.toggle('active', isNight);
});

// ── Door open / close toggle ───────────────────────────────────────────────
// CSS transition on .door-panel uses scaleX to simulate a door swinging open.

const doorGroup = document.getElementById('door-group');
const doorBtn = document.getElementById('btn-door');

doorBtn.addEventListener('click', () => {
  const isOpen = doorGroup.classList.toggle('door-open');
  doorBtn.classList.toggle('active', isOpen);
});
