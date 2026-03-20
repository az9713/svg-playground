# SVG Playground — API Reference

This document is a complete reference for all internal JavaScript APIs and the postMessage communication protocol used in the SVG Playground project. It is written directly from the source code and is intended to be sufficient for working on any part of the system without needing to read the sources themselves.

**Source tree:** `C:\Users\simon\Downloads\svg-playground\`

---

## Table of Contents

1. [PostMessage Protocol](#1-postmessage-protocol)
2. [demo-contract.js](#2-demo-contractjs--shareddemo-contractjs)
3. [svg-utils.js](#3-svg-utilsjs--sharedsvg-utilsjs)
4. [shell.js](#4-shelljs--shellshelljs)
5. [skin-system.js](#5-skin-systemjs--shellskin-systemjs)
6. [code-panel.js](#6-code-paneljs--shellcode-paneljs)
7. [inspector.js](#7-inspectorjs--shellinspectorjs)
8. [inspector-panel.js](#8-inspector-paneljs--shellinspector-paneljs)
9. [Demo Manifest Schema](#9-demo-manifest-schema)
10. [CSS Custom Properties](#10-css-custom-properties)
11. [Skin File Format](#11-skin-file-format)
12. [Build Scripts](#12-build-scripts)

---

## 1. PostMessage Protocol

The shell and demo iframes communicate exclusively via `window.postMessage`. Every message in either direction carries an envelope that identifies the protocol and version, with the message-specific data spread into the same object.

### Envelope

Every message, regardless of direction, has this shape:

```js
{
  protocol: 'svg-playground',   // always this exact string
  version: 1,                   // always the number 1
  type: '<message-type>',       // one of the types listed below
  // ...payload fields spread in at the top level
}
```

The receiver must check `data.protocol === 'svg-playground'` before processing. All messages are sent with `targetOrigin: '*'`.

### Constants

The string values for `type` are exported from `shared/demo-contract.js` as the `MSG` object:

| Key | String value |
|---|---|
| `MSG.SKIN_CHANGE` | `'skin-change'` |
| `MSG.CODE_UPDATE` | `'code-update'` |
| `MSG.REQUEST_SOURCE` | `'request-source'` |
| `MSG.DEMO_READY` | `'demo-ready'` |
| `MSG.SOURCE_RESPONSE` | `'source-response'` |
| `MSG.TITLE_UPDATE` | `'title-update'` |

`TITLE_UPDATE` is defined in the constants object but not yet used by the current implementation.

---

### Messages: Shell → Demo

#### `skin-change`

Sent when the user selects a different theme in the shell nav.

**Payload:**

| Field | Type | Description |
|---|---|---|
| `skin` | `string` | The skin ID (e.g. `'default'`, `'neon'`) |
| `variables` | `Object` | Map of CSS custom property names to values |

**Example:**

```js
{
  protocol: 'svg-playground',
  version: 1,
  type: 'skin-change',
  skin: 'neon',
  variables: {
    '--bg': '#0a0a0f',
    '--bg-surface': '#12121f',
    '--text': '#e0e8ff',
    '--text-muted': '#7878aa',
    '--accent': '#ff00ff',
    '--accent-hover': '#cc00cc',
    '--border': '#2a1a3a',
    '--radius': '8px',
    '--shadow': '0 0 20px rgba(255,0,255,0.15)'
  }
}
```

**Demo behaviour:** `initDemo` automatically applies every variable in the map to `document.documentElement` via `setProperty`. If `options.onSkinChange` was provided, it is called with `(skin, variables)` before the variables are applied.

---

#### `code-update`

Sent when the user edits SVG source in the code panel (debounced by the CodeMirror update listener firing on every change).

**Payload:**

| Field | Type | Description |
|---|---|---|
| `code` | `string` | The current full SVG source string from the editor |

**Example:**

```js
{
  protocol: 'svg-playground',
  version: 1,
  type: 'code-update',
  code: '<svg viewBox="0 0 800 500" ...>...</svg>'
}
```

**Demo behaviour:** If `options.onCodeUpdate` was provided to `initDemo`, it is called with the raw `code` string. The demo is responsible for acting on it (e.g. calling `replaceSVG(code)`).

---

#### `request-source`

Sent by the shell after a demo iframe finishes loading (300 ms after `iframe.onload`) to fetch the demo's current SVG source for display in the code panel.

**Payload:** none (no fields beyond the envelope).

**Demo behaviour:** `initDemo` responds automatically by sending a `source-response` message.

---

#### `inspector-enable`

Sent when the user activates the inspector. Instructs the injected inspector script to start listening for `mousemove` and `click` events across all `svg:not([data-shell])` elements in the demo.

**Payload:** none.

**Demo behaviour (injected script):** Sets `document.body.style.cursor = 'crosshair'`, attaches capture-phase `mousemove` and `click` listeners to every SVG in the document and to `document` itself.

---

#### `inspector-disable`

Sent when the user deactivates the inspector.

**Payload:** none.

**Demo behaviour (injected script):** Removes all event listeners, resets cursor.

---

#### `inspector-mutate`

Sent when the user edits an attribute value in the inspector panel.

**Payload:**

| Field | Type | Description |
|---|---|---|
| `action` | `'set'` \| `'remove'` | Whether to set or remove the attribute |
| `attr` | `string` | The attribute name (e.g. `'fill'`, `'stroke-width'`) |
| `value` | `string` | (only when `action === 'set'`) The new attribute value |

**Example — set:**

```js
{
  protocol: 'svg-playground',
  version: 1,
  type: 'inspector-mutate',
  action: 'set',
  attr: 'fill',
  value: '#ff0000'
}
```

**Example — remove:**

```js
{
  protocol: 'svg-playground',
  version: 1,
  type: 'inspector-mutate',
  action: 'remove',
  attr: 'stroke'
}
```

**Demo behaviour (injected script):** Calls `setAttribute` or `removeAttribute` on `window.__svgInspectorSelected`, then sends an updated `inspector-select` message back to the shell so the panel reflects the new state.

---

### Messages: Demo → Shell

#### `demo-ready`

Sent by `initDemo` immediately after it registers its message listener. This is the demo's first outbound message.

**Payload:**

| Field | Type | Description |
|---|---|---|
| `title` | `string` | `document.title` of the demo page |
| `source` | `string` | Serialized SVG source from `getSVGSource()` |

**Shell behaviour:** The shell's `message` event listener calls `setSource(data.source)` to populate the code panel.

---

#### `source-response`

Sent in response to a `request-source` message.

**Payload:**

| Field | Type | Description |
|---|---|---|
| `source` | `string` | Serialized SVG source from `getSVGSource()` |

**Shell behaviour:** Same as `demo-ready` — calls `setSource(data.source)`.

---

#### `inspector-hover`

Sent by the injected inspector script on `mousemove` when the cursor moves to a new element. The shell renders a blue bounding-box highlight overlay over the iframe.

**Payload:**

| Field | Type | Description |
|---|---|---|
| `tag` | `string` | Lowercase tag name of the element (e.g. `'circle'`, `'rect'`) |
| `attrs` | `Object` | Key/value map of all attributes on the element |
| `bbox` | `{x, y, width, height}` \| `null` | Bounding rect in iframe viewport coordinates from `getBoundingClientRect()` |
| `path` | `string` | CSS-selector-style path from the element to the body (max 6 segments), e.g. `'svg > g.layer > circle#ball'` |
| `computed` | `Object` | Selected computed styles: `fill`, `stroke`, `strokeWidth`, `opacity`, `display`, `visibility`, `fontSize`, `fontFamily` |
| `hasChildren` | `boolean` | Whether the element has child elements |
| `childCount` | `number` | Number of direct child elements |
| `textContent` | `string` \| `null` | Trimmed text content (max 80 chars) if the element is a text-only leaf node; otherwise `null` |

Structural tags (`html`, `head`, `body`, `script`, `style`, `link`, `meta`) are filtered out and never trigger this message.

---

#### `inspector-select`

Sent by the injected inspector script on `click`, and again after every `inspector-mutate` mutation is applied. The shell renders a red bounding-box highlight and populates the inspector panel.

**Payload:** Identical shape to `inspector-hover`.

Additionally, the injected script stores a direct DOM reference to the clicked element in `window.__svgInspectorSelected` for subsequent mutation messages.

---

#### `inspector-deselect`

Sent by the injected inspector script when the user presses `Escape`.

**Payload:** none.

**Shell behaviour:** Clears `selectedElement`, removes the red bounding-box highlight, calls `onSelectCallback(null)`.

---

## 2. demo-contract.js — `shared/demo-contract.js`

The shared module imported by demo pages to participate in shell communication. Demos that opt in receive skin theming, live code editing, and inspector support with no additional work beyond calling `initDemo`.

**Import path from a demo:** `../../shared/demo-contract.js`

---

### `MSG`

```js
export const MSG = {
  SKIN_CHANGE:     'skin-change',
  CODE_UPDATE:     'code-update',
  REQUEST_SOURCE:  'request-source',
  DEMO_READY:      'demo-ready',
  SOURCE_RESPONSE: 'source-response',
  TITLE_UPDATE:    'title-update',
}
```

Use these constants instead of raw strings when sending or comparing message types.

---

### `sendToShell(type, payload?)`

Sends a message from the demo to its parent shell window.

```js
sendToShell(type: string, payload?: Object): void
```

- `payload` defaults to `{}`.
- Is a no-op when `window.parent === window` (demo running standalone, not in an iframe). This makes all demos safe to open directly in a browser.
- Posts the complete envelope: `{ protocol, version, type, ...payload }`.

---

### `sendToDemo(iframe, type, payload?)`

Sends a message from the shell to a demo iframe.

```js
sendToDemo(iframe: HTMLIFrameElement, type: string, payload?: Object): void
```

- `payload` defaults to `{}`.
- Is a no-op if `iframe` is null or has no `contentWindow`.

---

### `onMessage(handler)`

Registers a listener for all incoming protocol messages on the current window.

```js
onMessage(handler: (type: string, data: Object, event: MessageEvent) => void): () => void
```

- Filters out all messages whose `data.protocol` is not `'svg-playground'`.
- `type` is `data.type`, `data` is the full message object, `event` is the raw `MessageEvent`.
- Returns an unsubscribe function. Call it to remove the listener: `const cleanup = onMessage(...); cleanup();`

---

### `initDemo(options?)`

The primary entry point for demo pages. Call once from `demo.js`.

```js
initDemo(options?: {
  onSkinChange?: (skin: string, variables: Object) => void,
  onCodeUpdate?: (code: string) => void,
}): void
```

**What it does:**

1. Registers a protocol message listener that handles `skin-change`, `code-update`, and `request-source`.
2. For `skin-change`: calls `options.onSkinChange(skin, variables)` if provided, then applies all CSS variables in `variables` to `document.documentElement`.
3. For `code-update`: calls `options.onCodeUpdate(code)` if provided. The demo is responsible for acting on the updated code string (e.g. by calling `replaceSVG`).
4. For `request-source`: automatically responds with a `source-response` message.
5. Immediately sends a `demo-ready` message with `{ title: document.title, source: getSVGSource() }`.

**Typical usage:**

```js
import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(skin, variables) {
    // variables are already applied to :root by initDemo
    // add any demo-specific theming here
  },
  onCodeUpdate(code) {
    replaceSVG(code);
  }
});
```

---

### `getSVGSource()`

Finds the primary demo SVG element and serializes it to a string.

```js
getSVGSource(): string
```

**Selection order:** tries `svg.demo-svg`, then `svg[data-demo]`, then `svg:not([data-shell])` (first match).

Returns an empty string `''` if no matching element is found.

Uses `XMLSerializer.serializeToString()` internally, which produces a valid SVG string with namespace declarations.

---

### `replaceSVG(svgString)`

Parses an SVG string and replaces the demo's current SVG element in the DOM.

```js
replaceSVG(svgString: string): boolean
```

- Returns `false` if the string fails to parse (the `DOMParser` produces a `parsererror` element).
- Returns `true` on success.
- The replacement container is resolved via `document.querySelector('.demo-container, .demo, main, body')` — the first match wins.
- Uses `document.importNode(newSvg, true)` to adopt the parsed node into the document before insertion.

---

## 3. svg-utils.js — `shared/svg-utils.js`

A collection of pure utility functions for SVG manipulation. Has no side effects and no internal state. Import individual named exports as needed.

**Import path from a demo:** `../../shared/svg-utils.js`

---

### `serializeSVG(svgEl)`

```js
serializeSVG(svgEl: SVGElement): string
```

Serializes an SVG DOM element to a string using `XMLSerializer`. Equivalent to `new XMLSerializer().serializeToString(svgEl)`.

---

### `parseSVG(svgString)`

```js
parseSVG(svgString: string): SVGElement  // throws on error
```

Parses an SVG string using `DOMParser` and returns the root `SVGElement`.

Throws `Error: 'Invalid SVG: ...'` if the parser produces a `parsererror` element. The error message includes the parser's own error text.

---

### `parseViewBox(vb)`

```js
parseViewBox(vb: string | null | undefined): { x: number, y: number, width: number, height: number } | null
```

Parses a viewBox attribute string (e.g. `'0 0 800 500'`) into a plain object. Accepts both space- and comma-separated values.

Returns `null` if `vb` is falsy.

---

### `formatViewBox({ x, y, width, height })`

```js
formatViewBox(vb: { x: number, y: number, width: number, height: number }): string
```

Formats a viewBox object back to a space-separated string: `'x y width height'`.

---

### `createSVGElement(tag, attrs?, parent?)`

```js
createSVGElement(
  tag: string,
  attrs?: Record<string, string | number>,
  parent?: Element | null
): SVGElement
```

Creates an SVG element in the SVG namespace (`http://www.w3.org/2000/svg`), sets all provided attributes, and optionally appends it to `parent`.

- `attrs` defaults to `{}`.
- `parent` defaults to `null` (element is created but not inserted).
- Returns the new element.

---

### `clamp(val, min, max)`

```js
clamp(val: number, min: number, max: number): number
```

Returns `val` constrained to `[min, max]`. Equivalent to `Math.min(max, Math.max(min, val))`.

---

### `mapRange(val, inMin, inMax, outMin, outMax)`

```js
mapRange(
  val: number,
  inMin: number, inMax: number,
  outMin: number, outMax: number
): number
```

Maps `val` linearly from input range `[inMin, inMax]` to output range `[outMin, outMax]`. Does not clamp the output.

**Example:** `mapRange(0.5, 0, 1, 100, 200)` → `150`

---

### `getSVGPoint(svg, event)`

```js
getSVGPoint(svg: SVGSVGElement, event: MouseEvent | TouchEvent): SVGPoint
```

Converts a mouse or touch event's client coordinates to SVG user-space coordinates, accounting for the SVG's transform matrix.

- For touch events, uses `event.touches[0]` if available; otherwise falls back to the event directly.
- Uses `svg.createSVGPoint()` and `svg.getScreenCTM().inverse()`.

Returns an `SVGPoint` with `x` and `y` in the SVG's coordinate system.

---

### `randomColor()`

```js
randomColor(): string
```

Returns a random 6-digit hex colour string including the `#` prefix (e.g. `'#a3f2c1'`). Uses `Math.random()`.

---

### `lerp(a, b, t)`

```js
lerp(a: number, b: number, t: number): number
```

Linear interpolation. Returns `a + (b - a) * t`. `t = 0` returns `a`, `t = 1` returns `b`. Does not clamp `t`.

---

## 4. shell.js — `shell/shell.js`

The main orchestrator for the shell page (`index.html`). Handles hash-based routing, demo iframe loading, code panel wiring, inspector wiring, and skin selector wiring.

**Imported by:** `index.html` script tag.

---

### `initShell()`

```js
initShell(): void
```

Initialises the entire shell. Must be called exactly once, after the DOM is ready.

**What it sets up:**

- Calls `initCodePanel(codeContainer, onChange)` where `onChange` sends a `code-update` postMessage to the demo iframe.
- Wires the `</> ` button to call `togglePanel(codePanel)`.
- Populates the `<select id="skin-select">` from `getSkins()` and wires its `change` event to `applySkin(id)`.
- Calls `initInspector(demoIframe, callbacks)` and `initInspectorPanel(inspectorPanelContent)`.
- Wires the `#inspector-toggle` button to `toggleInspector()`, toggling the `active` class on the button and the `open` class on `#inspector-panel`.
- Wires the `#back-btn` to clear the hash and call `showHub()`.
- Registers a `window.message` listener that calls `setSource(data.source)` for both `demo-ready` and `source-response` messages.
- Calls `initSkins(demoIframe)` to load the saved skin preference.
- Calls `handleRoute()` and registers a `hashchange` listener for subsequent navigation.

---

### `buildHub()`

```js
buildHub(): Promise<void>
```

Asynchronously builds the gallery grid in `#demo-grid`.

**What it does:**

1. Attempts `fetch('/demos-catalog.json')`. Falls back to a hard-coded array of five demos if the fetch fails.
2. Renders one `.demo-card` anchor per demo. Each card carries `data-category` and `data-difficulty` attributes for filtering.
3. Card thumbnails are inline SVG snippets keyed by demo ID. Unknown IDs get a plain "Preview" text label.
4. Wires `#demo-search` (text search on card text content) and `#category-filter` (matches `card.dataset.category`). Filtering toggles the `hidden` class on individual cards.

**Routing:** Cards are `<a href="#demo-id">` links. Hash changes trigger `handleRoute()` via the listener registered in `initShell()`.

---

## 5. skin-system.js — `shell/skin-system.js`

Manages the four built-in themes. Persists the active skin to `localStorage`. Applies CSS custom properties to the shell document and notifies the demo iframe.

---

### `getSkins()`

```js
getSkins(): Array<{ id: string, name: string, file: string, active: boolean }>
```

Returns the static list of all available skins. `active` is `true` for the currently applied skin.

| `id` | `name` | `file` |
|---|---|---|
| `default` | Midnight | `default.svg` |
| `minimal` | Minimal | `minimal.svg` |
| `neon` | Neon | `neon.svg` |
| `blueprint` | Blueprint | `blueprint.svg` |

---

### `initSkins(iframe)`

```js
initSkins(iframe: HTMLIFrameElement): Promise<void>
```

Reads the saved skin ID from `localStorage` key `'svg-playground-skin'` (defaulting to `'default'`), then calls `applySkin(savedId)`. Stores the `iframe` reference for subsequent `skin-change` notifications.

---

### `applySkin(skinId)`

```js
applySkin(skinId: string): Promise<void>
```

Switches the active skin. This is the main entry point for theme changes.

**Steps:**

1. If `skinId` is not in the registry, falls back to `'default'`.
2. Saves `skinId` to `localStorage`.
3. Fetches `/shell/skins/<file>` for the skin SVG.
4. Parses all CSS custom properties from the SVG's `:root { ... }` block via regex.
5. Applies those properties to `document.documentElement` via `setProperty`.
6. Inserts (or replaces) the decorative SVG into a `<div id="skin-decor">` prepended to `<body>`. The SVG is given `data-shell="true"` and styled `position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:-1; opacity:0.12`.
7. Posts a `skin-change` message to the demo iframe with `{ skin: skinId, variables }`.
8. If the fetch fails, applies a hard-coded fallback variable set (Midnight defaults for everything except `minimal` which gets light variables).

---

### `getCurrentSkin()`

```js
getCurrentSkin(): string
```

Returns the ID of the currently applied skin (e.g. `'neon'`).

---

### `getCurrentVariables()`

```js
getCurrentVariables(): Object
```

Returns the CSS custom property map that was last applied. Keys are property names (e.g. `'--accent'`), values are the resolved strings from the skin file.

---

## 6. code-panel.js — `shell/code-panel.js`

Wraps a CodeMirror 6 editor. Lazy-loads CodeMirror on first `setSource` call. Falls back to a plain `<textarea>` if CodeMirror fails to import.

---

### `initCodePanel(container, onChange)`

```js
initCodePanel(container: HTMLElement, onChange: (code: string) => void): void
```

Stores the container element and the change callback. Does not load the editor yet (loading is deferred until `setSource` is called).

- `onChange` is called on every document change in the editor (no debounce applied here; the shell debounces by CodeMirror's own update cycle).

---

### `setSource(svgSource)`

```js
setSource(svgSource: string): Promise<void>
```

Sets the editor content to a formatted version of `svgSource`.

- Runs `svgSource` through an internal `formatXml` function that re-indents XML using 2-space indentation.
- If the editor has not yet been created, lazily imports CodeMirror (`codemirror`, `@codemirror/lang-xml`, `@codemirror/theme-one-dark`, `@codemirror/view`, `@codemirror/state`) and creates an `EditorView` inside `container`.
- If CodeMirror fails to load, creates a `<textarea>` fallback with a minimal shim that satisfies the `dispatch`/`state.doc` interface.
- The CodeMirror instance uses: `basicSetup`, `xml()` language, `oneDark` theme, a custom `EditorView.theme` that sets height to `100%` and font to `'Cascadia Code', 'Fira Code', monospace` at `13px`.

---

### `getSource()`

```js
getSource(): string
```

Returns the current editor content as a string. If CodeMirror is loaded, reads from `editorView.state.doc.toString()`. Otherwise returns the last value passed to `setSource`.

---

### `togglePanel(container)`

```js
togglePanel(container: HTMLElement): boolean
```

Toggles the CSS class `open` on `container` (the `#code-panel` element). Returns `true` if the panel is now open, `false` if it is now closed.

---

## 7. inspector.js — `shell/inspector.js`

A DevTools-style element inspector that works across all demos without requiring any changes to demo code. Injects a self-contained script into the demo iframe via `contentWindow.eval`, then communicates through the standard postMessage protocol.

---

### `initInspector(iframe, callbacks)`

```js
initInspector(
  iframe: HTMLIFrameElement,
  callbacks?: {
    onSelect?: (data: InspectorElementData | null) => void,
    onHover?: (data: InspectorElementData) => void,
  }
): void
```

Stores the iframe reference and callbacks. Creates the `#inspector-overlay` div inside `.demo-frame-container` and begins listening for inspector protocol messages via `window.addEventListener('message', ...)`.

`InspectorElementData` is the payload shape of `inspector-hover` / `inspector-select` (see [section 1](#inspector-hover)).

---

### `toggleInspector()`

```js
toggleInspector(): boolean
```

Toggles the inspector on or off. Returns the new active state (`true` = on).

When turning **on:** injects the inspector script into the demo iframe via `contentWindow.eval(INJECT_SCRIPT)`, sends `inspector-enable`, adds the `active` class to `#inspector-overlay`.

When turning **off:** sends `inspector-disable`, clears all overlay highlights, removes the `active` class, resets `selectedElement` and `hoveredElement` to `null`.

---

### `isInspectorActive()`

```js
isInspectorActive(): boolean
```

Returns whether the inspector is currently active.

---

### `onDemoLoad()`

```js
onDemoLoad(): void
```

Must be called by the shell after a new demo finishes loading (the shell calls this in `iframe.onload`). If the inspector is currently active, re-injects the script and re-sends `inspector-enable` after a 500 ms delay (to allow the demo page to fully initialise).

---

### `mutateAttribute(attr, value)`

```js
mutateAttribute(attr: string, value: string): void
```

Sends an `inspector-mutate` message with `{ action: 'set', attr, value }` to the demo. The injected script applies the change to the currently selected element and sends back an updated `inspector-select`.

---

### `removeAttribute(attr)`

```js
removeAttribute(attr: string): void
```

Sends an `inspector-mutate` message with `{ action: 'remove', attr }` to the demo.

---

### `getSelectedElement()`

```js
getSelectedElement(): InspectorElementData | null
```

Returns the data payload from the most recent `inspector-select` message, or `null` if nothing is selected.

---

### Injected Script Behaviour

The script (`INJECT_SCRIPT`) that `inspector.js` evals into the demo iframe is a self-contained IIFE. It guards against double-injection with `window.__svgInspectorActive`.

Key implementation details:

- **Element path** — built by walking `parentElement` up to `<body>` (max 6 segments). Each segment is `tagname`, optionally followed by `#id` or `.firstClass`.
- **Bounding box** — uses `getBoundingClientRect()`. Coordinates are in iframe-viewport space, which aligns with the overlay's `position: absolute` coordinate system since the overlay is positioned within `.demo-frame-container`.
- **Computed styles** — reads `fill`, `stroke`, `strokeWidth`, `opacity`, `display`, `visibility`, `fontSize`, `fontFamily` from `getComputedStyle`.
- **Click handler** — calls `e.preventDefault()` and `e.stopPropagation()` to prevent the demo's own click handlers from firing while the inspector is active.
- **Escape key** — sends `inspector-deselect` but does not call `disableInspector`; it only clears the selection.

---

## 8. inspector-panel.js — `shell/inspector-panel.js`

Renders the attribute editing UI in `#inspector-panel-content` based on data received from `inspector-select` messages. Calls back into `inspector.js` for attribute mutations.

---

### `initInspectorPanel(container)`

```js
initInspectorPanel(container: HTMLElement): void
```

Stores the container element for later `innerHTML` updates. No other setup is performed.

---

### `showElementInfo(data)`

```js
showElementInfo(data: InspectorElementData | null): void
```

Renders the inspector panel UI for the given element data, or an empty-state placeholder if `data` is `null`.

**When `data` is null:** displays a placeholder prompt with a magnifier icon and the text "Click any SVG element to inspect it".

**When `data` is provided:** renders:

1. **Header** — `<tag>` in accent colour, child count or "leaf" label.
2. **CSS path** — the `path` string in monospace.
3. **Bounding box** — `x, y — width×height` (values rounded to nearest integer).
4. **Text content** — shown in yellow italic if the element is a text-only leaf.
5. **Attributes section** — one row per attribute (excluding `xmlns`, `xmlns:xlink`, `version`, `baseProfile`). Attributes are sorted: `id`, `class`, `fill`, `stroke`, `stroke-width`, `opacity`, `x`, `y`, `cx`, `cy`, `r`, `rx`, `ry`, `width`, `height`, `transform`, `d`, `font-size`, `font-family`, `text-anchor` come first in that order; remaining attributes are alphabetical.
6. **Computed styles section** — key/value pairs, filtered to exclude `none`, `normal`, empty, and `auto` values. Colour values get a swatch preview.
7. **Add attribute row** — two text inputs (name, value) and a `+` button.

**Input controls per attribute row:**

| Condition | Extra control |
|---|---|
| Attribute is in `COLOR_ATTRS` and value looks like a colour | `<input type="color">` |
| Attribute is in `RANGE_ATTRS` | `<input type="range">` with configured min/max/step |
| Always | `<input type="text">` (debounced 150 ms, or immediate on Enter) |
| Always | `×` remove button (visible on row hover) |

**`COLOR_ATTRS`** (trigger color picker): `fill`, `stroke`, `stop-color`, `flood-color`, `lighting-color`, `color`.

**`RANGE_ATTRS`** (trigger slider):

| Attribute | min | max | step |
|---|---|---|---|
| `opacity` | 0 | 1 | 0.05 |
| `fill-opacity` | 0 | 1 | 0.05 |
| `stroke-opacity` | 0 | 1 | 0.05 |
| `stroke-width` | 0 | 50 | 0.5 |
| `r` | 0 | 500 | 1 |
| `rx` | 0 | 200 | 1 |
| `ry` | 0 | 200 | 1 |
| `cx` | -500 | 1500 | 1 |
| `cy` | -500 | 1500 | 1 |
| `x` | -500 | 1500 | 1 |
| `y` | -500 | 1500 | 1 |
| `x1` | -500 | 1500 | 1 |
| `y1` | -500 | 1500 | 1 |
| `x2` | -500 | 1500 | 1 |
| `y2` | -500 | 1500 | 1 |
| `width` | 0 | 2000 | 1 |
| `height` | 0 | 2000 | 1 |
| `font-size` | 1 | 200 | 1 |

---

## 9. Demo Manifest Schema

Every demo directory must contain a `manifest.json` file. This file is read by `scripts/build-catalog.js` to generate `demos-catalog.json`, which the shell hub fetches at runtime.

```json
{
  "id": "05-path-commands",
  "title": "Path Commands Explorer",
  "category": "shapes-paths",
  "difficulty": 2,
  "tech": ["vanilla"],
  "description": "Interactive visualiser for every SVG path command.",
  "svgElements": ["path", "circle", "text"],
  "svgAttributes": ["d", "stroke-dasharray", "marker-end"]
}
```

### Field Reference

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Matches the directory name (e.g. `'05-path-commands'`). Used as the URL hash fragment. |
| `title` | `string` | Yes | Human-readable display name shown in the gallery card and demo page title. |
| `category` | `string` | Yes | One of the category values listed below. |
| `difficulty` | `number` | Yes | Integer 1–3. 1 = beginner, 2 = intermediate, 3 = advanced. Displayed as filled/empty dots. |
| `tech` | `string[]` | Yes | Technologies used. Currently informational. Example values: `'vanilla'`, `'d3'`. |
| `description` | `string` | Yes | One-line description for the gallery card. |
| `svgElements` | `string[]` | Yes | SVG element tag names demonstrated. Used for discoverability. |
| `svgAttributes` | `string[]` | Yes | SVG attributes demonstrated. Used for discoverability. |

### Valid Category Values

| Value | Display label |
|---|---|
| `core` | Core Differentiators |
| `shapes-paths` | Shapes & Paths |
| `paint-style` | Paint & Style |
| `text` | Text |
| `transforms` | Transforms |
| `filters` | Filters & Effects |
| `animation` | Animation |
| `interactivity` | Interactivity |
| `composability` | Composability & Reuse |
| `data-driven` | Data-Driven |
| `accessibility` | Accessibility |
| `performance` | Performance |
| `realism` | Realism |
| `meta` | Meta |

If the category field is absent or not in the list above, `build-catalog.js` passes it through as-is with no error; however the gallery filter will not surface it.

### Build Behavior

`scripts/build-catalog.js` skips any directory that starts with `_` or `.`. All other fields fall back to sensible defaults if missing:

| Missing field | Default used |
|---|---|
| `id` | directory name |
| `title` | directory name |
| `category` | `'uncategorized'` |
| `difficulty` | `1` |
| `tech` | `['vanilla']` |
| `description` | `''` |
| `svgElements` | `[]` |
| `svgAttributes` | `[]` |

---

## 10. CSS Custom Properties

These properties are the theming contract between the skin system and all CSS in the project. They are defined in three places that must stay in sync: `shell/shell.css` (fallback defaults), `shared/styles/demo-chrome.css` (demo page fallback defaults), and each skin SVG file's `:root` block (the authoritative runtime values).

### Property Reference

| Property | Default (Midnight) | Controls |
|---|---|---|
| `--bg` | `#1a1a2e` | Page background colour. Used by `body`, demo areas, editor background. |
| `--bg-surface` | `#16213e` | Elevated surface colour. Used by nav bar, cards, code panel, inspector panel, `.demo-area`. |
| `--text` | `#e0e0e0` | Primary text colour. |
| `--text-muted` | `#8888aa` | Secondary/label text colour. Used for descriptions, attribute names, metadata. |
| `--accent` | `#00d4ff` | Brand/interactive colour. Used for links, active states, hover borders, focus rings, headings, slider `accent-color`, inspector hover box. |
| `--accent-hover` | `#00b8e6` | Hover state of accent. Used for button hover backgrounds where applicable. |
| `--border` | `#2a2a4a` | Border colour for all UI dividers and box outlines. |
| `--radius` | `8px` | Default border radius for cards, panels, and controls. |
| `--shadow` | `0 2px 12px rgba(0,0,0,0.3)` | Box shadow applied to `.demo-area` and elevated surfaces. |

### Shell-only Properties

These are defined in `shell/shell.css` only and are not part of the skin theming contract:

| Property | Value | Controls |
|---|---|---|
| `--nav-height` | `56px` | Height of the fixed top navigation bar. Used for `margin-top` and `height` calculations of content areas. |
| `--code-panel-width` | `420px` | Width of the open code panel. Becomes `100%` on mobile (≤ 768 px). |

### Per-skin Values

| Property | Midnight (default) | Minimal | Neon | Blueprint |
|---|---|---|---|---|
| `--bg` | `#1a1a2e` | `#f5f5f0` | `#0a0a0f` | `#1a2744` |
| `--bg-surface` | `#16213e` | `#ffffff` | `#12121f` | `#1e3050` |
| `--text` | `#e0e0e0` | `#2a2a2a` | `#e0e8ff` | `#c8ddf0` |
| `--text-muted` | `#8888aa` | `#666666` | `#7878aa` | `#6a8aaa` |
| `--accent` | `#00d4ff` | `#0066cc` | `#ff00ff` | `#4fc3f7` |
| `--accent-hover` | `#00b8e6` | `#0052a3` | `#cc00cc` | `#29b6f6` |
| `--border` | `#2a2a4a` | `#e0e0e0` | `#2a1a3a` | `#2a4060` |
| `--radius` | `8px` | `6px` | `8px` | `4px` |
| `--shadow` | `0 2px 12px rgba(0,0,0,0.3)` | `0 1px 4px rgba(0,0,0,0.08)` | `0 0 20px rgba(255,0,255,0.15)` | `0 1px 6px rgba(0,0,0,0.25)` |

---

## 11. Skin File Format

A skin is an SVG file in `shell/skins/`. The skin system fetches it, parses CSS variables from it, and injects it as a fullscreen decorative background.

### Required Structure

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"
     data-skin="<id>"
     data-name="<Display Name>">

  <style>
    :root {
      --bg: <value>;
      --bg-surface: <value>;
      --text: <value>;
      --text-muted: <value>;
      --accent: <value>;
      --accent-hover: <value>;
      --border: <value>;
      --radius: <value>;
      --shadow: <value>;
    }
  </style>

  <!-- Decorative elements here -->

</svg>
```

### Attributes on `<svg>`

| Attribute | Required | Purpose |
|---|---|---|
| `data-skin` | Yes | Must match the skin ID key in the `SKINS` registry in `skin-system.js`. |
| `data-name` | Yes | Human-readable display name (currently informational; `skin-system.js` uses the registry name). |
| `viewBox` | Yes | Should be `0 0 1920 1080`. The injected SVG is stretched to fill the viewport with `width:100%; height:100%`, so this is used for proportional internal layout of decorative elements. |

### Variable Extraction

The skin system parses variables using a regex:

1. Finds the first `:root { ... }` block.
2. Extracts all `--property: value;` declarations within it.
3. Values are trimmed but otherwise taken verbatim.

All nine custom properties listed in [section 10](#10-css-custom-properties) must be present in `:root` for the skin to be fully applied. Missing properties are silently ignored (the previous value remains active).

### Decorative Elements

Any SVG content after the `<style>` block is treated as the decorative background. When injected, the SVG element receives:

```
position: fixed;
inset: 0;
width: 100%;
height: 100%;
pointer-events: none;
z-index: -1;
opacity: 0.12;
data-shell: "true"   ← set as attribute
```

The `aria-hidden="true"` attribute is set on the containing `<div id="skin-decor">`.

### Existing Skins

**Midnight (`default.svg`)** — dark navy. Decorative: a fine `40×40` grid of lines in `#2a2a4a`, two large translucent circles (cyan/red glows).

**Minimal (`minimal.svg`)** — off-white light theme. Decorative: a subtle `24×24` dot pattern in `#ccc`.

**Neon (`neon.svg`)** — near-black with magenta accent. Decorative: a `60×60` dark grid, two radial gradient glows (magenta/cyan), a faint horizontal horizon line.

**Blueprint (`blueprint.svg`)** — dark navy-blue engineering theme. Decorative: a nested grid (20 px minor, 100 px major lines), a title-block rectangle and text in the bottom-right corner.

### Adding a New Skin

1. Create `shell/skins/<id>.svg` following the structure above.
2. Add an entry to the `SKINS` object in `shell/skin-system.js`:
   ```js
   myTheme: { name: 'My Theme', file: 'my-theme.svg' }
   ```
3. Run `npm run dev` — the skin selector populates from `getSkins()` at runtime.

---

## 12. Build Scripts

### `scripts/build-catalog.js`

**Run via:** `npm run catalog` or as part of `npm run build`.

Scans every subdirectory of `demos/` (skipping names that start with `_` or `.`), reads each `manifest.json`, and writes the combined array to `demos-catalog.json` at the project root.

Output is pretty-printed JSON (2-space indentation).

Prints a summary line on completion: `Built catalog with N demos → demos-catalog.json`.

Any directory whose `manifest.json` is missing or malformed is skipped with a `console.warn`.

---

### `scripts/new-demo.js`

**Run via:** `npm run new-demo -- <id> [title] [category]`

```
node scripts/new-demo.js 07-gradient-studio "Gradient Studio" paint-style
```

1. Copies the entire `demos/_template/` directory to `demos/<id>/`.
2. Updates `manifest.json`: sets `id`, `title` (or derives it from `id` by removing the numeric prefix and converting kebab-case to title case), and `category` (defaults to `'uncategorized'`).
3. Replaces all occurrences of `"Demo Title"` in `index.html` with the resolved title.
4. Prints the created path and next-step instructions.

Exits with code `1` if no `id` argument is provided.

---

### `vite.config.js`

Vite is configured for a multi-page build:

- **Root:** project root (`.`).
- **Entry points:** `index.html` plus one entry per `demos/<dir>/index.html` (directories starting with `_` are excluded). Entry keys follow the pattern `demos/<dir>`.
- **Output directory:** `dist/`.
- **Dev server:** opens the browser automatically on start.

Demo JS files are standard ES modules with bare `import` specifiers; Vite resolves them during dev and bundles them for production.

---

*End of API Reference.*
