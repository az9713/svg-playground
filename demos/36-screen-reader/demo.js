import { initDemo } from '../../shared/demo-contract.js';

initDemo();

// ---------------------------------------------------------------------------
// Accessibility checklist items
// ---------------------------------------------------------------------------
const CHECKLIST = [
  {
    pass: true,
    text: 'Add <title> as the first child of <svg>',
    detail: 'Provides a short accessible name for the whole graphic. Referenced by aria-labelledby.',
  },
  {
    pass: true,
    text: 'Add <desc> for a longer description',
    detail: 'Describes the data, trends, or purpose. Also referenced by aria-labelledby on the root SVG.',
  },
  {
    pass: true,
    text: 'Use role="img" on the root <svg>',
    detail: 'Without this, browsers may expose every child element individually, overwhelming screen reader users.',
  },
  {
    pass: true,
    text: 'Link title + desc with aria-labelledby',
    detail: 'aria-labelledby="chart-title chart-desc" concatenates both strings for the accessible name.',
  },
  {
    pass: true,
    text: 'Make interactive elements keyboard-focusable (tabindex="0")',
    detail: 'SVG elements are not focusable by default. tabindex="0" adds them to the natural tab order.',
  },
  {
    pass: true,
    text: 'Add aria-label to each data element',
    detail: 'Each bar, slice, or data point should announce its full label and value — not just a color.',
  },
  {
    pass: true,
    text: 'Mark decorative elements with aria-hidden="true"',
    detail: 'Axes, grid lines, and visual-only labels are noise for screen reader users — hide them.',
  },
  {
    pass: false,
    text: 'Avoid relying solely on color to convey meaning',
    detail: 'Color-blind users cannot distinguish hues. Add patterns, labels, or shape differences too.',
  },
  {
    pass: false,
    text: 'Test with actual screen readers (NVDA, VoiceOver, JAWS)',
    detail: 'Browser accessibility tree support for SVG varies widely. Always test in real assistive tech.',
  },
  {
    pass: true,
    text: 'Use <g> elements with roles to group related elements',
    detail: 'Group a bar rect + label text inside a <g role="graphics-symbol"> for a single focusable unit.',
  },
];

// ---------------------------------------------------------------------------
// Render checklist
// ---------------------------------------------------------------------------
const checklistEl = document.getElementById('checklist');

CHECKLIST.forEach(item => {
  const div = document.createElement('div');
  div.className = 'check-item';
  div.innerHTML = `
    <span class="check-icon ${item.pass ? 'pass' : 'fail'}">${item.pass ? '&#10003;' : '&#10007;'}</span>
    <span class="check-text">
      <strong>${item.text}</strong>
      <small>${item.detail}</small>
    </span>`;
  checklistEl.appendChild(div);
});

// ---------------------------------------------------------------------------
// Screen reader simulation
// ---------------------------------------------------------------------------
const srText     = document.getElementById('sr-text');
const a11yChart  = document.getElementById('a11y-chart');
const bars       = Array.from(document.querySelectorAll('.a11y-bar'));
const btnPrev    = document.getElementById('btn-prev');
const btnNext    = document.getElementById('btn-next');
const btnAnnounce = document.getElementById('btn-announce-chart');

let currentBarIndex = -1;

const CHART_ANNOUNCE = [
  'Graphic: Weekly Sales Chart.',
  'A bar chart showing daily sales figures for the work week.',
  'Values range from 25 units on Friday to 120 units on Wednesday.',
  'The chart contains 5 interactive data bars. Use Tab to navigate.',
];
let announceLineIndex = 0;
let announceInterval  = null;

function typeAnnounce(text, onDone) {
  srText.textContent = '';
  let i = 0;
  const speed = 18;
  function type() {
    if (i < text.length) {
      srText.textContent += text[i++];
      setTimeout(type, speed);
    } else if (onDone) {
      setTimeout(onDone, 400);
    }
  }
  type();
}

function announce(text) {
  srText.textContent = text;
}

function highlightBar(index) {
  bars.forEach((b, i) => {
    b.classList.toggle('highlighted', i === index);
  });
}

function navigateTo(index) {
  // Clamp
  if (index < -1) index = bars.length - 1;
  if (index >= bars.length) index = -1;
  currentBarIndex = index;
  highlightBar(index);

  if (index === -1) {
    announce('Focus on chart container: Weekly Sales Chart — A bar chart showing daily sales for the work week. 5 data bars.');
  } else {
    const bar = bars[index];
    const msg = bar.dataset.announce || bar.getAttribute('aria-label');
    announce(msg);
    bar.focus();
  }
}

btnNext.addEventListener('click', () => {
  navigateTo(currentBarIndex + 1);
});

btnPrev.addEventListener('click', () => {
  navigateTo(currentBarIndex - 1);
});

btnAnnounce.addEventListener('click', () => {
  clearInterval(announceInterval);
  announceLineIndex = 0;
  highlightBar(-1);
  currentBarIndex = -1;

  function nextLine() {
    if (announceLineIndex >= CHART_ANNOUNCE.length) {
      clearInterval(announceInterval);
      return;
    }
    typeAnnounce(CHART_ANNOUNCE[announceLineIndex], null);
    announceLineIndex++;
  }
  nextLine();
  announceInterval = setInterval(nextLine, 2200);
});

// ---------------------------------------------------------------------------
// Focus events on actual bar elements update the SR simulation panel
// ---------------------------------------------------------------------------
bars.forEach((bar, i) => {
  bar.addEventListener('focus', () => {
    currentBarIndex = i;
    highlightBar(i);
    const msg = bar.dataset.announce || bar.getAttribute('aria-label');
    announce(msg);
  });

  bar.addEventListener('blur', () => {
    bar.classList.remove('highlighted');
  });

  // Enter/Space activates announcement (role="graphics-symbol" doesn't auto-announce in all AT)
  bar.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const msg = bar.dataset.announce || bar.getAttribute('aria-label');
      announce(msg);
    }
  });
});

// Focus on the chart container itself
a11yChart.setAttribute('tabindex', '-1'); // chart itself not tab-stop, bars are
a11yChart.addEventListener('focus', () => {
  if (currentBarIndex === -1) {
    announce('Weekly Sales Chart — interactive bar chart. Press Tab to navigate to the first data bar.');
  }
});
