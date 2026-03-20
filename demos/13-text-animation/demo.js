import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Restart a CSS animation on an element by briefly removing and re-adding
 * the class that triggers it. Forcing a reflow in between makes the browser
 * re-evaluate the animation from the start.
 */
function restartCSSAnim(element, className) {
  element.classList.remove(className);
  // Force reflow so the browser registers the removal before re-adding
  void element.offsetWidth;
  element.classList.add(className);
}

/**
 * Restart a SMIL <animate> element by calling beginElement().
 */
function restartSMIL(animateEl) {
  if (animateEl && typeof animateEl.beginElement === 'function') {
    animateEl.beginElement();
  }
}

// ---------------------------------------------------------------------------
// 1. STROKE DRAWING
// Uses stroke-dashoffset CSS animation to draw the text outline.
// ---------------------------------------------------------------------------
(function setupStrokeDraw() {
  const exhibit  = document.getElementById('exhibit-stroke');
  const svg      = document.getElementById('stroke-svg');
  const textEl   = svg.querySelector('text');

  // Measure the actual path length so dasharray/dashoffset are accurate.
  // We do this after a short delay so the SVG has been rendered.
  function measureAndInit() {
    // getBBox gives us a rough width; for a proper draw effect we use a
    // generous fixed value set in CSS (1200) — good enough for this text.
    // Nothing further needed here; CSS class handles the animation.
    exhibit.classList.add('stroke-anim-run');
  }

  // Auto-start
  requestAnimationFrame(() => requestAnimationFrame(measureAndInit));

  // Replay
  exhibit.querySelector('.replay-btn').addEventListener('click', () => {
    restartCSSAnim(exhibit, 'stroke-anim-run');
  });
})();

// ---------------------------------------------------------------------------
// 2. LETTER REVEAL
// Splits "Hello, World!" into individual tspan elements, each with a
// staggered animation-delay so letters appear one after another.
// ---------------------------------------------------------------------------
(function setupLetterReveal() {
  const WORD     = 'Hello, World!';
  const exhibit  = document.getElementById('exhibit-reveal');
  const textEl   = document.getElementById('reveal-text');
  const DELAY_MS = 80; // ms between each letter

  // Build tspan elements
  function buildLetters() {
    textEl.innerHTML = '';
    [...WORD].forEach((char, i) => {
      const tspan = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      tspan.textContent = char === ' ' ? '\u00A0' : char;
      tspan.classList.add('reveal-letter');
      // Vary the fill colour for a rainbow effect
      const hue = Math.round((i / WORD.length) * 300);
      tspan.setAttribute('fill', `hsl(${hue}, 90%, 68%)`);
      // Set delay via inline style (CSS variable not available in SVG reliably)
      tspan.style.animationDelay = `${i * DELAY_MS}ms`;
      textEl.appendChild(tspan);
    });
  }

  function play() {
    buildLetters();
    // Trigger reflow then add animation class
    void exhibit.offsetWidth;
    exhibit.classList.add('letter-reveal-run');
  }

  // Auto-start after layout
  requestAnimationFrame(() => requestAnimationFrame(play));

  exhibit.querySelector('.replay-btn').addEventListener('click', () => {
    exhibit.classList.remove('letter-reveal-run');
    void exhibit.offsetWidth;
    play();
  });
})();

// ---------------------------------------------------------------------------
// 3. TYPING EFFECT
// Grows a clipPath rect incrementally with each character reveal, and
// advances a blinking cursor rectangle to the end of the revealed text.
// ---------------------------------------------------------------------------
(function setupTyping() {
  const exhibit    = document.getElementById('exhibit-typing');
  const clipRect   = document.getElementById('typing-clip-rect');
  const cursor     = document.getElementById('typing-cursor');
  const textEl     = document.getElementById('typing-text');

  // Measure each character's rendered X position using getStartPositionOfChar
  // After SVG renders we can walk through character positions.
  const FULL_TEXT  = 'console.log("Hello, SVG!");';
  const CHAR_DELAY = 65; // ms per character

  let timerId = null;

  function getCharX(index) {
    try {
      return textEl.getStartPositionOfChar(index).x;
    } catch (_) {
      // Fallback: approximate by index ratio
      return 30 + (index / FULL_TEXT.length) * 370;
    }
  }

  function getCharWidth(index) {
    try {
      return textEl.getExtentOfChar(index).width;
    } catch (_) {
      return 16;
    }
  }

  function startTyping() {
    if (timerId !== null) clearTimeout(timerId);
    clipRect.setAttribute('width', '0');
    cursor.setAttribute('x', '30');

    let i = 0;

    function revealNext() {
      if (i > FULL_TEXT.length) return;

      if (i === 0) {
        clipRect.setAttribute('width', '0');
        cursor.setAttribute('x', '30');
      } else {
        const lastIdx = i - 1;
        const endX    = getCharX(lastIdx) + getCharWidth(lastIdx);
        clipRect.setAttribute('width', String(endX));
        cursor.setAttribute('x', String(endX + 1));
      }

      i++;
      timerId = setTimeout(revealNext, CHAR_DELAY);
    }

    revealNext();
  }

  // Auto-start after a frame so SVG is laid out
  requestAnimationFrame(() => requestAnimationFrame(startTyping));

  exhibit.querySelector('.replay-btn').addEventListener('click', startTyping);
})();

// ---------------------------------------------------------------------------
// 4. TEXT ON PATH FLOW
// SMIL <animate> is already in the HTML and loops indefinitely.
// The Replay button restarts the SMIL animation.
// ---------------------------------------------------------------------------
(function setupPathFlow() {
  const exhibit   = document.getElementById('exhibit-path');
  const animateEl = exhibit.querySelector('animate');

  exhibit.querySelector('.replay-btn').addEventListener('click', () => {
    restartSMIL(animateEl);
  });
})();

// ---------------------------------------------------------------------------
// 5. KARAOKE HIGHLIGHT
// Two overlapping text layers (dim + bright). The bright layer is clipped
// by a rect whose width is driven by a CSS animation.
// ---------------------------------------------------------------------------
(function setupKaraoke() {
  const exhibit       = document.getElementById('exhibit-karaoke');
  const highlightRect = document.getElementById('karaoke-highlight-rect');

  function play() {
    restartCSSAnim(exhibit, 'karaoke-run');
  }

  // Auto-start
  requestAnimationFrame(() => requestAnimationFrame(play));

  exhibit.querySelector('.replay-btn').addEventListener('click', play);
})();

// ---------------------------------------------------------------------------
// Shell integration
// ---------------------------------------------------------------------------
initDemo({
  onSkinChange(_skin, _variables) {
    // CSS custom properties applied automatically
  },
});

// Notify shell with the primary SVG source
function notifyShell() {
  const svg = document.querySelector('.demo-svg, svg');
  if (!svg) return;
  sendToShell(MSG.SOURCE_RESPONSE, {
    source: new XMLSerializer().serializeToString(svg),
  });
}

notifyShell();
