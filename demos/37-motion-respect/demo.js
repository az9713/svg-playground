import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ---------------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------------
const reduceToggle  = document.getElementById('reduce-toggle');
const prefDot       = document.getElementById('pref-dot');
const sysPrefText   = document.getElementById('sys-pref-text');
const labelOff      = document.getElementById('label-off');
const labelOn       = document.getElementById('label-on');
const spinStatus    = document.getElementById('spin-status');
const bounceStatus  = document.getElementById('bounce-status');
const morphStatus   = document.getElementById('morph-status');

// Tab UI
const tabBtns     = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

// ---------------------------------------------------------------------------
// Detect system prefers-reduced-motion
// ---------------------------------------------------------------------------
const motionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateSystemPrefDisplay(reduced) {
  if (reduced) {
    prefDot.classList.add('reduced');
    sysPrefText.innerHTML = 'System preference: <strong>prefers-reduced-motion: reduce</strong> — animations should be minimized.';
  } else {
    prefDot.classList.remove('reduced');
    sysPrefText.innerHTML = 'System preference: <strong>prefers-reduced-motion: no-preference</strong> — full motion is fine.';
  }
}

// Initial detection
updateSystemPrefDisplay(motionMQ.matches);

// Sync toggle with OS preference on load
reduceToggle.checked = motionMQ.matches;
applyMotionPreference(motionMQ.matches, false);

// Listen for OS changes at runtime
motionMQ.addEventListener('change', (e) => {
  updateSystemPrefDisplay(e.matches);
  // Only update the toggle if the user hasn't manually overridden
  reduceToggle.checked = e.matches;
  applyMotionPreference(e.matches);
});

// ---------------------------------------------------------------------------
// Apply motion preference to the page
// ---------------------------------------------------------------------------
function applyMotionPreference(reduced, updateDisplay = true) {
  if (reduced) {
    document.body.classList.add('reduced-motion');
  } else {
    document.body.classList.remove('reduced-motion');
  }

  if (updateDisplay) {
    updateStatusTags(reduced);
    updateToggleLabels(reduced);
  }
}

function updateStatusTags(reduced) {
  if (reduced) {
    spinStatus.textContent  = 'Stopped';
    spinStatus.className    = 'status-tag paused';
    bounceStatus.textContent = 'Gentle fade';
    bounceStatus.className  = 'status-tag reduced';
    morphStatus.textContent = 'Frozen';
    morphStatus.className   = 'status-tag paused';
  } else {
    spinStatus.textContent  = 'Spinning';
    spinStatus.className    = 'status-tag moving';
    bounceStatus.textContent = 'Bouncing';
    bounceStatus.className  = 'status-tag moving';
    morphStatus.textContent = 'Morphing';
    morphStatus.className   = 'status-tag moving';
  }
}

function updateToggleLabels(reduced) {
  labelOff.classList.toggle('active', !reduced);
  labelOn.classList.toggle('active', reduced);
}

// Initial display sync (called after toggle is set to OS value)
updateStatusTags(motionMQ.matches);
updateToggleLabels(motionMQ.matches);

// ---------------------------------------------------------------------------
// Toggle event
// ---------------------------------------------------------------------------
reduceToggle.addEventListener('change', () => {
  applyMotionPreference(reduceToggle.checked);
});

// ---------------------------------------------------------------------------
// Tab UI for code examples
// ---------------------------------------------------------------------------
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tabId = btn.dataset.tab;

    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));

    btn.classList.add('active');
    const content = document.getElementById(`tab-${tabId}`);
    if (content) content.classList.add('active');
  });
});
