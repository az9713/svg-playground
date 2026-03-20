# SVG Playground — Architecture Document

**Version:** 1.0
**Date:** 2026-03-20
**Source tree:** `svg-playground/`
**Purpose:** Complete reference for every developer working on this project. After reading this document you should be able to understand, extend, and debug every part of the system without opening source files first.

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture Layers](#2-architecture-layers)
3. [Component Detailed Architecture](#3-component-detailed-architecture)
   - 3.1 [shell.js](#31-shelljs)
   - 3.2 [skin-system.js](#32-skin-systemjs)
   - 3.3 [code-panel.js](#33-code-paneljs)
   - 3.4 [inspector.js](#34-inspectorjs)
   - 3.5 [inspector-panel.js](#35-inspector-paneljs)
   - 3.6 [demo-contract.js](#36-demo-contractjs)
   - 3.7 [svg-utils.js](#37-svg-utilsjs)
4. [Communication Flows](#4-communication-flows)
   - 4.1 [Demo Loading Flow](#41-demo-loading-flow)
   - 4.2 [Skin Change Flow](#42-skin-change-flow)
   - 4.3 [Code Edit Flow](#43-code-edit-flow)
   - 4.4 [Inspector Flow](#44-inspector-flow)
5. [Data Flow Diagram](#5-data-flow-diagram)
6. [File Structure](#6-file-structure)
7. [Build Pipeline](#7-build-pipeline)
8. [Skin Architecture](#8-skin-architecture)
9. [Demo Contract / API Reference](#9-demo-contract--api-reference)
10. [Demo Anatomy](#10-demo-anatomy)
11. [CSS Custom Properties Reference](#11-css-custom-properties-reference)
12. [Key Design Decisions](#12-key-design-decisions)

---

## 1. System Overview

SVG Playground is a browser-only, zero-backend application. There is no server, no database, and no build step required for development. When a user opens `index.html` they get a full interactive gallery of SVG demonstrations.

The top-level mental model has three layers:

```
+=====================================================================+
|                         BROWSER TAB                                 |
|                                                                     |
|  index.html  (the single entry point — the "shell")                 |
|                                                                     |
|  +------+  +----------------------------------------------+         |
|  | Nav  |  |   MAIN CONTENT AREA                          |         |
|  | Bar  |  |                                              |         |
|  |      |  |  [ Hub View ]  OR  [ Demo View ]            |         |
|  |      |  |                                              |         |
|  | Back |  |  Hub: card grid of all demos                |         |
|  | Skin |  |                                              |         |
|  | Insp |  |  Demo: iframe  | Inspector | Code Panel      |         |
|  | Code |  |                |   Panel   |  (CodeMirror)   |         |
|  +------+  +----------------------------------------------+         |
|                                                                     |
|  Each Demo runs in its own <iframe>:                                |
|                                                                     |
|  +---------------------------+                                      |
|  |  demos/NN-name/index.html |                                      |
|  |  (self-contained page)    |                                      |
|  |  imports demo-contract.js |                                      |
|  |  talks back via postMsg   |                                      |
|  +---------------------------+                                      |
+=====================================================================+
```

The shell and every demo communicate exclusively through `window.postMessage`. This means:

- Demos are completely independent HTML pages — they can be opened directly in a browser tab without the shell.
- The shell never directly manipulates demo DOM (except the inspector injection, which is same-origin eval).
- A demo that does not import `demo-contract.js` simply never communicates with the shell — it still works but the code panel stays empty and skin changes are ignored.

---

## 2. Architecture Layers

```
+-----------------------------------------------------------------------+
|                            BROWSER                                    |
+-----------------------------------------------------------------------+
|                                                                       |
|  index.html  ← single HTML file; imports shell.js as ES module       |
|                                                                       |
|  +-------------------------------------------------------------------+|
|  |  SHELL LAYER  (shell/)                                            ||
|  |                                                                   ||
|  |  shell.js         — top-level orchestrator                        ||
|  |                     routing, demo loading, message dispatch        ||
|  |                                                                   ||
|  |  shell.css        — all layout rules for the shell UI             ||
|  |                     nav, hub grid, demo view, panels, overlays    ||
|  |                                                                   ||
|  |  skin-system.js   — theme management                              ||
|  |                     loads SVG skin files, extracts CSS vars,       ||
|  |                     applies to document and notifies demo         ||
|  |                                                                   ||
|  |  code-panel.js    — live SVG source editor                        ||
|  |                     lazy-loads CodeMirror 6, falls back to        ||
|  |                     textarea; sends edits to demo via postMessage  ||
|  |                                                                   ||
|  |  inspector.js     — element picker overlay                        ||
|  |                     injects script into iframe, renders highlight  ||
|  |                     boxes, proxies mutations back to demo         ||
|  |                                                                   ||
|  |  inspector-panel.js — attribute editor sidebar                    ||
|  |                       renders tag/path/bbox/attrs/computed,       ||
|  |                       smart controls per attribute type           ||
|  |                                                                   ||
|  |  skins/           — SVG files, one per theme                      ||
|  |    default.svg      Midnight (dark, cyan accent, grid bg)         ||
|  |    minimal.svg      Minimal  (light, blue accent, dot bg)         ||
|  |    neon.svg         Neon     (very dark, magenta accent, glow bg) ||
|  |    blueprint.svg    Blueprint(dark blue, sky accent, grid bg)     ||
|  +-------------------------------------------------------------------+|
|                                                                       |
|  +-------------------------------------------------------------------+|
|  |  SHARED LAYER  (shared/)                                          ||
|  |                                                                   ||
|  |  demo-contract.js — postMessage protocol definition               ||
|  |                     MSG constants, send/receive helpers,          ||
|  |                     initDemo(), getSVGSource(), replaceSVG()      ||
|  |                                                                   ||
|  |  svg-utils.js     — utility functions for demos                   ||
|  |                     serialize/parse SVG, viewBox helpers,         ||
|  |                     coordinate transforms, math utilities         ||
|  |                                                                   ||
|  |  styles/                                                          ||
|  |    reset.css      — browser default reset (box-sizing, margins)   ||
|  |    demo-chrome.css— common demo page layout and control styles    ||
|  +-------------------------------------------------------------------+|
|                                                                       |
|  +-------------------------------------------------------------------+|
|  |  DEMO LAYER  (demos/NN-name/)                                     ||
|  |                                                                   ||
|  |  Each demo is a self-contained web page inside an iframe:         ||
|  |                                                                   ||
|  |  index.html    — full HTML page: CSS, SVG markup, controls        ||
|  |  demo.js       — ES module; imports demo-contract.js, runs logic  ||
|  |  manifest.json — metadata: id, title, category, difficulty, tags  ||
|  |                                                                   ||
|  |  demos/_template/ — canonical starting point for new demos        ||
|  +-------------------------------------------------------------------+|
|                                                                       |
|  +-------------------------------------------------------------------+|
|  |  BUILD LAYER  (root + scripts/)                                   ||
|  |                                                                   ||
|  |  vite.config.js        — multi-page Vite config                   ||
|  |                          auto-discovers all demos/*/index.html    ||
|  |                          outputs to dist/                         ||
|  |                                                                   ||
|  |  scripts/build-catalog.js — catalog generator (Node.js)          ||
|  |                             reads manifest.json from every demo,  ||
|  |                             writes demos-catalog.json             ||
|  |                                                                   ||
|  |  scripts/new-demo.js   — demo scaffolder (Node.js)               ||
|  |                          copies _template/, patches manifest      ||
|  |                          and index.html title                     ||
|  |                                                                   ||
|  |  package.json          — npm scripts: dev, build, catalog,        ||
|  |                          new-demo, preview                        ||
|  +-------------------------------------------------------------------+|
+-----------------------------------------------------------------------+
```

---

## 3. Component Detailed Architecture

### 3.1 shell.js

**File:** `shell/shell.js`
**Size:** ~247 lines
**Role:** The root orchestrator. It boots the entire application, wires together every sub-system, owns the routing logic, and dispatches incoming postMessages to the right handler.

#### Responsibilities at a glance

```
  initShell()
      |
      +-- initCodePanel()      sets up editor + onChange callback
      +-- getSkins()           builds skin <select> options
      +-- initInspector()      creates overlay div, hooks select/hover callbacks
      +-- initInspectorPanel() wires up the attribute editing sidebar
      +-- event listeners:     code-toggle, skin-select, inspector-toggle, back-btn
      +-- window.message       routes incoming postMessages
      +-- initSkins()          loads saved skin from localStorage
      +-- handleRoute()        reads URL hash, routes to loadDemo or showHub
      +-- hashchange listener  re-runs handleRoute on navigation
```

#### Key functions

**`initShell()`** (line 15)

Called once from `index.html`'s inline `<script type="module">`. This is the application entry point. It:

1. Grabs DOM references for all persistent shell elements (`#demo-frame`, `#code-panel-editor`, `#skin-select`, etc.)
2. Calls `initCodePanel(container, onChange)` — the `onChange` callback sends `code-update` postMessages to the demo iframe whenever the user types in the editor
3. Populates the skin `<select>` element by calling `getSkins()`
4. Calls `initInspector()` and `initInspectorPanel()`
5. Attaches `click` listeners to the inspector toggle, code toggle, and back button
6. Attaches a `message` event listener on `window` to handle `demo-ready` and `source-response` messages from demos (both update the code panel via `setSource()`)
7. Calls `initSkins(demoIframe)` to load the saved skin
8. Calls `handleRoute()` to handle the current URL hash immediately

**`handleRoute()`** (line 101)

Reads `window.location.hash`. If the hash contains a demo ID (e.g. `#01-infinite-scaling`) it calls `loadDemo(hash)`. If the hash is empty it calls `showHub()`. This runs on page load and on every `hashchange` event.

**`loadDemo(demoId)`** (line 121)

1. Stores `demoId` as `currentDemoId`
2. Hides `#hub-view`, shows `#demo-view`
3. Shows the back button
4. Sets `demoIframe.src = "demos/{demoId}/index.html"` — this is the moment the iframe navigates
5. On `iframe.onload`: waits 300ms (for demo scripts to run), then sends a `request-source` postMessage to ask the demo for its SVG, and calls `onDemoLoad()` to re-inject the inspector if it was active

The 300ms wait is important — it gives the demo's `initDemo()` call time to execute before the shell requests source. Without it, the demo may not have registered its message listener yet.

**`showHub()`** (line 111)

1. Clears `currentDemoId`
2. Shows `#hub-view`, hides `#demo-view`
3. Closes the code panel
4. Hides the back button
5. Resets `demoIframe.src` to `about:blank` (frees the old demo's memory)

**`buildHub()`** (line 144, exported)

Called from `index.html` alongside `initShell()`. Fetches `/demos-catalog.json` (generated by `build-catalog.js`). If the fetch fails — as it will in a bare file-open without a dev server — it falls back to a hardcoded list of five demos. Renders each demo as a `.demo-card` anchor element with an inline SVG thumbnail, title, description, difficulty dots, and category badge. Wires up the search input and category filter dropdown.

**`filterDemos(query, category)`** (line 183)

Runs on every keystroke in the search box and on category dropdown changes. Walks all `.demo-card` elements, checks whether the card's `textContent` contains the query string and whether its `data-category` attribute matches the selected category, then toggles the `hidden` CSS class accordingly.

**`getCardThumbnail(demoId)`** (line 208)

Returns a hardcoded SVG string (inner content of a `viewBox="0 0 300 200"` SVG) for known demo IDs. These thumbnails use `<animate>` elements so they are alive in the gallery — the SMIL card actually animates. Unknown demos get a plain "Preview" text placeholder. This function is purely presentational.

#### Inter-component interactions

```
  shell.js
    imports --> skin-system.js  (initSkins, applySkin, getSkins)
    imports --> code-panel.js   (initCodePanel, setSource, getSource, togglePanel)
    imports --> inspector.js    (initInspector, toggleInspector, isInspectorActive, onDemoLoad)
    imports --> inspector-panel.js (initInspectorPanel, showElementInfo)

  shell.js owns demoIframe reference and passes it to:
    - initSkins(demoIframe)   so skin-system can postMessage to demo
    - initInspector(demoIframe, callbacks)  so inspector can eval + postMessage
```

---

### 3.2 skin-system.js

**File:** `shell/skin-system.js`
**Size:** ~128 lines
**Role:** Manages the visual theme ("skin") of the entire application. A skin is an SVG file. The skin system fetches it, extracts its CSS custom properties, applies them to the shell document, injects the SVG as a decorative background, and broadcasts the variables to the active demo.

#### The skin registry

```javascript
const SKINS = {
  default:   { name: 'Midnight',  file: 'default.svg'   },
  minimal:   { name: 'Minimal',   file: 'minimal.svg'   },
  neon:      { name: 'Neon',      file: 'neon.svg'      },
  blueprint: { name: 'Blueprint', file: 'blueprint.svg' }
};
```

The skin ID (`default`, `minimal`, etc.) is the canonical identifier used everywhere — in `localStorage`, in postMessages, and in the `<select>` options.

#### Key functions

**`initSkins(iframe)`** (line 23)

Stores the `iframe` reference for later notification. Reads `localStorage.getItem('svg-playground-skin')` to restore the previously selected skin, defaulting to `'default'`. Calls `applySkin(saved)`.

**`applySkin(skinId)`** (line 30)

The main function. Async because it fetches a file:

1. Validates `skinId` against the registry, falls back to `'default'` if unknown
2. Saves `skinId` to `localStorage`
3. Fetches `/shell/skins/{file}` — the leading `/` means this always resolves from the root of the dev server, not relative to `index.html`
4. Calls `extractVariables(svgText)` to parse CSS custom properties
5. Calls `applyVariablesToDocument(variables)` to set them on `document.documentElement`
6. Calls `applySkinDecor(svgText)` to inject the decorative SVG background
7. Calls `notifyDemo(skinId, variables)` to broadcast to the demo iframe
8. If the fetch fails, calls `applyFallbackVariables(skinId)` which hardcodes the two most important skin color sets

**`extractVariables(svgText)`** (line 56)

Uses a two-stage regex on the raw SVG text string:

```
Stage 1: match the :root { ... } block
  regex: /:root\s*\{([^}]+)\}/

Stage 2: within the block, match each variable declaration
  regex: /(--[\w-]+)\s*:\s*([^;]+)/g
```

Returns a plain object like `{ '--bg': '#1a1a2e', '--accent': '#00d4ff', ... }`.

This approach deliberately avoids parsing the SVG as DOM — it works on the raw text which is simpler and cannot fail due to XML namespace issues.

**`applyVariablesToDocument(vars)`** (line 69)

Iterates the variable object and calls `document.documentElement.style.setProperty(prop, value)` for each entry. This overrides the baseline defaults in `shell.css` and in `demo-chrome.css`, causing all CSS that uses `var(--accent)` etc. to instantly update.

**`applySkinDecor(svgText)`** (line 77)

Creates (or reuses) a `<div id="skin-decor">` prepended to `<body>`. Inserts the full SVG text as `innerHTML`. Then sets the SVG's style to:

```
position: fixed;
inset: 0;
width: 100%;
height: 100%;
pointer-events: none;
z-index: -1;
opacity: 0.12;
```

This means the skin SVG is always behind all other content, covers the entire viewport, ignores mouse events, and is very subtle (12% opacity). The `data-shell="true"` attribute is added so the inspector's `getSVGs()` function skips it when looking for demo SVGs.

**`notifyDemo(skinId, variables)`** (line 94)

Sends a `skin-change` postMessage to the demo iframe. The demo's `demo-contract.js` listener picks this up and calls `applySkinVariables(data.variables)`, which does the same `setProperty` loop on the demo's own `document.documentElement`. This is how the demo's background color and accent colors stay in sync with the shell theme.

---

### 3.3 code-panel.js

**File:** `shell/code-panel.js`
**Size:** ~137 lines
**Role:** A collapsible side panel showing the active demo's SVG source code. The user can edit the code and changes are sent live to the demo. Uses CodeMirror 6 for syntax highlighting and editing, with a plain `<textarea>` as a fallback.

#### Lazy loading strategy

CodeMirror is a substantial library (~500 kB). The code panel avoids loading it on the hub page where it is not needed. `loadEditor()` is only called the first time `setSource()` is called, which only happens after a demo loads. This keeps the hub page fast.

```
User loads page
  → hub renders (no CodeMirror yet)

User clicks a demo card
  → loadDemo() → iframe loads → demo sends DEMO_READY
    → shell receives it → setSource(source) called
      → setSource() calls loadEditor() for the first time
        → import('codemirror') + import('@codemirror/lang-xml') etc.
          → CodeMirror initializes in the panel container
            → panel displays the SVG with syntax highlighting
```

#### Key functions

**`initCodePanel(container, onChange)`** (line 11)

Stores references to the container DOM element and the `onChange` callback. Does not load CodeMirror yet — that is deferred.

**`setSource(svgSource)`** (line 17)

1. Runs `formatXml(svgSource)` to prettify the raw serialized SVG
2. If `editorView` is null (first call), calls `loadEditor()` and awaits it
3. Uses `editorView.dispatch({ changes: { from: 0, to: length, insert: formattedSource } })` to replace the entire document content without destroying undo history structure

**`loadEditor()`** (line 44)

Imports three packages in parallel using `Promise.all`:
- `codemirror` — the bundle that re-exports basicSetup and EditorView
- `@codemirror/lang-xml` — the XML/SVG language mode
- `@codemirror/theme-one-dark` — the dark color scheme

Then imports `@codemirror/view` and `@codemirror/state` for the `updateListener` extension.

Sets up an `updateListener` that fires `onChangeCallback(code)` whenever the document changes. The shell's `onChange` handler in `initShell` sends that code to the demo via postMessage.

Creates `EditorView` with extensions `[basicSetup, xml(), oneDark, updateListener, customTheme]` and attaches it to `editorContainer`.

If the import chain throws (e.g. in a network-restricted environment), falls back to `loadFallbackEditor()`.

**`loadFallbackEditor()`** (line 89)

Creates a plain `<textarea>` styled to match the shell theme. Attaches an `input` listener. Then creates a minimal API shim object that matches the parts of the CodeMirror API that `setSource` and `getSource` use — specifically `state.doc.toString()` and `dispatch({ changes })`. This means callers never need to know whether they are talking to CodeMirror or a textarea.

**`formatXml(xml)`** (line 114)

A simple indentation formatter. Splits on tag boundaries, tracks indent depth by counting opening vs. closing tags, and reassembles with two-space indentation. This is not a full XML formatter — it handles the common SVG patterns but may produce odd results for SVG with inline text nodes. It is intentionally kept simple to avoid a parser dependency.

**`togglePanel(container)`** (line 133)

Toggles the `open` class on the container. Returns the new state (true = open). The shell uses this return value to update the button label.

---

### 3.4 inspector.js

**File:** `shell/inspector.js`
**Size:** ~367 lines
**Role:** A DevTools-like element inspector that works across all demos without any demo modifications. It has two distinct halves: an injected script that runs inside the demo iframe, and a shell-side rendering system that draws highlight overlays.

#### The two-environment problem

The inspector must work across an iframe boundary. JavaScript in the shell cannot directly read DOM from the demo (even same-origin iframes require going through `contentDocument`). The approach here is:

1. The shell `eval`s a self-contained script string (`INJECT_SCRIPT`) into `iframe.contentWindow`. This gives the inspector code direct DOM access inside the iframe.
2. That injected code communicates results back to the shell via `window.parent.postMessage`.
3. The shell renders highlight boxes as absolutely positioned `<div>` elements on top of the iframe using coordinates from the demo's `getBoundingClientRect()`.

This architecture means demos require zero modifications — the inspector works on any same-origin demo page.

#### INJECT_SCRIPT (lines 29-190)

This 160-line string is `eval`'d inside the demo. It is an immediately invoked function expression (IIFE) that:

1. Guards against double-injection with `window.__svgInspectorActive`
2. Defines helpers: `getSVGs()`, `getPath(el)`, `getAttrs(el)`, `getBBoxInfo(el)`, `getComputed(el)`
3. Defines `sendInfo(type, el)` — serializes element info and posts to `window.parent`
4. Defines event handlers: `onMouseMove`, `onClick`, `onKeyDown`
5. Listens for messages from the shell:
   - `inspector-enable`: sets `enabled = true`, changes cursor to crosshair, attaches event handlers to all non-shell SVGs and the document
   - `inspector-disable`: reverses all of the above
   - `inspector-mutate`: reads `window.__svgInspectorSelected` (set by `onClick`) and calls `setAttribute` or `removeAttribute`, then sends back the updated element info

**`getPath(el)`** builds a CSS-selector-like path string: it walks up to 6 ancestors and builds segments like `circle#ball` or `g.layer`, joined with ` > `. This is purely for display in the inspector panel.

**`getAttrs(el)`** iterates `el.attributes` to return a plain object. SVG elements can have namespace-prefixed attributes; these are included as-is.

**`getBBoxInfo(el)`** uses `getBoundingClientRect()` which returns coordinates in the iframe's viewport space. These are sent to the shell, which positions overlay elements using these coordinates. Because the iframe fills the entire demo-view area, these coordinates are identical to the shell-document coordinates within the frame container.

#### Shell-side: overlay rendering

The shell creates `#inspector-overlay` — a `position: absolute; inset: 0; pointer-events: none` div placed inside `.demo-frame-container`. It is invisible until `active` class is added.

**`renderHoverHighlight(data)`** (line 311): Creates or reuses `.inspector-hover-box` and `.inspector-hover-label` child divs. Positions them using `data.bbox` coordinates. The label shows `<tag> #id .class  WxH`.

**`renderSelectHighlight(data)`** (line 343): Creates or reuses `.inspector-select-box`. Uses a red border instead of blue to visually distinguish "selected" from "hovered".

#### Key exported functions

**`initInspector(iframe, callbacks)`** (line 195): Stores iframe and callback refs. Creates the overlay div.

**`toggleInspector()`** (line 212): Flips `active`. Calls `enableInspector()` or `disableInspector()`.

**`onDemoLoad()`** (line 243): Called by `shell.js` 300ms after a new demo loads. If the inspector was already active before the demo navigated, this re-injects the script and re-enables it.

**`mutateAttribute(attr, value)`** (line 300): Sends `inspector-mutate` with `action: 'set'` to the demo. Called by `inspector-panel.js` when the user edits an attribute value.

**`removeAttribute(attr)`** (line 305): Sends `inspector-mutate` with `action: 'remove'`.

---

### 3.5 inspector-panel.js

**File:** `shell/inspector-panel.js`
**Size:** ~244 lines
**Role:** The attribute editor sidebar. When the user clicks an element in the demo, `showElementInfo(data)` is called and this module renders a complete property sheet for that element — including smart input controls tailored to the attribute type.

#### Smart control system

Different SVG attributes get different input widgets:

```
Attribute type     Control rendered        Examples
-----------------  ----------------------  -------------------------
Color value        color picker + text     fill, stroke, stop-color
Range-based        range slider + text     opacity, r, cx, width...
Everything else    text input only         d, transform, href, class
```

The `COLOR_ATTRS` set (line 11) lists attributes that should get a color picker when their value looks like a color. `isColorValue(v)` performs a cheap heuristic check: starts with `#`, starts with `rgb`, starts with `hsl`, or is a named color keyword.

The `RANGE_ATTRS` object (line 14) maps attribute names to `{min, max, step}` range configurations for 22 common numeric attributes.

`SKIP_ATTRS` (line 36) lists four namespace-declaration attributes that are always omitted from the display as they are confusing and never useful to edit.

#### Key functions

**`showElementInfo(data)`** (line 44)

The main render function. If `data` is null, shows the empty-state placeholder ("Click any SVG element to inspect it"). Otherwise:

1. Filters and sorts attributes — visual/common ones (`fill`, `stroke`, `transform`, etc.) are listed first; the rest appear alphabetically
2. Builds the HTML string for the panel: header (tag + child count), path breadcrumb, bounding box coordinates, text content if it is a text node, an "Attributes" section, a "Computed" section, and an "Add attribute" form at the bottom
3. Sets `panelEl.innerHTML` to the built string
4. Calls `wireAttrEditing()` to attach event listeners

**`buildAttrRow(name, value)`** (line 109)

Returns the HTML for a single attribute row. May include:
- A `<label>` with the attribute name
- Optionally a `<input type="color">` if the attribute is in `COLOR_ATTRS` and the value is a color
- Optionally a `<input type="range">` if the attribute is in `RANGE_ATTRS`
- Always a `<input type="text">` for the raw value
- A remove `<button>`

**`buildComputedSection(computed)`** (line 129)

Filters out uninteresting computed values (`none`, `normal`, `auto`, empty string) and renders the rest as read-only rows. Color values get a small colored swatch square.

**`wireAttrEditing()`** (line 146)

Attaches all event listeners after the HTML is rendered:

- Text inputs: `input` event with 150ms debounce → `mutateAttribute(attr, value)`
- Text inputs: `keydown` on Enter → immediate `mutateAttribute`
- Color pickers: `input` event → immediate `mutateAttribute` + mirror to text field
- Range sliders: `input` event → immediate `mutateAttribute` + mirror to text field
- Remove buttons: `click` → `removeAttribute(attr)` + remove the row from DOM
- Add button: `click` → `mutateAttribute(name, value)` for the new-attribute fields, then clear the fields

The debounce on text inputs is 150ms — short enough to feel live, long enough not to flood the demo with every keystroke.

**`toHex(color)`** (line 223)

Converts any CSS color string to a 6-digit hex string suitable for `<input type="color">`. Handles `#rrggbb`, `#rgb` shorthand, and falls back to a temporary DOM element + `getComputedStyle` trick for named colors and `rgb()` values.

---

### 3.6 demo-contract.js

**File:** `shared/demo-contract.js`
**Size:** ~107 lines
**Role:** The communication contract between shell and demos. Importing this file gives a demo full shell integration — source reporting, skin synchronization, and live code editing — in a single `initDemo()` call.

#### Protocol specification

Every message on this channel is a plain object with at minimum:

```javascript
{
  protocol: 'svg-playground',  // guards against unrelated postMessages
  version: 1,                  // for future compatibility checks
  type: '<message-type>',      // see MSG constants below
  ...additionalFields          // type-specific payload
}
```

The `protocol` field is checked first by every message listener. Messages with a different protocol string are silently ignored. This is essential because iframes receive ALL messages from ALL origins — including browser extensions, analytics scripts, and other code.

#### MSG constants (line 10)

```
Direction        Constant         type string        Payload fields
---------------  ---------------  -----------------  --------------------------------
Shell → Demo     SKIN_CHANGE      'skin-change'      skin (id string), variables (obj)
Shell → Demo     CODE_UPDATE      'code-update'      code (SVG string)
Shell → Demo     REQUEST_SOURCE   'request-source'   (none)
Demo  → Shell    DEMO_READY       'demo-ready'       title (string), source (SVG string)
Demo  → Shell    SOURCE_RESPONSE  'source-response'  source (SVG string)
Demo  → Shell    TITLE_UPDATE     'title-update'     title (string)
```

#### Key functions

**`sendToShell(type, payload)`** (line 23)

Used inside demos to send a message to the parent shell. Checks `window.parent === window` first — if true the demo is running standalone (not inside an iframe) and the call is silently skipped. This is the mechanism that allows demos to work both embedded and standalone.

**`sendToDemo(iframe, type, payload)`** (line 29)

Used by the shell to send a message into the demo iframe. Checks `iframe?.contentWindow` before posting.

**`onMessage(handler)`** (line 35)

Registers a filtered message listener. The `handler` receives `(type, data, event)`. Returns an unsubscribe function — calling the returned function removes the listener. Demos that need to clean up on unmount can store and call this.

**`initDemo(options)`** (line 49)

The one-stop setup function every demo calls. It:

1. Calls `onMessage()` to set up a listener for `SKIN_CHANGE`, `CODE_UPDATE`, and `REQUEST_SOURCE`
2. On `SKIN_CHANGE`: calls `options.onSkinChange(skinId, variables)` if provided, then calls the internal `applySkinVariables(variables)` which sets CSS custom properties on `document.documentElement` — this makes the demo's background and accent colors update immediately
3. On `CODE_UPDATE`: calls `options.onCodeUpdate(code)` if provided — it is the demo's responsibility to decide what to do with new code (typically call `replaceSVG(code)`)
4. On `REQUEST_SOURCE`: automatically responds by calling `sendToShell(SOURCE_RESPONSE, { source: getSVGSource() })` — no demo-specific code needed
5. Sends `DEMO_READY` immediately after setup with `{ title: document.title, source: getSVGSource() }`

**`getSVGSource()`** (line 86)

Finds the demo's main SVG element by trying three selectors in order:
1. `svg.demo-svg` — the template convention
2. `svg[data-demo]` — an explicit opt-in attribute
3. `svg:not([data-shell])` — any SVG that is not a skin overlay

Serializes it with `XMLSerializer.serializeToString()` which produces a complete SVG string including namespaces.

**`replaceSVG(svgString)`** (line 93)

Parses the string with `DOMParser`. If the result contains a `<parsererror>` element it returns `false` without mutating the DOM. Otherwise finds the container (tries `.demo-container`, `.demo`, `main`, then `body`) and replaces the existing `<svg>` with the newly parsed element using `document.importNode`.

---

### 3.7 svg-utils.js

**File:** `shared/svg-utils.js`
**Size:** ~70 lines
**Role:** A small library of utility functions that multiple demos can share. Covers serialization, DOM creation, coordinate conversion, and simple math.

#### Functions

**`serializeSVG(svgEl)`**
Wraps `XMLSerializer.serializeToString()`. Returns the complete SVG XML string including all namespaces. Useful when a demo wants to get its own source outside of the contract protocol.

**`parseSVG(svgString)`**
Uses `DOMParser` with `'image/svg+xml'` MIME type. Throws a descriptive `Error` if the parsed document contains a `<parsererror>` node. Returns the `documentElement` (the `<svg>` element itself).

**`parseViewBox(vb)`**
Splits a viewBox string like `"0 0 800 500"` (allows spaces or commas as separator) into `{ x, y, width, height }`. Returns `null` if `vb` is falsy.

**`formatViewBox({ x, y, width, height })`**
Produces a space-separated viewBox string from an object.

**`createSVGElement(tag, attrs, parent)`**
Creates a namespaced SVG element via `document.createElementNS('http://www.w3.org/2000/svg', tag)`, sets all provided attributes, and optionally appends it to `parent`. This is the correct way to create SVG elements programmatically — using `document.createElement` produces HTML-namespace elements that do not render correctly as SVG.

**`clamp(val, min, max)`**
Returns `val` clamped to `[min, max]`. Used extensively in slider-driven demos.

**`mapRange(val, inMin, inMax, outMin, outMax)`**
Maps a value from one numeric range to another. The classic `lerp` generalization. Used to convert slider positions to SVG attribute values.

**`lerp(a, b, t)`**
Linear interpolation between `a` and `b` at parameter `t` (0–1). Used in animation demos for smooth transitions.

**`getSVGPoint(svg, event)`**
Converts a mouse or touch event's client coordinates to SVG user-space coordinates, correctly accounting for the SVG's current `transform` matrix (scale, pan, rotation). Uses `svg.createSVGPoint()` and `svg.getScreenCTM().inverse()`. This is the right way to handle mouse interaction on transformed SVGs — simpler approaches break when the SVG is scaled or positioned.

**`randomColor()`**
Returns a random 6-digit hex color string. Used in generative art demos.

---

## 4. Communication Flows

All communication between the shell and demos passes through `window.postMessage`. There is never any direct DOM manipulation across the iframe boundary (except the inspector's same-origin eval injection). Every message is guarded by `if (data?.protocol !== 'svg-playground') return;`.

### 4.1 Demo Loading Flow

```
User clicks demo card (e.g. href="#01-infinite-scaling")
  |
  v
Browser changes window.location.hash to "#01-infinite-scaling"
  |
  v
"hashchange" event fires on window
  |
  v
shell.js: handleRoute()
  reads hash → "01-infinite-scaling"
  calls loadDemo("01-infinite-scaling")
  |
  v
shell.js: loadDemo("01-infinite-scaling")
  hides #hub-view   (adds class "hidden")
  shows #demo-view  (removes class "hidden")
  shows back button
  sets demoIframe.src = "demos/01-infinite-scaling/index.html"
  |
  v
Browser: iframe navigates to demos/01-infinite-scaling/index.html
  HTML loads, CSS loads, SVG renders
  <script type="module" src="./demo.js"> executes
  |
  v
demo.js: import { initDemo } from '../../shared/demo-contract.js'
  initDemo({ onSkinChange, onCodeUpdate })
  |
  v
demo-contract.js: initDemo()
  registers message listener
  calls sendToShell("demo-ready", { title, source })
  |
  v  [postMessage crosses iframe boundary]
  |
  v
shell.js: window "message" event handler
  data.type === "demo-ready"
  calls setSource(data.source)
  |
  v
code-panel.js: setSource(svgSource)
  formats XML
  if first call: loadEditor() → imports CodeMirror
  updates editor content
  |
  v
Meanwhile: demoIframe.onload fires (roughly same time)
  shell waits 300ms
  sends "request-source" postMessage to demo
  calls onDemoLoad() (re-injects inspector if active)
  |
  v
demo-contract.js: message listener
  data.type === "request-source"
  calls sendToShell("source-response", { source: getSVGSource() })
  |
  v
shell.js: "source-response" handler
  calls setSource(data.source) again
  (this second update ensures the code panel has the latest SVG even
   if the demo mutated its SVG during initialization)
```

### 4.2 Skin Change Flow

```
User selects "Neon" from the skin dropdown
  |
  v
shell.js: skinSelect "change" event handler
  calls applySkin("neon")
  |
  v
skin-system.js: applySkin("neon")
  saves "neon" to localStorage
  fetches "/shell/skins/neon.svg"
  |
  v
  [HTTP GET of neon.svg returns SVG text]
  |
  v
skin-system.js: extractVariables(svgText)
  regex finds :root { --bg: #0a0a0f; --accent: #ff00ff; ... }
  returns { '--bg': '#0a0a0f', '--accent': '#ff00ff', ... }
  |
  v
skin-system.js: applyVariablesToDocument(variables)
  document.documentElement.style.setProperty('--bg', '#0a0a0f')
  document.documentElement.style.setProperty('--accent', '#ff00ff')
  ... (for all variables)
  [shell UI immediately re-colors: nav background, buttons, etc.]
  |
  v
skin-system.js: applySkinDecor(svgText)
  finds/creates <div id="skin-decor"> in shell document
  sets its innerHTML to the full neon.svg text
  [decorative neon grid + glow appears behind all content]
  |
  v
skin-system.js: notifyDemo("neon", variables)
  demoIframe.contentWindow.postMessage({
    protocol: "svg-playground",
    type: "skin-change",
    skin: "neon",
    variables: { '--bg': '#0a0a0f', ... }
  })
  |
  v  [postMessage crosses iframe boundary]
  |
  v
demo-contract.js: message listener inside demo
  data.type === "skin-change"
  calls options.onSkinChange("neon", variables)   [demo's custom handler]
  calls applySkinVariables(variables)
    document.documentElement.style.setProperty(...)  [for each variable]
  [demo's background and accent colors update to match shell]
```

### 4.3 Code Edit Flow

```
User edits SVG in code panel (e.g. changes fill="#ff0000")
  |
  v
CodeMirror: updateListener fires
  update.docChanged === true
  calls onChangeCallback(newCode)
  |
  v
shell.js: onChange callback (registered in initCodePanel call)
  demoIframe.contentWindow.postMessage({
    protocol: "svg-playground",
    type: "code-update",
    code: newCode
  })
  |
  v  [postMessage crosses iframe boundary]
  |
  v
demo-contract.js: message listener inside demo
  data.type === "code-update"
  calls options.onCodeUpdate(data.code)
  |
  v
demo.js: onCodeUpdate(code)
  (each demo implements this differently)
  typical: replaceSVG(code)
  |
  v
demo-contract.js: replaceSVG(svgString)
  parses string with DOMParser
  checks for parseerror → silently aborts if invalid XML
  replaces old <svg> with new parsed element
  [demo renders the edited SVG]
```

Note: The code panel sends on every keystroke (via CodeMirror's updateListener). There is no debounce at this layer. Demos that find this too aggressive can debounce inside their `onCodeUpdate` implementation.

### 4.4 Inspector Flow

```
User clicks "Inspect" button in nav
  |
  v
shell.js: inspectorToggle "click" handler
  calls toggleInspector()
  adds "active" class to toggle button
  opens #inspector-panel
  calls showElementInfo(null)  → shows empty state
  |
  v
inspector.js: toggleInspector()
  active = true
  calls enableInspector()
  |
  v
inspector.js: enableInspector()
  calls injectScript()
  calls sendToDemo("inspector-enable")
  adds "active" class to #inspector-overlay
  |
  v
inspector.js: injectScript()
  demoIframe.contentWindow.eval(INJECT_SCRIPT)
  [INJECT_SCRIPT IIFE runs inside demo]
  sets window.__svgInspectorActive = true
  registers message listener for inspector-enable/disable/mutate
  |
  v
inspector.js: sendToDemo("inspector-enable")
  postMessage to demo
  |
  v
[INJECT_SCRIPT message listener in demo]
  data.type === "inspector-enable"
  enabled = true
  document.body.style.cursor = "crosshair"
  attaches mousemove + click to all SVGs and document

-- USER HOVERS OVER AN SVG ELEMENT --

[INJECT_SCRIPT: onMouseMove handler]
  el = e.target
  if el !== lastHovered:
    lastHovered = el
    sendInfo("inspector-hover", el)
    postMessage to window.parent with { type, tag, attrs, bbox, path, computed }
  |
  v  [postMessage to shell]
  |
  v
inspector.js: handleInspectorMessage()
  data.type === "inspector-hover"
  calls renderHoverHighlight(data)
  |
  v
inspector.js: renderHoverHighlight(data)
  creates/repositions .inspector-hover-box at bbox coords
  creates/repositions .inspector-hover-label above the box

-- USER CLICKS AN SVG ELEMENT --

[INJECT_SCRIPT: onClick handler]
  e.preventDefault() + stopPropagation()
  window.__svgInspectorSelected = e.target
  sendInfo("inspector-select", e.target)
  postMessage to window.parent
  |
  v  [postMessage to shell]
  |
  v
inspector.js: handleInspectorMessage()
  data.type === "inspector-select"
  selectedElement = data
  calls renderSelectHighlight(data)  → red border box
  calls onSelectCallback(data)       → registered by shell.js as showElementInfo
  |
  v
inspector-panel.js: showElementInfo(data)
  renders attribute panel for the selected element

-- USER EDITS AN ATTRIBUTE IN THE PANEL --

inspector-panel.js: wireAttrEditing()
  input event on text field (debounced 150ms)
  calls mutateAttribute("fill", "#ff0000")
  |
  v
inspector.js: mutateAttribute(attr, value)
  sendToDemo("inspector-mutate", { action: "set", attr, value })
  |
  v  [postMessage to demo]
  |
  v
[INJECT_SCRIPT: inspector-mutate handler]
  sel = window.__svgInspectorSelected
  sel.setAttribute("fill", "#ff0000")
  sendInfo("inspector-select", sel)
  postMessage updated info back to shell
  |
  v
inspector.js + inspector-panel.js
  panel updates to show new computed values
```

---

## 5. Data Flow Diagram

```
 BUILD TIME (Node.js scripts)
 +--------------------+
 | scripts/           |
 | build-catalog.js   |  reads demos/*/manifest.json
 |                    +-----------------------------> demos-catalog.json
 | new-demo.js        |  copies _template/,
 |                    |  patches manifest.json
 +--------------------+

 RUNTIME (Browser)

 +--------------------+     fetch /demos-catalog.json    +--------------------+
 | shell.js           | --------------------------------> | buildHub()         |
 | buildHub()         | <-- JSON array of demo metadata  | renders card grid  |
 +--------------------+                                  +--------------------+
         |
         | User clicks card: hash changes
         v
 +--------------------+     iframe.src =                 +--------------------+
 | shell.js           |  "demos/{id}/index.html"         | Demo iframe        |
 | loadDemo()         | --------------------------------> | index.html loads   |
 |                    |                                  | demo.js runs       |
 |                    | <-- postMessage DEMO_READY  ----- | initDemo() called  |
 |                    |    { title, source }             |                    |
 |                    | --> postMessage REQUEST_SOURCE -> |                    |
 |                    | <-- postMessage SOURCE_RESPONSE - |                    |
 |                    |    { source }                    |                    |
 +----+---------+-----+                                  +--------------------+
      |         |                                               |
      |         |  skin-system: postMessage skin-change         |
      |         +-----------------------------------------------> applySkinVariables()
      |
      |  code-panel.js: setSource()
      +-> editorView.dispatch(insert: formattedSVG)
      |
      |  User edits code:
      |  postMessage code-update -->----------------------------> demo.onCodeUpdate()
      |
      |  inspector.js: eval(INJECT_SCRIPT)
      +-> inspector-enable postMessage ->-----------------------> cursor, event handlers
                                          inspector-hover <---
                                          inspector-select <---
                                          inspector-mutate -->-> setAttribute()

 +--------------------+   +--------------------+   +--------------------+
 |   code-panel.js    |   | inspector.js        |   | inspector-panel.js |
 |   CodeMirror 6     |   | overlay divs        |   | attribute editor   |
 |   xml() mode       |   | hover: blue border  |   | color picker       |
 |   oneDark theme    |   | select: red border  |   | range slider       |
 |   formatXml()      |   | label tooltip       |   | text input         |
 +--------------------+   +--------------------+   +--------------------+
```

---

## 6. File Structure

```
svg-playground/
|
|-- index.html                    Shell entry point.
|                                 Defines nav, hub-view, demo-view.
|                                 Inline <script> calls initShell() + buildHub().
|
|-- package.json                  npm metadata.
|                                 scripts: dev, build, preview, catalog, new-demo
|                                 dependencies: codemirror + lang-xml + theme-one-dark
|                                 devDependencies: vite
|
|-- vite.config.js                Multi-page Vite config.
|                                 getDemoInputs() auto-discovers demos/*/index.html
|                                 at build time by reading the filesystem.
|                                 output: dist/
|
|-- demos-catalog.json            Generated file (git-ignored in practice).
|                                 Array of demo metadata objects.
|                                 Created by: npm run catalog (or npm run build)
|
|-- shell/                        Shell layer — orchestrates the app
|   |
|   |-- shell.js                  Main orchestrator.
|   |                             Routing, demo loading, message dispatch.
|   |
|   |-- shell.css                 All shell layout CSS.
|   |                             Nav bar, hub grid, demo view split,
|   |                             code panel slide-in, inspector panel,
|   |                             inspector overlay boxes + labels.
|   |                             Mobile responsive breakpoint at 768px.
|   |
|   |-- skin-system.js            Theme engine.
|   |                             Loads SVG skin files, extracts CSS vars,
|   |                             applies to document + notifies demo.
|   |
|   |-- code-panel.js             Live SVG editor.
|   |                             Lazy-loads CodeMirror 6 on first use.
|   |                             Falls back to <textarea>.
|   |
|   |-- inspector.js              Element picker.
|   |                             Injects INJECT_SCRIPT via eval.
|   |                             Renders overlay highlight boxes.
|   |                             Proxies attribute mutations to demo.
|   |
|   |-- inspector-panel.js        Attribute editor sidebar.
|   |                             Smart controls: color picker, range, text.
|   |                             Computed styles section.
|   |                             Add/remove attribute UI.
|   |
|   +-- skins/                    SVG skin files
|       |-- default.svg           Midnight: dark navy + cyan accent + grid bg
|       |-- minimal.svg           Minimal: light cream + blue accent + dot bg
|       |-- neon.svg              Neon: near-black + magenta accent + glow bg
|       +-- blueprint.svg         Blueprint: dark blue + sky accent + dual-grid bg
|
|-- shared/                       Shared code used by both shell and demos
|   |
|   |-- demo-contract.js          PostMessage protocol.
|   |                             MSG constants, send/receive helpers.
|   |                             initDemo(), getSVGSource(), replaceSVG().
|   |
|   |-- svg-utils.js              SVG utility helpers.
|   |                             serialize/parse, viewBox, createSVGElement,
|   |                             clamp, mapRange, lerp, getSVGPoint, randomColor.
|   |
|   +-- styles/
|       |-- reset.css             Browser default reset.
|       |                         box-sizing, margins, font inheritance.
|       +-- demo-chrome.css       Common demo page layout.
|                                 .demo-container, .demo-header, .demo-area,
|                                 .controls, .info-box.
|                                 Default CSS variables (same as Midnight skin).
|
|-- demos/                        All demo pages
|   |
|   |-- _template/                Canonical starting template
|   |   |-- index.html            Minimal HTML with demo-container structure
|   |   |-- demo.js               Calls initDemo(), placeholder logic
|   |   +-- manifest.json         All fields set to placeholder values
|   |
|   |-- 01-infinite-scaling/      SVG vs raster scaling comparison
|   |   |-- index.html            Side-by-side SVG + canvas panels, zoom slider
|   |   |-- demo.js               Canvas rasterization, CSS transform zoom
|   |   +-- manifest.json         category: core, difficulty: 1
|   |
|   |-- 02-file-size/             File size comparison demo
|   |-- 03-view-source/           View SVG source demo
|   |-- 04-resolution-independence/ Resolution independence
|   |-- 05-path-commands/         SVG path command explorer
|   |-- 06-shape-primitives/      rect, circle, ellipse, polygon sliders
|   |-- 07-gradient-studio/       Linear + radial gradient editor
|   |-- 08-pattern-creator/       SVG <pattern> element demo
|   |-- 09-stroke-explorer/       stroke-dasharray, linecap, linejoin
|   |-- 10-css-restyler/          CSS class-based SVG styling
|   |-- 11-text-on-path/          <textPath> along arbitrary paths
|   |-- 12-living-text/           Animated SVG text effects
|   |-- 13-text-animation/        CSS + SMIL text animation
|   |-- 14-viewbox-explorer/      Interactive viewBox visualizer
|   |-- 15-transform-playground/  translate, rotate, scale, skew
|   |-- 16-nested-worlds/         Nested SVG + coordinate systems
|   |-- 17-filter-pipeline/       SVG filter primitive builder
|   |-- 18-turbulence-lab/        feTurbulence noise effects
|   |-- 19-lighting-studio/       fePointLight, feDistantLight
|   |-- 20-blend-modes/           feBlend composite modes
|   |-- 21-displacement-warper/   feDisplacementMap warping
|   |-- 22-smil-animation/        Declarative SMIL animate elements
|   |-- 23-css-motion/            CSS animation on SVG
|   |-- 24-motion-path/           CSS offset-path motion
|   |-- 25-shape-shifter/         SMIL morphing between shapes
|   |-- 26-dom-surgery/           Live DOM manipulation of SVG
|   |-- 27-event-playground/      SVG mouse + pointer events
|   |-- 28-drag-drop-builder/     Drag-and-drop SVG composition
|   |-- 29-html-inside-svg/       <foreignObject> HTML embed
|   |-- 30-symbol-library/        <symbol> + <use> reuse system
|   |-- 31-clip-path/             <clipPath> masking
|   |-- 32-mask-workshop/         <mask> alpha channel masking
|   |-- 33-data-chart/            Data-driven SVG bar/line chart
|   |-- 34-generative-art/        Algorithmic art engine
|   |-- 35-interactive-map/       Clickable SVG map
|   |-- 36-screen-reader/         SVG accessibility + ARIA
|   |-- 37-motion-respect/        prefers-reduced-motion demo
|   |-- 38-svg-optimizer/         SVGO-style optimization demo
|   |-- 39-complexity-profiler/   Element count vs performance
|   |-- 40-skin-editor/           Live skin variable editor
|   |-- 41-gradient-painting/     Freehand gradient painting
|   |-- 42-path-stacking/         Layered path composition
|   |-- 43-filter-photorealism/   Photorealistic SVG filters
|   |-- 44-mesh-gradient/         Mesh gradient simulation
|   |-- 45-hybrid-masterpiece/    Combined techniques showcase
|   +-- 46-svg-vs-photo/          SVG vs photograph comparison
|
|-- scripts/                      Node.js build-time scripts
|   |-- build-catalog.js          Reads demos/*/manifest.json,
|   |                             writes demos-catalog.json
|   +-- new-demo.js               Copies _template/ to new dir,
|                                 patches manifest.json + index.html title
|
+-- dist/                         Production build output (git-ignored)
    |-- index.html
    |-- assets/                   Hashed JS/CSS bundles
    +-- demos/                    All demo pages (mirrored structure)
```

---

## 7. Build Pipeline

### Development mode

```
npm run dev
  |
  v
Vite dev server starts (default: http://localhost:5173)
  |
  +-- Serves all files from project root
  +-- HMR (Hot Module Replacement) watches for JS/CSS changes
  +-- Auto-opens browser
  |
  Note: demos-catalog.json is NOT auto-generated in dev mode.
  If it does not exist, shell.js falls back to 5 hardcoded demos.
  Run "npm run catalog" once to generate it for full gallery.
```

### Catalog generation

```
npm run catalog
  (equivalent to: node scripts/build-catalog.js)
  |
  v
build-catalog.js runs:
  1. readdirSync("demos/")
     skips entries starting with "_" or "."
  2. For each directory:
     reads "demos/{dir}/manifest.json"
     extracts: id, title, category, difficulty, tech, description,
               svgElements, svgAttributes
  3. Pushes entry to catalog array
  4. writeFileSync("demos-catalog.json", JSON.stringify(catalog, null, 2))
  |
  v
Output: demos-catalog.json (pretty-printed JSON array)
```

### Production build

```
npm run build
  |
  +-- Step 1: node scripts/build-catalog.js
  |           (generates demos-catalog.json first)
  |
  +-- Step 2: vite build
              |
              vite.config.js: getDemoInputs()
                reads demos/ directory at build time
                skips "_"-prefixed dirs
                builds input map:
                  {
                    "main": "index.html",
                    "demos/01-infinite-scaling": "demos/01-infinite-scaling/index.html",
                    "demos/06-shape-primitives": "demos/06-shape-primitives/index.html",
                    ... (one entry per demo)
                  }
              |
              Rollup processes each entry point:
                - Bundles ES modules
                - Hashes asset filenames (cache-busting)
                - Minifies HTML, JS, CSS
              |
              Output: dist/
                dist/index.html
                dist/assets/*.js (hashed)
                dist/assets/*.css (hashed)
                dist/demos/01-infinite-scaling/index.html
                dist/demos/06-shape-primitives/index.html
                ... etc.
```

### Scaffolding a new demo

```
npm run new-demo -- 47-my-new-demo "My New Demo" animation
  (equivalent to: node scripts/new-demo.js 47-my-new-demo "My New Demo" animation)
  |
  v
new-demo.js:
  1. cpSync("demos/_template/", "demos/47-my-new-demo/", { recursive: true })
  2. Read manifest.json from new dir
  3. Set manifest.id = "47-my-new-demo"
  4. Set manifest.title = "My New Demo"
  5. Set manifest.category = "animation"
  6. Write manifest.json back
  7. Read index.html
  8. Replace all "Demo Title" with "My New Demo"
  9. Write index.html back
  |
  v
Result: demos/47-my-new-demo/ with correctly titled files.
Developer then edits index.html SVG content and demo.js logic.
```

---

## 8. Skin Architecture

### Skin file structure

Each skin is a valid SVG file with two purposes: it defines CSS custom properties in a `<style>` block, and it provides decorative background artwork.

```
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 1920 1080"
     data-skin="default"          <- machine-readable skin ID
     data-name="Midnight">        <- human-readable display name

  <style>
    :root {
      /* These CSS variables flow to BOTH shell and demo documents */
      --bg:           #1a1a2e;    background color
      --bg-surface:   #16213e;    card/panel background
      --text:         #e0e0e0;    primary text
      --text-muted:   #8888aa;    secondary/label text
      --accent:       #00d4ff;    primary accent (links, highlights)
      --accent-hover: #00b8e6;    accent on hover
      --border:       #2a2a4a;    border and divider color
      --radius:       8px;        corner radius
      --shadow:       0 2px 12px rgba(0,0,0,0.3);  box shadow
    }
  </style>

  <!-- Decorative artwork (rendered at 12% opacity behind everything) -->
  <defs> ... </defs>
  <rect ... />
  <circle ... />
  etc.

</svg>
```

### The four skins

```
ID          Name        --bg        --bg-surface  --accent   Character
----------  ----------  ----------  ------------  ---------  -------------------------
default     Midnight    #1a1a2e     #16213e       #00d4ff    Dark navy, cyan, grid bg
minimal     Minimal     #f5f5f0     #ffffff       #0066cc    Light cream, blue, dot bg
neon        Neon        #0a0a0f     #12121f       #ff00ff    Near-black, magenta, glow
blueprint   Blueprint   #1a2744     #1e3050       #4fc3f7    Dark blue, sky, dual grid
```

### Variable propagation flow

```
skin.svg file
  |
  | skin-system.js: extractVariables()
  | regex on raw SVG text: /:root\s*\{([^}]+)\}/
  v
variables object: { '--bg': '#1a1a2e', '--accent': '#00d4ff', ... }
  |
  +-- skin-system.js: applyVariablesToDocument()
  |     document.documentElement.style.setProperty(key, value)
  |     [SHELL document re-themes immediately]
  |
  +-- skin-system.js: notifyDemo(skinId, variables)
        postMessage { type: 'skin-change', variables }
        |
        v
      demo-contract.js: applySkinVariables()
        document.documentElement.style.setProperty(key, value)
        [DEMO document re-themes immediately]
```

### Why SVG files for skins?

Using SVG files for skins is a deliberate choice that serves multiple purposes:
1. The decorative background and the CSS variables travel in one file
2. The skin file format is self-describing (data-skin, data-name attributes)
3. Developers can open a skin SVG in any SVG editor to see the visual design
4. Adding a new skin requires only adding one SVG file — no code changes

---

## 9. Demo Contract / API Reference

### Protocol envelope

Every message sent through this protocol has this shape:

```javascript
{
  protocol: "svg-playground",  // REQUIRED — used to filter out other messages
  version: 1,                  // REQUIRED — for future backwards-compatibility
  type: "<string>",            // REQUIRED — identifies message purpose
  // ... additional payload fields vary by type
}
```

### Complete message type reference

#### Shell → Demo: `skin-change`

Sent when the user selects a new skin. Also sent when a demo first loads (so the demo picks up whatever skin is currently active).

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "skin-change",
  skin: "neon",               // skin ID string ('default'|'minimal'|'neon'|'blueprint')
  variables: {                // all CSS custom properties from the skin's :root block
    "--bg": "#0a0a0f",
    "--accent": "#ff00ff",
    // ... all other variables
  }
}
```

#### Shell → Demo: `code-update`

Sent on every editor keystroke when the code panel is open and the user types.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "code-update",
  code: "<svg viewBox=\"0 0 800 500\">...</svg>"  // full SVG string from editor
}
```

#### Shell → Demo: `request-source`

Sent 300ms after a demo's iframe `onload` fires. Also sent at any time if the shell needs a fresh copy of the SVG.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "request-source"
  // no payload
}
```

#### Demo → Shell: `demo-ready`

Sent by `initDemo()` immediately after it sets up its message listener. This is the demo announcing itself to the shell.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "demo-ready",
  title: "Infinite Scaling",          // document.title
  source: "<svg ...>...</svg>"        // serialized SVG from getSVGSource()
}
```

#### Demo → Shell: `source-response`

Sent in response to a `request-source` message.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "source-response",
  source: "<svg ...>...</svg>"        // serialized SVG from getSVGSource()
}
```

#### Demo → Shell: `title-update`

Can be sent by a demo at any time to update the page title shown in the shell. Not currently displayed in the shell UI but reserved for future use.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "title-update",
  title: "New Title"
}
```

### Inspector-specific messages (handled by inspector.js directly, not demo-contract.js)

These messages are used internally by the inspector system and are separate from the demo-contract protocol (though they use the same envelope).

#### Shell → Demo: `inspector-enable`

Sent when the user turns on the inspector.

#### Shell → Demo: `inspector-disable`

Sent when the user turns off the inspector.

#### Shell → Demo: `inspector-mutate`

Sent when the user edits an attribute in the inspector panel.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "inspector-mutate",
  action: "set",              // or "remove"
  attr: "fill",               // attribute name
  value: "#ff0000"            // attribute value (only present for "set")
}
```

#### Demo → Shell: `inspector-hover`

Sent by the injected INJECT_SCRIPT on mousemove.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "inspector-hover",
  tag: "circle",
  attrs: { cx: "150", cy: "100", r: "50", fill: "#ff0000" },
  bbox: { x: 100, y: 50, width: 100, height: 100 },
  path: "svg > g#layer > circle#ball",
  computed: { fill: "rgb(255, 0, 0)", opacity: "1", ... },
  hasChildren: false,
  childCount: 0,
  textContent: null
}
```

#### Demo → Shell: `inspector-select`

Sent on click, and again after every `inspector-mutate` to update the panel.

Same shape as `inspector-hover` but with `type: "inspector-select"`.

#### Demo → Shell: `inspector-deselect`

Sent when the user presses Escape inside the demo while inspector is active.

```javascript
{
  protocol: "svg-playground",
  version: 1,
  type: "inspector-deselect"
}
```

### initDemo() options reference

```javascript
initDemo({
  onSkinChange(skinId, variables) {
    // skinId: 'default' | 'minimal' | 'neon' | 'blueprint'
    // variables: { '--bg': '...', '--accent': '...', ... }
    // Called AFTER demo-contract has already applied variables to document.documentElement.
    // Use this for demo-specific skin responses (e.g., changing SVG fill colors).
  },

  onCodeUpdate(code) {
    // code: full SVG XML string from the editor
    // Called when the user types in the code panel.
    // Most demos call: replaceSVG(code)
    // Some demos with complex state may want to parse selectively.
  }
});
```

---

## 10. Demo Anatomy

Every demo follows the same three-file structure. Here is the full anatomy with annotations.

### manifest.json

```json
{
  "id": "01-infinite-scaling",

  "title": "Infinite Scaling",

  "category": "core",

  "difficulty": 1,

  "tech": ["vanilla"],

  "description": "Zoom SVG vs PNG side-by-side — zero pixelation proves resolution independence.",

  "svgElements": ["svg", "circle", "rect", "text", "path"],

  "svgAttributes": ["viewBox", "transform"]
}
```

Field reference:

```
Field           Type            Values / Notes
--------------  --------------  ------------------------------------------
id              string          Must match directory name (e.g. "01-infinite-scaling")
title           string          Human-readable, shown in gallery card and page <title>
category        string          One of: core, shapes-paths, paint-style, text,
                                transforms, filters, animation, interactivity,
                                composability, data-driven, accessibility,
                                performance, realism, meta
difficulty      integer (1-3)   1=beginner, 2=intermediate, 3=advanced
                                Displayed as filled/empty dots in gallery
tech            string[]        Technologies used. Values: vanilla, d3, etc.
description     string          1-2 sentences, shown in gallery card
svgElements     string[]        SVG element tags demonstrated (informational)
svgAttributes   string[]        SVG attributes demonstrated (informational)
```

### index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <!-- Title follows "{Demo Title} — SVG Playground" convention -->
  <title>Demo Title — SVG Playground</title>

  <!-- Both shared stylesheets are always included -->
  <!-- reset.css: box-sizing, margin/padding reset, font inheritance -->
  <link rel="stylesheet" href="../../shared/styles/reset.css">
  <!-- demo-chrome.css: .demo-container, .demo-header, .demo-area, .controls, CSS vars -->
  <link rel="stylesheet" href="../../shared/styles/demo-chrome.css">

  <!-- Demo-specific styles (inline or external) -->
  <style>
    /* Override or extend demo-chrome defaults here */
  </style>
</head>
<body>

  <!-- .demo-container is the flexbox column root from demo-chrome.css -->
  <div class="demo-container">

    <!-- .demo-header holds title and subtitle -->
    <div class="demo-header">
      <h1>Demo Title</h1>
      <p>Short description of what this demo shows.</p>
    </div>

    <!-- .demo-area is the framed box that holds the SVG -->
    <div class="demo-area">

      <!-- The SVG element must have class="demo-svg" OR data-demo attribute
           so that demo-contract.js:getSVGSource() can find it.
           viewBox is mandatory for resolution independence. -->
      <svg class="demo-svg"
           viewBox="0 0 800 500"
           xmlns="http://www.w3.org/2000/svg">
        <!-- SVG content here -->
      </svg>

    </div>

    <!-- .controls holds interactive sliders, buttons, selects -->
    <div class="controls">
      <!-- Interactive controls here -->
    </div>

  </div>

  <!-- Always type="module" so ES import works -->
  <!-- Always ./demo.js (relative, not absolute) -->
  <script type="module" src="./demo.js"></script>
</body>
</html>
```

### demo.js

```javascript
// Import from the shared contract — always use relative paths from the demo dir
import { initDemo, getSVGSource, replaceSVG } from '../../shared/demo-contract.js';

// Import any utilities needed
import { clamp, mapRange, getSVGPoint } from '../../shared/svg-utils.js';

// Get references to DOM elements before calling initDemo
const svg = document.querySelector('.demo-svg');
const slider = document.getElementById('my-slider');

// Initialize shell communication.
// MUST be called — without it the code panel stays empty and skin changes are ignored.
initDemo({

  // Called when the user switches skins.
  // demo-contract.js has ALREADY applied the variables to document.documentElement.
  // Use this callback for SVG-specific color changes that CSS vars don't cover.
  onSkinChange(skinId, variables) {
    // Example: update SVG fill to match new accent color
    const accent = variables['--accent'] || '#00d4ff';
    svg.querySelector('#my-shape')?.setAttribute('fill', accent);
  },

  // Called every time the user types in the code panel.
  // The default behavior is to call replaceSVG(code).
  // Override if your demo has complex state that raw SVG replacement would break.
  onCodeUpdate(code) {
    replaceSVG(code);
  }

});

// Demo-specific logic
slider?.addEventListener('input', () => {
  const value = parseFloat(slider.value);
  // Update SVG based on slider...
});
```

### How a demo works standalone (without the shell)

Because `initDemo()` checks `window.parent === window` before calling `sendToShell`, a demo opened directly (e.g. `file:///path/to/demos/01-infinite-scaling/index.html`) works normally — it just never communicates. The code panel stays empty because there is no shell to populate it. The skin stays as the `demo-chrome.css` defaults (Midnight colors). All interactive functionality works.

This is intentional: demos are teaching tools that should work independently.

---

## 11. CSS Custom Properties Reference

These variables are defined by skin files and by `demo-chrome.css` as defaults. They flow to both the shell and every demo document.

```
Variable          Default (Midnight)   Purpose
----------------  -------------------  -----------------------------------------
--bg              #1a1a2e              Page/app background color
--bg-surface      #16213e              Card, panel, and box background
--text            #e0e0e0              Primary text color
--text-muted      #8888aa              Secondary text, labels, placeholders
--accent          #00d4ff              Highlight color: links, active states,
                                       focus rings, important SVG elements
--accent-hover    #00b8e6              Accent color on hover/active
--border          #2a2a4a              Border and divider color
--radius          8px                  Standard corner radius for boxes
--shadow          0 2px 12px ...       Standard box-shadow

Shell-only variables (defined in shell.css):
--nav-height      56px                 Fixed nav bar height; used in margin-top
                                       calculations for hub-view and demo-view
--code-panel-width  420px              Width of the code panel when open
                                       (becomes 100% on mobile)
```

---

## 12. Key Design Decisions

### Why iframes for demos?

Each demo is isolated in an iframe so that:
- Demo scripts cannot accidentally break the shell
- Demos can use any CSS or global JavaScript without conflicts
- Navigating away from a demo (back to hub) cleanly destroys all demo resources
- The iframe's `sandbox="allow-scripts allow-same-origin"` attribute permits JavaScript while blocking forms, popups, and top-level navigation

### Why postMessage instead of direct DOM access?

The postMessage protocol is the explicit boundary between shell and demo. Even though iframes on the same origin can access each other's DOM directly, going through postMessage:
- Makes the communication explicit and debuggable (devtools shows all messages)
- Allows demos to run standalone without code changes
- Creates a clear versioned API that can evolve without breaking old demos

### Why are skin files SVG?

SVG is a first-class file format in this project. Using SVG for skins demonstrates that SVG can carry data (CSS variables) and visual design in the same file. It is also easier to author: a designer can open any skin SVG in Inkscape or Figma and preview exactly what the decorative background looks like.

### Why lazy-load CodeMirror?

The hub page (the gallery) does not need CodeMirror. Users who browse demos without opening the code panel never pay the ~500kB download cost. Lazy loading keeps the initial page load fast.

### Why the 300ms delay before requesting source?

After `iframe.onload` fires, the demo's `<script type="module">` has not necessarily finished executing. ES modules are loaded asynchronously. The 300ms wait is a pragmatic heuristic to allow `initDemo()` to register its `message` listener before the shell sends `request-source`. A more robust approach would be to rely solely on `demo-ready` (which is sent after `initDemo()` registers), but the `request-source` → `source-response` path handles the case where `demo-ready` was missed.

### Why does `getCardThumbnail` use hardcoded SVG strings?

The hub page needs to show thumbnails without loading every demo into an iframe. SVG thumbnails are generated inline at render time — they are small, render instantly, and some of them (the SMIL demo card) even animate. This avoids network requests and makes the gallery work offline after the first load.

### Why the `data-shell` attribute on skin SVGs?

The inspector's `getSVGs()` function inside INJECT_SCRIPT selects `svg:not([data-shell])`. Without this exclusion, the inspector would also let the user click on the decorative skin background SVG, which is not a demo element. The `data-shell` attribute is a convention that marks shell-owned SVG elements as off-limits for inspection.

---

*End of Architecture Document*
