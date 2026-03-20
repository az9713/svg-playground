import { initDemo } from '../../shared/demo-contract.js';

// Initialize shell communication (skin changes, source requests, etc.)
initDemo();

// ── Pause / Resume ─────────────────────────────────────────────────────────
// SMIL exposes pauseAnimations() / unpauseAnimations() on SVGSVGElement.
// We collect every <svg> on the page that isn't the shell chrome.

let paused = false;

function getAnimatedSVGs() {
  return Array.from(document.querySelectorAll('svg'));
}

const pauseBtn = document.getElementById('pause-btn');

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  const svgs = getAnimatedSVGs();

  if (paused) {
    svgs.forEach(svg => {
      if (typeof svg.pauseAnimations === 'function') svg.pauseAnimations();
    });
    pauseBtn.textContent = '▶ Resume All';
    pauseBtn.classList.add('paused');
  } else {
    svgs.forEach(svg => {
      if (typeof svg.unpauseAnimations === 'function') svg.unpauseAnimations();
    });
    pauseBtn.textContent = '⏸ Pause All';
    pauseBtn.classList.remove('paused');
  }
});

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
