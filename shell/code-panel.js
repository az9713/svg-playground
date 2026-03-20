/**
 * Code panel — lazy-loads CodeMirror, displays SVG source, enables live editing.
 */

let editorView = null;
let editorContainer = null;
let currentSource = '';
let onChangeCallback = null;

/** Initialize the code panel */
export function initCodePanel(container, onChange) {
  editorContainer = container;
  onChangeCallback = onChange;
}

/** Set the SVG source displayed in the editor */
export async function setSource(svgSource) {
  currentSource = formatXml(svgSource);

  if (!editorView) {
    await loadEditor();
  }

  if (editorView) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: editorView.state.doc.length,
        insert: currentSource
      }
    });
  }
}

/** Get current editor content */
export function getSource() {
  if (editorView) {
    return editorView.state.doc.toString();
  }
  return currentSource;
}

/** Lazy-load CodeMirror */
async function loadEditor() {
  try {
    const [
      { EditorView, basicSetup },
      { xml },
      { oneDark }
    ] = await Promise.all([
      import('codemirror'),
      import('@codemirror/lang-xml'),
      import('@codemirror/theme-one-dark')
    ]);

    const { EditorView: EV, keymap } = await import('@codemirror/view');
    const { EditorState } = await import('@codemirror/state');

    // Update listener
    const updateListener = EV.updateListener.of((update) => {
      if (update.docChanged && onChangeCallback) {
        const code = update.state.doc.toString();
        onChangeCallback(code);
      }
    });

    editorView = new EditorView({
      doc: currentSource,
      extensions: [
        basicSetup,
        xml(),
        oneDark,
        updateListener,
        EV.theme({
          '&': { height: '100%', fontSize: '13px' },
          '.cm-scroller': { overflow: 'auto' },
          '.cm-content': { fontFamily: "'Cascadia Code', 'Fira Code', monospace" }
        })
      ],
      parent: editorContainer
    });
  } catch (e) {
    console.warn('CodeMirror failed to load, using textarea fallback:', e);
    loadFallbackEditor();
  }
}

/** Fallback textarea editor if CodeMirror fails */
function loadFallbackEditor() {
  const textarea = document.createElement('textarea');
  textarea.value = currentSource;
  textarea.spellcheck = false;
  textarea.style.cssText = `
    width: 100%; height: 100%; background: var(--bg, #1a1a2e);
    color: var(--text, #e0e0e0); border: none; padding: 1rem;
    font-family: 'Cascadia Code', 'Fira Code', monospace; font-size: 13px;
    resize: none; tab-size: 2;
  `;
  textarea.addEventListener('input', () => {
    if (onChangeCallback) onChangeCallback(textarea.value);
  });
  editorContainer.appendChild(textarea);

  // Minimal API shim
  editorView = {
    state: { doc: { toString: () => textarea.value, length: textarea.value.length } },
    dispatch: ({ changes }) => {
      if (changes) textarea.value = changes.insert || '';
    }
  };
}

/** Basic XML formatting */
function formatXml(xml) {
  if (!xml) return '';
  let formatted = '';
  let indent = 0;
  const lines = xml.replace(/>\s*</g, '>\n<').split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('</')) indent--;
    formatted += '  '.repeat(Math.max(0, indent)) + trimmed + '\n';
    if (trimmed.match(/^<[^/?!][^>]*[^/]>$/) && !trimmed.startsWith('<?')) indent++;
  }

  return formatted.trim();
}

/** Toggle code panel visibility */
export function togglePanel(container) {
  container.classList.toggle('open');
  return container.classList.contains('open');
}
