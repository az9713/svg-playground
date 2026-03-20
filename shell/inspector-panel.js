/**
 * Inspector Panel — property inspector UI that shows attributes
 * of the selected SVG element and allows live editing.
 */

import { mutateAttribute, removeAttribute } from './inspector.js';

let panelEl = null;

// Attributes that get color picker inputs
const COLOR_ATTRS = new Set(['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color']);

// Attributes that get range slider inputs
const RANGE_ATTRS = {
  'opacity': { min: 0, max: 1, step: 0.05 },
  'fill-opacity': { min: 0, max: 1, step: 0.05 },
  'stroke-opacity': { min: 0, max: 1, step: 0.05 },
  'stroke-width': { min: 0, max: 50, step: 0.5 },
  'r': { min: 0, max: 500, step: 1 },
  'rx': { min: 0, max: 200, step: 1 },
  'ry': { min: 0, max: 200, step: 1 },
  'cx': { min: -500, max: 1500, step: 1 },
  'cy': { min: -500, max: 1500, step: 1 },
  'x': { min: -500, max: 1500, step: 1 },
  'y': { min: -500, max: 1500, step: 1 },
  'x1': { min: -500, max: 1500, step: 1 },
  'y1': { min: -500, max: 1500, step: 1 },
  'x2': { min: -500, max: 1500, step: 1 },
  'y2': { min: -500, max: 1500, step: 1 },
  'width': { min: 0, max: 2000, step: 1 },
  'height': { min: 0, max: 2000, step: 1 },
  'font-size': { min: 1, max: 200, step: 1 },
};

// Attributes to skip in the panel (too noisy)
const SKIP_ATTRS = new Set(['xmlns', 'xmlns:xlink', 'version', 'baseProfile']);

/** Initialize the inspector panel */
export function initInspectorPanel(container) {
  panelEl = container;
}

/** Show element info in the panel */
export function showElementInfo(data) {
  if (!panelEl) return;

  if (!data) {
    panelEl.innerHTML = `
      <div class="inspector-empty">
        <div class="inspector-empty-icon">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="var(--text-muted)" stroke-width="1.5">
            <circle cx="11" cy="11" r="7"/>
            <path d="M16.5 16.5L21 21"/>
          </svg>
        </div>
        <p>Click any SVG element to inspect it</p>
        <p class="inspector-hint">Hover to see bounding boxes</p>
      </div>`;
    return;
  }

  const { tag, attrs, computed, path, childCount, textContent, bbox } = data;

  // Sort attrs: common visual ones first, then alphabetical
  const visualFirst = ['id', 'class', 'fill', 'stroke', 'stroke-width', 'opacity',
    'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'transform', 'd',
    'font-size', 'font-family', 'text-anchor'];
  const attrEntries = Object.entries(attrs || {}).filter(([k]) => !SKIP_ATTRS.has(k));
  attrEntries.sort(([a], [b]) => {
    const ai = visualFirst.indexOf(a);
    const bi = visualFirst.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });

  const bboxStr = bbox
    ? `${Math.round(bbox.x)}, ${Math.round(bbox.y)} &mdash; ${Math.round(bbox.width)}&times;${Math.round(bbox.height)}`
    : 'n/a';

  panelEl.innerHTML = `
    <div class="inspector-header">
      <span class="inspector-tag-name">&lt;${tag}&gt;</span>
      <span class="inspector-child-count">${childCount > 0 ? childCount + ' children' : 'leaf'}</span>
    </div>
    <div class="inspector-path">${escHtml(path)}</div>
    <div class="inspector-bbox">Box: ${bboxStr}</div>
    ${textContent ? `<div class="inspector-text-content">"${escHtml(textContent)}"</div>` : ''}
    <div class="inspector-section-title">Attributes</div>
    <div class="inspector-attrs">
      ${attrEntries.map(([name, value]) => buildAttrRow(name, value)).join('')}
    </div>
    <div class="inspector-section-title">Computed</div>
    <div class="inspector-computed">
      ${buildComputedSection(computed)}
    </div>
    <div class="inspector-add-attr">
      <input type="text" class="inspector-new-attr-name" placeholder="attribute" spellcheck="false">
      <input type="text" class="inspector-new-attr-value" placeholder="value" spellcheck="false">
      <button class="inspector-add-btn" title="Add attribute">+</button>
    </div>
  `;

  // Wire up attribute editing
  wireAttrEditing();
}

function buildAttrRow(name, value) {
  const isColor = COLOR_ATTRS.has(name) && isColorValue(value);
  const rangeInfo = RANGE_ATTRS[name];
  const isLongValue = value.length > 60;

  return `
    <div class="inspector-attr-row" data-attr="${escHtml(name)}">
      <label class="inspector-attr-name" title="${escHtml(name)}">${escHtml(name)}</label>
      <div class="inspector-attr-controls">
        ${isColor ? `<input type="color" class="inspector-color-input" value="${toHex(value)}" data-attr="${escHtml(name)}">` : ''}
        ${rangeInfo ? `<input type="range" class="inspector-range-input"
          min="${rangeInfo.min}" max="${rangeInfo.max}" step="${rangeInfo.step}"
          value="${parseFloat(value) || 0}" data-attr="${escHtml(name)}">` : ''}
        <input type="text" class="inspector-attr-value ${isLongValue ? 'long' : ''}"
          value="${escHtml(value)}" data-attr="${escHtml(name)}" spellcheck="false">
        <button class="inspector-remove-btn" data-attr="${escHtml(name)}" title="Remove">&times;</button>
      </div>
    </div>`;
}

function buildComputedSection(computed) {
  if (!computed) return '<div class="inspector-attr-row"><span class="inspector-attr-name">n/a</span></div>';
  return Object.entries(computed)
    .filter(([, v]) => v && v !== 'none' && v !== 'normal' && v !== '' && v !== 'auto')
    .map(([k, v]) => {
      const isColor = isColorValue(v);
      return `
        <div class="inspector-computed-row">
          <span class="inspector-attr-name">${k}</span>
          <span class="inspector-computed-value">
            ${isColor ? `<span class="inspector-color-swatch" style="background:${v}"></span>` : ''}
            ${escHtml(v.length > 40 ? v.slice(0, 40) + '...' : v)}
          </span>
        </div>`;
    }).join('') || '<div class="inspector-computed-row"><span class="inspector-attr-name">none</span></div>';
}

function wireAttrEditing() {
  if (!panelEl) return;

  // Text input changes (debounced)
  let debounceTimer = null;
  panelEl.querySelectorAll('.inspector-attr-value').forEach(input => {
    input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        mutateAttribute(input.dataset.attr, input.value);
      }, 150);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        clearTimeout(debounceTimer);
        mutateAttribute(input.dataset.attr, input.value);
      }
    });
  });

  // Color picker changes
  panelEl.querySelectorAll('.inspector-color-input').forEach(input => {
    input.addEventListener('input', () => {
      mutateAttribute(input.dataset.attr, input.value);
      // Also update the text field
      const textField = panelEl.querySelector(`.inspector-attr-value[data-attr="${input.dataset.attr}"]`);
      if (textField) textField.value = input.value;
    });
  });

  // Range slider changes
  panelEl.querySelectorAll('.inspector-range-input').forEach(input => {
    input.addEventListener('input', () => {
      mutateAttribute(input.dataset.attr, input.value);
      const textField = panelEl.querySelector(`.inspector-attr-value[data-attr="${input.dataset.attr}"]`);
      if (textField) textField.value = input.value;
    });
  });

  // Remove buttons
  panelEl.querySelectorAll('.inspector-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      removeAttribute(btn.dataset.attr);
      btn.closest('.inspector-attr-row')?.remove();
    });
  });

  // Add new attribute
  const addBtn = panelEl.querySelector('.inspector-add-btn');
  const nameInput = panelEl.querySelector('.inspector-new-attr-name');
  const valueInput = panelEl.querySelector('.inspector-new-attr-value');

  addBtn?.addEventListener('click', () => {
    const name = nameInput?.value.trim();
    const value = valueInput?.value.trim();
    if (!name) return;
    mutateAttribute(name, value || '');
    nameInput.value = '';
    valueInput.value = '';
  });
}

// ── Helpers ────────────────────────────────────────────────────────────────

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function isColorValue(v) {
  if (!v || typeof v !== 'string') return false;
  const s = v.trim().toLowerCase();
  return s.startsWith('#') || s.startsWith('rgb') || s.startsWith('hsl') ||
    ['red', 'blue', 'green', 'white', 'black', 'yellow', 'orange', 'purple',
     'cyan', 'magenta', 'lime', 'pink', 'gray', 'grey', 'navy', 'teal',
     'maroon', 'olive', 'aqua', 'fuchsia', 'silver'].includes(s);
}

function toHex(color) {
  if (!color) return '#000000';
  const c = color.trim();
  if (c.match(/^#[0-9a-f]{6}$/i)) return c;
  if (c.match(/^#[0-9a-f]{3}$/i)) {
    return '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
  }
  // Try parsing via temporary element
  try {
    const d = document.createElement('div');
    d.style.color = c;
    document.body.appendChild(d);
    const computed = getComputedStyle(d).color;
    document.body.removeChild(d);
    const m = computed.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (m) {
      return '#' + [m[1], m[2], m[3]].map(v => parseInt(v).toString(16).padStart(2, '0')).join('');
    }
  } catch {}
  return '#000000';
}
