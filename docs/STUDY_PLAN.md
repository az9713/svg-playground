# SVG Playground — Zero to Hero Study Plan

A progressive curriculum for developers with C/C++/Java experience who are new to web
development. This repo is the learning vehicle. Every section ties theory directly to
real files you can open, run, and modify.

No time pressure. Work at your own pace. Every exercise has a concrete goal and a clear
definition of done.

---

## How to Use This Document

Read each module's Theory section first, then immediately do the Implementation Study
before touching any exercises. The theory gives you the mental model; reading the actual
source code cements it; the exercises prove you understood it.

All file paths are relative to the repo root at
`C:\Users\simon\Downloads\svg-playground\`.

Keep a second terminal open with `npm run dev` running throughout every module.

---

## Module 0: Setting Up Your Workbench

**Goal:** Get the app running and understand what kind of program you are looking at.

### Theory

**What is a web application?**

A desktop Java or C++ application ships as a binary that the OS executes directly. A web
application ships as text files (HTML, CSS, JS) that a browser interprets at runtime.
The browser is a virtual machine comparable to the JVM, but instead of bytecode it
executes HTML/CSS/JS. The "runtime" is always present on the user's machine because
everyone has a browser.

The key difference that will surprise you: there is no compile step during development.
You edit a `.js` file, refresh the browser, and the new code runs immediately. The build
step (Vite) only matters for production deployment.

**The browser as a runtime**

| Concept | JVM | Browser |
|---|---|---|
| Bytecode / source | `.class` files | HTML + CSS + JS files |
| Runtime | `java` process | Chrome / Firefox / Edge |
| Standard library | `java.lang`, `java.util` | DOM API, Fetch API, Web APIs |
| Entry point | `public static void main` | `<script>` tags in HTML |
| Garbage collection | Yes | Yes (same idea) |
| Sandbox | JVM sandbox | Browser origin sandbox |

The browser parses HTML into a tree of objects called the DOM (Document Object Model).
JavaScript can then read and modify that tree at runtime. Every element you see on screen
is a node in that tree, accessible from JS code.

**Developer Tools (F12)**

DevTools is the single most important tool you will use. Press F12 in Chrome:

- **Elements tab**: live view of the DOM tree. You can click any element and edit its
  HTML or CSS directly. Changes are instant but not saved to disk.
- **Console tab**: a JS REPL. Type any expression and see the result. This is how you
  experiment with the API.
- **Network tab**: shows every file the browser fetched (HTML, CSS, JS, JSON). Essential
  for understanding what loads and when.
- **Sources tab**: your JS files with a full debugger — breakpoints, step-through, watch
  expressions. Exactly like gdb or the IntelliJ debugger.

### Hands-On Setup

**Step 1: Install tools**

1. Download and install Node.js LTS from nodejs.org. This installs both `node` (the
   JS runtime) and `npm` (the package manager, comparable to Maven or apt).
2. Install VS Code from code.visualstudio.com.
3. In VS Code, install the extension "ESLint" and "Prettier" (optional but helpful).

**Step 2: Run the project**

```bash
cd C:\Users\simon\Downloads\svg-playground
npm install        # downloads dependencies into node_modules/ (like mvn install)
npm run dev        # starts the Vite dev server
```

Open `http://localhost:5173` in Chrome. You should see the SVG Playground hub with a
grid of demo cards.

**Step 3: Explore DevTools**

1. Press F12 to open DevTools.
2. Click the Elements tab. You will see the HTML tree.
3. Find the `<nav class="shell-nav">` element. Click it.
4. In the Styles pane on the right, find `background: var(--bg-surface)`.
5. Click the color swatch and change it to red. The nav turns red instantly.
6. Refresh the page — it reverts. You edited the live DOM, not the file.

### Exercises

- [ ] Run `npm run dev` successfully and see the hub page in your browser.
- [ ] Open DevTools and find the `<div id="demo-grid">` element in the Elements tab.
- [ ] In the Console tab, type `document.title` and press Enter. You should see
      `"SVG Playground — Interactive SVG Demos"`.
- [ ] In the Console tab, type `document.querySelector('nav').style.background = 'red'`
      and observe the result. Then refresh to restore it.
- [ ] Click any demo card. Watch the URL change to `#01-infinite-scaling` (or similar).
      Press the browser back button. Observe that no network request was made (check the
      Network tab) — this is client-side routing.

---

## Module 1: HTML — The Structure

**Goal:** Read and understand every line of `index.html` and the demo HTML files.
Understand the DOM tree model.

### Theory

**HTML as a tree**

HTML is an XML-like markup language that describes a tree of elements. If you have
worked with XML DOM parsing in Java, or built an AST in a compiler, the concept is
identical. Each tag is a node; nesting creates parent-child relationships.

```html
<div id="parent">        <!-- parent node -->
  <p class="child">      <!-- child node -->
    Hello                <!-- text node (a leaf) -->
  </p>
</div>
```

This is exactly the same as a tree node in C:

```c
typedef struct Node {
  char *tag;
  char *text;
  struct Node **children;
  int childCount;
} Node;
```

**Tags and attributes**

An element looks like `<tag attribute="value">content</tag>`. Self-closing elements
have no content: `<input type="text" />`. Attributes are key-value pairs, always
strings (even numbers are stored as strings in HTML).

**Semantic HTML**

HTML5 added semantic tags that carry meaning about their role:

- `<nav>` — navigation links
- `<main>` — primary page content
- `<header>` — introductory content
- `<section>` — a thematic grouping
- `<button>` — a clickable action (not just a styled `<div>`)

These matter for accessibility (screen readers) and SEO. The shell uses `<nav>` for the
navigation bar and `<div>` for layout containers.

**`<head>` vs `<body>`**

- `<head>`: metadata that is not displayed. Includes `<title>`, `<meta>`, `<link>`
  (CSS), and `<script>` tags that should run before the page renders.
- `<body>`: everything visible on screen. Also contains `<script>` tags at the bottom
  (so they run after the DOM is built).

**The `type="module"` script tag**

```html
<script type="module">
  import { initShell } from './shell/shell.js';
</script>
```

`type="module"` tells the browser to treat this script as an ES Module. This enables
`import`/`export` syntax (covered in Module 3). Without this attribute, `import` would
throw a syntax error.

**The iframe element**

```html
<iframe id="demo-frame" sandbox="allow-scripts allow-same-origin"></iframe>
```

An `<iframe>` embeds a completely separate HTML document inside the current page. Think
of it as a subprocess: it has its own DOM, its own JS scope, and its own URL. The
`sandbox` attribute restricts what the embedded page can do — `allow-scripts` lets it
run JavaScript, `allow-same-origin` lets it read its own cookies and localStorage.

### Implementation Study

**Read `index.html` line by line.**

Open `index.html` in VS Code alongside this document.

Lines 1-9: The document declaration and head. Notice:
- `charset="UTF-8"` — always present, handles international characters.
- `viewport` meta tag — makes the page scale correctly on mobile.
- `<link rel="stylesheet" href="shell/shell.css">` — loads the CSS file. This is
  equivalent to `#include` for styles.
- The `<link rel="icon">` uses an inline SVG data URI as the favicon — the logo
  is SVG all the way down.

Lines 10-32: The `<nav class="shell-nav">`. Notice:
- `id="back-btn"` — JS will find this element by ID later.
- `id="skin-select"` — a `<select>` dropdown that JS populates dynamically.
- `id="inspector-toggle"` and `id="code-toggle"` — buttons wired to JS event handlers.
- The SVG logo inline inside `<nav>` — SVG embedded directly in HTML is fully valid.

Lines 34-63: The `<div id="hub-view">`. This is the gallery page. Notice:
- `<input type="search" id="demo-search">` — the search box.
- `<select id="category-filter">` — the category dropdown. Its `<option>` values
  (`core`, `shapes-paths`, etc.) match the `category` field in each demo's
  `manifest.json`.
- `<div id="demo-grid">` — empty at load time. JS fills this with cards.

Lines 65-87: The `<div id="demo-view" class="hidden">`. This is the demo layout.
Notice the `class="hidden"` — it starts invisible. JS removes `hidden` when you
navigate to a demo. Contains three panels:
- `<iframe id="demo-frame">` — the demo runs here.
- `<div id="inspector-panel">` — the attribute inspector sidebar.
- `<div id="code-panel">` — the CodeMirror editor sidebar.

Lines 89-93: The module script. Just two function calls:
```javascript
import { initShell, buildHub } from './shell/shell.js';
initShell();
buildHub();
```
Everything else is event-driven from these two entry points.

**Read `demos/_template/index.html`.**

This is the minimal structure every demo follows:
- Same CSS links (`reset.css`, `demo-chrome.css`) for consistent styling.
- `<div class="demo-container">` — the outer layout wrapper.
- `<div class="demo-header">` — title and description.
- `<div class="demo-area">` — the SVG lives here.
- `<svg class="demo-svg">` — the `class="demo-svg"` is important: the
  `demo-contract.js` function `getSVGSource()` uses the selector
  `svg.demo-svg` to find which SVG to serialize for the code panel.
- `<script type="module" src="./demo.js">` — the demo's JS logic.

**Read `demos/01-infinite-scaling/index.html`.**

This is a real demo. Compare it to the template:
- Has the same outer structure (`demo-container`, `demo-header`, `demo-area`).
- Has a `<style>` block inside `<head>` for demo-specific CSS.
- Contains a rich SVG with `<defs>`, gradients, filters, groups, paths, text.
- Has a `<canvas id="raster-canvas">` for the raster comparison side.
- Has `<div class="controls">` with a range slider.
- Still ends with `<script type="module" src="./demo.js">`.

Notice `viewBox="-100 -100 200 200"` on the main SVG. This sets the coordinate
system origin to the centre of the canvas — coordinates run from -100 to 100 on both
axes. This makes the math for centered geometry much cleaner (no need to offset by
width/2 everywhere).

### Exercises

- [ ] In `index.html`, change the `<title>` to `"My SVG Lab"` and verify the browser
      tab updates when you save (Vite hot-reloads).
- [ ] Add a `<footer>` element after `<div id="demo-view">` with the text
      `"SVG Playground — for learning"`. Give it a style attribute
      `style="text-align:center;padding:1rem;color:#888"`. Verify it appears.
- [ ] Create a new file `hello.html` anywhere on your machine with this content and
      open it directly in the browser (no server needed):

      ```html
      <!DOCTYPE html>
      <html>
      <head><title>Hello</title></head>
      <body>
        <h1>Hello SVG</h1>
        <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="80" fill="blue"/>
        </svg>
      </body>
      </html>
      ```

- [ ] In DevTools on the hub page, find `<div id="demo-grid">`. Right-click it and
      choose "Expand recursively". Count how many `<a class="demo-card">` elements
      are inside it.

---

## Module 2: CSS — The Styling

**Goal:** Understand how the shell's visual design works. Be able to change colors,
layout, and animations by editing CSS files.

### Theory

**CSS selectors**

CSS rules have the form `selector { property: value; }`. The selector targets elements:

```css
p           { }   /* all <p> elements */
.card       { }   /* elements with class="card" */
#nav        { }   /* element with id="nav" */
.card p     { }   /* <p> inside .card (descendant) */
.card > p   { }   /* direct <p> child of .card only */
button:hover{ }   /* button while mouse is over it */
```

This is the equivalent of querying a tree by node type, attribute value, or path.

**The cascade and specificity**

When multiple rules apply to the same element, the most specific one wins:
- `id` selectors beat `class` selectors beat `element` selectors.
- Inline `style=""` attributes beat everything.
- `!important` overrides all of the above (use sparingly).

**The box model**

Every element is a rectangular box. From inside out:
`content → padding → border → margin`

```
┌─────────────────────────────┐
│           margin            │
│  ┌───────────────────────┐  │
│  │        border         │  │
│  │  ┌─────────────────┐  │  │
│  │  │     padding     │  │  │
│  │  │  ┌───────────┐  │  │  │
│  │  │  │  content  │  │  │  │
│  │  │  └───────────┘  │  │  │
│  │  └─────────────────┘  │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
```

`box-sizing: border-box` (set in `reset.css`) makes `width` and `height` include
padding and border — usually the sane default.

**Flexbox**

`display: flex` turns a container into a flex container. Children are laid out in a
row (or column) and can stretch, shrink, and grow. Key properties:

```css
.container {
  display: flex;
  flex-direction: row;        /* or column */
  justify-content: center;    /* main axis alignment */
  align-items: center;        /* cross axis alignment */
  gap: 1rem;                  /* space between children */
}
.child {
  flex: 1;                    /* grow to fill available space */
  flex-shrink: 0;             /* do not shrink below natural size */
}
```

This is how the navigation bar is built — a horizontal flex container.

**CSS Grid**

`display: grid` creates a 2D grid layout. Used for the demo card gallery:

```css
display: grid;
grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
gap: 1.25rem;
```

`auto-fill` creates as many columns as fit. `minmax(280px, 1fr)` means each column
is at least 280px wide, and columns share remaining space equally (`1fr`). This one
rule creates a responsive multi-column grid with no media queries.

**CSS custom properties**

```css
:root {
  --accent: #00d4ff;
}
.button {
  color: var(--accent);
}
```

Variables declared on `:root` are accessible everywhere. Think of them as global
constants — `#define ACCENT_COLOR 0x00d4ff` in C. The skin system works entirely
by overwriting these variables at runtime via JavaScript:
`document.documentElement.style.setProperty('--accent', '#ff00ff')`.

**Transitions**

```css
.card {
  transition: transform 0.2s, border-color 0.2s;
}
.card:hover {
  transform: translateY(-3px);
}
```

When `transform` changes (on hover), the browser animates it over 0.2 seconds.
This is entirely declarative — no JS, no `requestAnimationFrame`.

**Media queries**

```css
@media (max-width: 768px) {
  #demo-grid {
    grid-template-columns: 1fr;
  }
}
```

Rules inside `@media` only apply when the condition is true. This makes the grid
single-column on narrow screens. Comparable to `#ifdef` in C.

### Implementation Study

**Read `shell/shell.css` section by section.**

Lines 1-14 — `:root` variables. Every color, size, and shadow in the entire app
flows from these 10 values. The skin system replaces them at runtime.

```css
:root {
  --bg: #1a1a2e;           /* page background — deep navy */
  --bg-surface: #16213e;   /* cards, panels — slightly lighter navy */
  --text: #e0e0e0;         /* body text — off-white */
  --text-muted: #8888aa;   /* labels, hints — muted purple-grey */
  --accent: #00d4ff;       /* primary highlight — cyan */
  --accent-hover: #00b8e6; /* accent on hover — slightly darker */
  --border: #2a2a4a;       /* dividing lines — dark purple */
  --radius: 8px;           /* corner radius for all cards/buttons */
  --shadow: 0 2px 12px rgba(0,0,0,0.3);
  --nav-height: 56px;
  --code-panel-width: 420px;
}
```

Lines 16-24 — Global reset. `* { box-sizing: border-box; margin: 0; padding: 0; }`
plus `overflow: hidden` on body (prevents the page from scrolling — the panels
scroll internally instead).

Lines 26-91 — Navigation. `.shell-nav` is `position: fixed` (stays at top even
when content scrolls), `display: flex`, `z-index: 100` (floats above everything).
`.nav-spacer { flex: 1; }` pushes the controls to the right edge. `#back-btn`
starts with `display: none` — JS sets it to `display: inline-flex` when a demo loads.

Lines 93-218 — Hub view. `.hub-header h1` uses `background-clip: text` to apply
a gradient to the text itself — this is a pure CSS effect, no images. `#demo-grid`
uses the auto-fill grid pattern described above. `.demo-card:hover` lifts the card
with `translateY(-3px)` and adds a cyan glow shadow.

Lines 220-271 — Demo view. `#demo-view { display: flex; }` lays out three panels
side by side: the iframe container (`flex: 1` so it fills all remaining space),
the inspector panel, and the code panel. Both side panels start at `width: 0` and
animate to their open widths:

```css
#code-panel {
  width: 0;
  transition: width 0.3s ease;  /* slide animation */
}
#code-panel.open {
  width: var(--code-panel-width);  /* 420px */
}
```

This is a common CSS slide-panel pattern. The panel is always in the DOM; it just
has zero width until the `open` class is added by JavaScript.

Lines 275-590 — Inspector panel styles. Many small utility classes for the
attribute editor UI: `.inspector-attr-row`, `.inspector-attr-name`,
`.inspector-color-input`, etc. Worth scanning to understand how the inspector
panel's dense UI is constructed with simple CSS.

Lines 592-638 — Mobile media query. At `max-width: 768px`, the flex direction of
`#demo-view` switches to `column` (panels stack vertically), and the side panels
use `height` instead of `width` for their slide animation.

**Read `shared/styles/demo-chrome.css`.**

This stylesheet is linked by every demo. It defines `.demo-container`,
`.demo-header`, `.demo-area`, and `.controls`. Because it defines the same
`:root` CSS variables as `shell.css`, demos look consistent whether running
standalone or embedded in the shell.

**Read `shared/styles/reset.css`.**

Seven rules that normalize browser defaults. Every browser has slightly different
default margins, padding, font sizes, and box-sizing behavior. This file zeros
them out so styles behave consistently everywhere. Notice `font: inherit` on
form elements — without this, `<button>` and `<input>` use a different font
than the rest of the page.

**Read `shell/skins/default.svg` and `shell/skins/neon.svg`.**

Each skin is an SVG file with two parts:
1. A `<style>` block containing `:root { ... }` CSS variable overrides. This is
   what the skin system parses with the regex in `extractVariables()`.
2. Decorative SVG elements (grids, gradients, glows) that become a semi-transparent
   background layer at `opacity: 0.12`.

### Exercises

- [ ] In `shell/shell.css`, change `--accent: #00d4ff` to `--accent: #00ff88`.
      Save the file. Every cyan element in the app should immediately turn green
      (Vite hot-reloads CSS). Change it back when done.
- [ ] Add a hover animation to the demo cards. Find the `.demo-card:hover` rule
      and change `translateY(-3px)` to `translateY(-6px) scale(1.02)`. Verify
      the cards lift higher and enlarge slightly on hover.
- [ ] Add a rule to make the hub grid show exactly 2 columns on tablet screens.
      After the existing `@media (max-width: 768px)` block, add:
      ```css
      @media (min-width: 769px) and (max-width: 1100px) {
        #demo-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      ```
      Resize the browser window to verify.
- [ ] Open `shell/skins/neon.svg`. Change `--accent: #ff00ff` to
      `--accent: #ffcc00`. Select the Neon skin in the dropdown. Verify the
      accent color updates. Change it back.
- [ ] In `shared/styles/demo-chrome.css`, add a rule:
      ```css
      .demo-area {
        box-shadow: 0 0 30px rgba(0, 212, 255, 0.1);
      }
      ```
      Navigate to any demo and verify the demo area has a subtle cyan glow.

---

## Module 3: JavaScript Fundamentals for Web

**Goal:** Understand how JavaScript's key concepts map to C/Java, and read the utility
and build scripts fluently.

### Theory

**JavaScript vs C/Java: key differences**

*Dynamic typing.* Variables have no declared type. `let x = 5; x = "hello";` is valid.
Types are checked at runtime, not compile time.

*`var`, `let`, `const`.* Use `const` for values that won't be reassigned, `let` for
variables that will change. Ignore `var` (it has confusing scoping rules, it is legacy).

*Objects as dictionaries.* JS objects are hash maps with string keys:
```javascript
const obj = { name: "Alice", age: 30 };
obj.name;        // "Alice" — dot notation
obj["age"];      // 30 — bracket notation (useful for dynamic keys)
obj.email = "a@b.com";  // add new key at runtime
```
This is like a `std::unordered_map<std::string, void*>` in C++ but with nicer syntax.

*Arrays.* `const arr = [1, 2, 3]`. Arrays are objects with numeric keys and powerful
built-in methods: `.map()`, `.filter()`, `.reduce()`, `.forEach()`, `.sort()`,
`.find()`, `.some()`, `.every()`.

*Closures.* Functions can capture variables from their enclosing scope:
```javascript
function makeCounter() {
  let count = 0;            // captured variable
  return function() {
    count++;
    return count;
  };
}
const counter = makeCounter();
counter();  // 1
counter();  // 2
```
This is like a lambda capturing by reference in C++ (`[&]`), or a Java lambda
capturing a `final` variable.

*ES Modules.* Files explicitly export names, and importers explicitly request them:
```javascript
// math.js
export function add(a, b) { return a + b; }
export const PI = 3.14159;

// main.js
import { add, PI } from './math.js';
```
This is more like Java's `import` than C's `#include`. There is no header file;
the module system resolves dependencies at parse time.

*Async/await.* Network requests and file I/O are non-blocking. Instead of blocking
the thread (like `fread()` in C), you get a `Promise` that resolves later:
```javascript
async function fetchData(url) {
  const response = await fetch(url);   // waits here, but does NOT block the thread
  const data = await response.json();
  return data;
}
```
Under the hood this is a state machine similar to a coroutine. The `await` keyword
suspends the function and lets other code run until the network request completes.
This is conceptually similar to Java's `CompletableFuture`.

*DOM manipulation.* The document is a live object you can query and modify:
```javascript
const el = document.getElementById('my-div');
const els = document.querySelectorAll('.card');  // returns a NodeList
el.textContent = 'Hello';
el.style.color = 'red';
el.classList.add('active');
el.classList.remove('hidden');
```

*Events.* User interactions fire events that you subscribe to:
```javascript
button.addEventListener('click', (event) => {
  console.log('clicked!', event.target);
});
```
This is the Observer pattern. `event.target` is the element that was clicked.
`addEventListener` registers a callback (a closure) for when the event fires.

*LocalStorage.* A synchronous key-value store that persists across page reloads:
```javascript
localStorage.setItem('theme', 'neon');
const theme = localStorage.getItem('theme');  // 'neon'
localStorage.removeItem('theme');
```
Equivalent to writing a small config file, but for browser data.

### Implementation Study

**Read `shared/svg-utils.js`.**

This is the best starting file because it has no dependencies and does simple,
understandable things.

`serializeSVG(svgEl)` — calls `XMLSerializer().serializeToString(el)`. The browser
has a built-in XML serializer that converts a DOM element to its XML string
representation. This is like `toString()` for DOM nodes.

`parseSVG(svgString)` — calls `DOMParser().parseFromString(str, 'image/svg+xml')`.
The inverse operation. Parses an XML string back to a DOM element. Notice the error
check: `doc.querySelector('parsererror')` — if parsing fails, the browser inserts a
`<parsererror>` element instead of throwing. This is a quirk you must handle manually.

`parseViewBox(vb)` — splits a string like `"-100 -100 200 200"` on whitespace/commas
and converts each part to a number with `Number()`. Returns `{ x, y, width, height }`.
Notice the destructuring assignment: `const [x, y, width, height] = array`.

`createSVGElement(tag, attrs, parent)` — demonstrates the SVG namespace requirement.
You cannot create SVG elements with `document.createElement('circle')` — that creates
an HTML element. You must use `document.createElementNS(NS, 'circle')` where `NS` is
`'http://www.w3.org/2000/svg'`. This is because SVG and HTML share the DOM but have
different XML namespaces.

`getSVGPoint(svg, event)` — converts a mouse position (in screen pixels) to SVG
coordinate space. The `getScreenCTM()` method returns the Current Transformation
Matrix: the combined matrix of all transforms applied to the SVG element (position,
scale, rotation). Inverting it and multiplying by the screen point gives you the
SVG-space coordinate. This is standard matrix math — the same math used in OpenGL
for view-to-world space transforms.

**Read `scripts/build-catalog.js`.**

This is a Node.js script, not browser code. It runs with `node` directly, not in
a browser. Key differences from browser JS:
- Has access to the filesystem via the `fs` module (no filesystem access in browsers).
- Uses `import { readdirSync, readFileSync, writeFileSync }` from `'fs'` — Node's
  standard library. Comparable to `#include <stdio.h>` in C.
- `fileURLToPath(import.meta.url)` and `dirname()` compute the directory containing
  the script file — equivalent to `__FILE__` and `dirname()` in C.

The algorithm: scan all directories in `demos/`, skip ones starting with `_` or `.`,
read each `manifest.json`, build an array of catalog entries, write
`demos-catalog.json`. Exactly what you would write in C with `opendir()`/`readdir()`.

The `for...of` loop over `readdirSync(demosDir).sort()` is a sorted directory listing.
`JSON.parse(readFileSync(path, 'utf-8'))` reads a file and parses it as JSON — one
line where C would need `fopen`, `fread`, `fclose`, and then a JSON library call.

**Read `scripts/new-demo.js`.**

`process.argv` is the array of command-line arguments, exactly like `argc`/`argv` in
C's `main()`. `process.argv[0]` is `node`, `[1]` is the script path, `[2]` onward
are user-provided arguments. Hence:
```javascript
const [,, id, title, category] = process.argv;
```
This destructures the array, skipping the first two elements with `,`.

`cpSync(templateDir, demoDir, { recursive: true })` copies a directory recursively —
like `cp -r` in bash or `CopyFileEx` in Win32.

The string replacement:
```javascript
html = html.replace(/Demo Title/g, manifest.title);
```
is a regex substitution with the `g` (global) flag to replace all occurrences, exactly
like `sed 's/Demo Title/New Title/g'`.

### Exercises

- [ ] Open the browser Console tab with the hub page loaded. Type each of these
      expressions and observe the results:
      - `document.querySelectorAll('.demo-card').length` (should be 46)
      - `document.querySelector('.hub-header h1').textContent`
      - `window.location.href`
      - `localStorage.getItem('svg-playground-skin')`

- [ ] Add a new utility function to `shared/svg-utils.js`:
      ```javascript
      /** Returns the center point of an SVG element's bounding box */
      export function getCenter(el) {
        const bbox = el.getBBox();
        return { x: bbox.x + bbox.width / 2, y: bbox.y + bbox.height / 2 };
      }
      ```
      Verify the file saves without errors (Vite will log any syntax problems).

- [ ] Modify `scripts/build-catalog.js` to also log a count of demos per category.
      After the `writeFileSync` call, add:
      ```javascript
      const categories = {};
      catalog.forEach(d => {
        categories[d.category] = (categories[d.category] || 0) + 1;
      });
      console.log('Demos per category:', categories);
      ```
      Run `node scripts/build-catalog.js` and verify the output.

- [ ] Write a standalone script `scripts/list-demos.js` that reads
      `demos-catalog.json` and prints each demo's title and category. Run it with
      `node scripts/list-demos.js`. Skeleton:
      ```javascript
      import { readFileSync } from 'fs';
      const catalog = JSON.parse(readFileSync('./demos-catalog.json', 'utf-8'));
      catalog.forEach(demo => console.log(`${demo.id}: ${demo.title} [${demo.category}]`));
      ```

---

## Module 4: SVG — The Star of the Show

**Goal:** Understand SVG's coordinate system, all primitive elements, the path `d`
attribute, gradients, filters, and animation. Use the demos as interactive references.

### Theory

**What is SVG?**

SVG (Scalable Vector Graphics) is an XML-based image format where the image is
described as geometric instructions rather than a grid of pixels. A circle is not
stored as colored pixels — it is stored as `<circle cx="50" cy="50" r="40"/>` and the
browser draws it from those parameters at whatever size is needed.

This is the fundamental difference from PNG/JPEG: vector graphics are described
mathematically and rasterized on-the-fly at display resolution, making them
resolution-independent.

**The coordinate system and viewBox**

Every SVG has two coordinate systems:

1. **Viewport**: the pixel area on screen where the SVG is displayed. Set by the
   `width` and `height` attributes (or CSS).
2. **User space (viewBox)**: the internal coordinate system used by the SVG content.
   Set by the `viewBox="min-x min-y width height"` attribute.

```xml
<svg width="400px" height="400px" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40"/>
</svg>
```

The viewport is 400×400 pixels. The viewBox is 100×100 units. The browser scales
everything by 4× (400/100). The circle at (50,50) with radius 40 in user space
renders at (200,200) with radius 160 pixels.

`viewBox="-100 -100 200 200"` (used in demo 01) sets the origin at center. Now
`cx="0" cy="0"` is the center of the SVG, and coordinates run from -100 to 100.

`preserveAspectRatio` controls what happens when the viewport and viewBox have
different aspect ratios — whether to letterbox, stretch, or crop.

**Basic shapes**

```xml
<rect x="10" y="10" width="80" height="60" rx="5"/>
<circle cx="50" cy="50" r="40"/>
<ellipse cx="50" cy="50" rx="40" ry="20"/>
<line x1="0" y1="0" x2="100" y2="100"/>
<polyline points="0,0 50,100 100,0"/>
<polygon points="50,0 100,100 0,100"/>
```

Study these interactively in `demos/06-shape-primitives`. Move the sliders and watch
the attribute values update in the code panel on the right.

**The path element**

`<path d="..."/>` is the most powerful SVG element. The `d` attribute contains a
mini-language of drawing commands:

| Command | Meaning | Parameters |
|---|---|---|
| `M x y` | Move to (pen up) | Absolute position |
| `m dx dy` | Move to (relative) | Relative offset |
| `L x y` | Line to | Absolute position |
| `l dx dy` | Line to (relative) | Relative offset |
| `H x` | Horizontal line to | x coordinate |
| `V y` | Vertical line to | y coordinate |
| `C x1 y1 x2 y2 x y` | Cubic bezier curve | Two control points + end |
| `Q x1 y1 x y` | Quadratic bezier | One control point + end |
| `A rx ry rot laf sf x y` | Arc | Ellipse parameters + end |
| `Z` | Close path | (connects back to M) |

Lowercase letters are relative to the current position; uppercase are absolute.

Example from demo 01, the starburst spike:
```
M 0,-78  L 8,-20  L 0,-8  L -8,-20 Z
```
This draws a diamond shape: move to the tip (0,-78), line to (8,-20), line to the
waist (0,-8), line to (-8,-20), close back to tip.

Study paths interactively in `demos/05-path-commands`.

**Fill and stroke**

Every shape can be painted with `fill` (interior) and `stroke` (outline):
```xml
<circle cx="50" cy="50" r="40" fill="#ff6b6b" stroke="#cc0000" stroke-width="3"/>
```

Colors accept: hex (`#ff6b6b`), `rgb(255,107,107)`, named colors (`red`), or
`none`/`transparent`. `fill="none"` with `stroke` gives outlines only.

**Gradients**

Gradients are defined in `<defs>` and referenced by `fill="url(#gradientId)"`:

```xml
<defs>
  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
    <stop offset="0%"   stop-color="#ff0000"/>
    <stop offset="100%" stop-color="#0000ff"/>
  </linearGradient>
</defs>
<rect fill="url(#grad)" width="100" height="50"/>
```

Radial gradients work the same way but with `<radialGradient>` and `cx`/`cy`/`r`
instead of `x1`/`y1`/`x2`/`y2`. Study these interactively in
`demos/07-gradient-studio`.

**Groups and transforms**

`<g>` groups elements. Transforms applied to a `<g>` affect all children:
```xml
<g transform="translate(50, 50) rotate(45) scale(2)">
  <circle cx="0" cy="0" r="10"/>
  <rect x="-5" y="-5" width="10" height="10"/>
</g>
```
Transforms compose left-to-right: translate first, then rotate, then scale.

**Defs and use**

Define a reusable element once in `<defs>`, then stamp it multiple times with `<use>`:
```xml
<defs>
  <circle id="dot" cx="0" cy="0" r="5" fill="red"/>
</defs>
<use href="#dot" x="10" y="10"/>
<use href="#dot" x="50" y="30"/>
<use href="#dot" x="90" y="60"/>
```
This is like defining a function and calling it multiple times.

**Filters**

SVG filters apply image processing to elements. They are defined in `<defs>` and
applied with `filter="url(#filterId)"`:

```xml
<defs>
  <filter id="blur">
    <feGaussianBlur stdDeviation="3"/>
  </filter>
</defs>
<circle cx="50" cy="50" r="40" filter="url(#blur)"/>
```

Filter primitives can be chained: the output of one feeds into the next via
`result`/`in` attributes. Study the full pipeline interactively in
`demos/17-filter-pipeline`. Key primitives:

- `feGaussianBlur` — Gaussian blur
- `feColorMatrix` — color transform (hue shift, desaturate, etc.)
- `feDropShadow` — drop shadow shorthand
- `feTurbulence` — Perlin noise generator (used for clouds, water, fire)
- `feDisplacementMap` — warps pixels based on a displacement source
- `feComposite` — combine two images (like Photoshop blend modes)
- `feMerge` — stack multiple results

**SMIL Animation**

SVG has a built-in declarative animation system (SMIL — Synchronized Multimedia
Integration Language). Animations are child elements of the element they animate:

```xml
<circle cx="10" cy="50" r="20">
  <animate attributeName="cx"
    from="10" to="90"
    dur="2s"
    repeatCount="indefinite"/>
</circle>

<rect transform="rotate(0, 50, 50)">
  <animateTransform attributeName="transform"
    type="rotate"
    from="0 50 50" to="360 50 50"
    dur="3s"
    repeatCount="indefinite"/>
</rect>
```

This requires zero JavaScript. The browser's rendering engine handles the animation.
Study this interactively in `demos/22-smil-animation`.

**SVG vs Canvas**

| Feature | SVG | Canvas |
|---|---|---|
| Paradigm | Vector (retained mode) | Raster (immediate mode) |
| Output | DOM elements | Pixel buffer |
| Scaling | Always sharp | Fixed resolution |
| Hit testing | `el.addEventListener('click')` | Manual math |
| Animation | CSS/SMIL/JS | `requestAnimationFrame` loop |
| Complex paths | Built-in | `ctx.beginPath()` etc. |
| Performance | Many elements = slow | Many pixels = slow |

Demo 01 shows both side by side. The SVG uses DOM elements; the canvas uses the
`CanvasRenderingContext2D` immediate-mode API with `ctx.arc()`, `ctx.fillRect()`, etc.

### Implementation Study

**Study `demos/01-infinite-scaling/index.html` SVG content (lines 200-328).**

Focus on the `<defs>` block:
- `radialGradient#bgGrad` — two stops, used as the background circle fill.
- `linearGradient#starGrad` — three stops at 0%/50%/100%, used for the starburst.
- `filter#glow` — `feGaussianBlur` feeding into `feMerge`. The merge node combines
  the blurred copy with the `SourceGraphic` (original), creating a glow effect.
- `filter#textShadow` — `feDropShadow` for the "SVG" text label.

Notice how nothing inside `<defs>` is rendered by itself — it is only rendered when
referenced by `fill="url(#bgGrad)"` or `filter="url(#glow)"`.

Follow the SVG content after `</defs>`:
- The background `<circle fill="url(#bgGrad)"/>` uses the radial gradient.
- The concentric ring circles have `fill="none"` and only a `stroke` — they are
  outlines only. Very thin strokes (`stroke-width="0.3"`) in user space units that
  stay razor-thin regardless of zoom.
- The `<g id="ticks">` groups 12 tick marks. Each is a short `<line>` with a
  `transform="rotate(N)"` — all rotating around the SVG origin (0,0). This is why
  `viewBox="-100 -100 200 200"` was chosen: the origin is the center, making
  rotation math trivial.
- The starburst `<path d="M 0,-78 L 8,-20 ...">` encodes multiple subpaths in one
  `d` attribute (separated by `M` commands). Each `Z` closes a subpath.

**Study `shell/skins/default.svg`.**

Notice:
- The `<style>:root { ... }</style>` block inside SVG. SVG supports embedded CSS.
  The skin system extracts these variables with a regex and applies them to the shell
  document.
- `<pattern id="grid" patternUnits="userSpaceOnUse">` — a repeating tile pattern.
  The `<path d="M 40 0 L 0 0 0 40">` inside draws two sides of a square grid cell.
- `<rect width="100%" height="100%" fill="url(#grid)"/>` — fills the entire SVG
  with the repeating grid pattern.

**Open and use these demos interactively while reading theory:**

- `demos/06-shape-primitives` — adjust every slider, watch attributes change.
- `demos/07-gradient-studio` — build gradients, observe `x1`/`y1`/`x2`/`y2` effect.
- `demos/14-viewbox-explorer` — drag the viewBox handles, understand pan/zoom.
- `demos/22-smil-animation` — inspect the SVG source, see SMIL in action.
- `demos/05-path-commands` — trace path commands visually.

For each demo: open the code panel (`</>` button), inspect the SVG source, then use
the SVG Inspector (Inspect button) to click individual elements and see their
attributes.

### Exercises

- [ ] Create `exercise-svg.html` as a standalone file. Draw an SVG with:
  - A `<rect>` with rounded corners and a linear gradient fill.
  - A `<circle>` with a radial gradient fill.
  - A `<text>` element centered in the SVG.
  - A `<defs>` block containing both gradients.
  Open it directly in your browser (no server needed).

- [ ] In `shell/skins/default.svg`, add a decorative concentric circle inside the
  existing decorative elements:
  ```xml
  <circle cx="960" cy="540" r="400" fill="none" stroke="#00d4ff" stroke-width="0.5" opacity="0.05"/>
  ```
  Reload the app and verify the new ring appears in the background.

- [ ] In `demos/_template/index.html`, add a SMIL animation to the SVG:
  ```xml
  <circle cx="400" cy="250" r="20" fill="var(--accent)">
    <animate attributeName="r" values="20;60;20" dur="2s" repeatCount="indefinite"/>
  </circle>
  ```
  Navigate to the template demo (create one with `npm run new-demo _test "Test" core`)
  and verify the animation plays.

- [ ] In the browser Console while viewing demo 06, type:
  ```javascript
  document.querySelector('circle').setAttribute('fill', '#ff0000');
  ```
  Observe the circle turn red. This is live DOM manipulation of SVG from the console.

---

## Module 5: The PostMessage Protocol

**Goal:** Understand how the shell and demo communicate across the iframe boundary.
Trace a complete message flow from demo load to live code edit.

### Theory

**iframes as subprocesses**

An `<iframe>` loads a completely separate HTML document. It has its own:
- DOM tree
- JavaScript global scope (`window` object)
- CSS scope
- URL (which can be a different origin)

The parent page cannot access `iframe.contentDocument` if the iframe has a different
origin (domain) — this is the **same-origin policy**, the browser's security sandbox.
In this app, both the shell and demo are served from `localhost`, so they are
same-origin and direct access is technically allowed. However the app uses
`postMessage` anyway, which is the proper, cross-origin-safe approach.

Think of the iframe as a subprocess spawned with `fork()/exec()` in Unix: it has its
own memory space, and the only communication channel is IPC. Here that IPC mechanism
is `window.postMessage()`.

**window.postMessage()**

```javascript
// Sender (shell, sending to demo):
iframe.contentWindow.postMessage(
  { type: 'code-update', code: '<svg>...</svg>' },  // data (any serializable value)
  '*'                                                 // target origin ('*' = any)
);

// Receiver (demo, in its own window):
window.addEventListener('message', (event) => {
  console.log(event.data);    // the object sent above
  console.log(event.origin);  // the sender's origin
  console.log(event.source);  // reference to sender's window
});
```

This is exactly like a Unix pipe or socket: one side writes, the other side reads.
The data is serialized (structured clone algorithm — similar to Java serialization or
JSON serialization) before crossing the boundary.

**Event-driven architecture**

This app uses an entirely event-driven communication model:
- No polling (no `setInterval` checking for new messages).
- No shared memory (no global variables shared between shell and demo).
- Only messages: typed, named payloads passed over the postMessage channel.

This is the Observer pattern applied to IPC. Each side registers event handlers and
reacts to what arrives.

### Implementation Study

**Read `shared/demo-contract.js` in full.**

This is the contract both sides of the channel agree to. Reading it tells you
everything about how shell and demo communicate.

`PROTOCOL = 'svg-playground'` and `VERSION = 1` — every message includes these fields.
The receiver checks `data?.protocol !== PROTOCOL` and ignores messages that fail this
check. This prevents accidentally processing messages from browser extensions, analytics
scripts, or other iframes that might be sending unrelated messages.

`MSG` enum — the complete vocabulary of message types. Six message types:
- Shell sends: `SKIN_CHANGE`, `CODE_UPDATE`, `REQUEST_SOURCE`
- Demo sends: `DEMO_READY`, `SOURCE_RESPONSE`, `TITLE_UPDATE`

`sendToShell(type, payload)` — wraps `window.parent.postMessage(...)`. The guard
`if (window.parent === window) return` handles standalone mode: when you open a demo
directly in the browser (not embedded in the shell), `window.parent` is `window`
itself. The demo still works; it just skips the postMessage call.

`onMessage(handler)` — adds a `message` event listener, filters by protocol, and
returns a cleanup function. The cleanup function calls `removeEventListener` — this
is the standard JS pattern for unsubscribing from events (compare to `signal()` in
Unix or `removeActionListener` in Java Swing).

`initDemo(options)` — the demo's entry point. It calls `onMessage()` to listen for
incoming messages from the shell, then calls `sendToShell(MSG.DEMO_READY, ...)` to
announce readiness. This handshake pattern (demo announces ready, shell responds
with state) ensures the shell does not try to communicate before the demo is
initialized.

`getSVGSource()` — uses `XMLSerializer` to convert the main SVG element to a string.
The selector `svg.demo-svg, svg[data-demo], svg:not([data-shell])` finds the demo SVG
while excluding the shell's own SVG elements (which carry `data-shell="true"`).

`replaceSVG(svgString)` — parses the updated SVG string back to a DOM element and
swaps it in. Used by the code panel for live editing. The `importNode(newSvg, true)`
call is necessary because the parsed element comes from a different `Document` object
(the DOMParser creates its own document); `importNode` copies it into the current
document's ownership.

**Trace the complete message flow.**

Follow these steps with the code open:

1. **Demo loads**: `shell.js` sets `demoIframe.src = 'demos/01-infinite-scaling/index.html'`.

2. **Demo initializes**: `demos/01-infinite-scaling/demo.js` calls `initDemo()`.
   Inside `initDemo()`, `sendToShell(MSG.DEMO_READY, { title, source })` fires.

3. **Shell receives DEMO_READY**: In `shell.js` `initShell()`, the `window.addEventListener('message')` handler receives the message. It calls `setSource(data.source)`, which puts the SVG source into the CodeMirror editor.

4. **User clicks code toggle**: `togglePanel()` adds `class="open"` to `#code-panel`,
   triggering the CSS slide animation. The editor is now visible with the SVG source.

5. **User edits code**: CodeMirror's `updateListener` fires `onChangeCallback(code)`.
   In `shell.js`, this callback sends `code-update` to the demo:
   ```javascript
   demoIframe.contentWindow.postMessage({
     protocol: 'svg-playground', version: 1,
     type: 'code-update', code
   }, '*');
   ```

6. **Demo receives CODE_UPDATE**: `onMessage()` handler in `initDemo()` fires.
   `onCodeUpdate(data.code)` is called. In `demo.js`, this calls `replaceSVG(code)`
   from `demo-contract.js`, swapping the live SVG.

7. **User changes skin**: `applySkin()` in `skin-system.js` fetches the SVG file,
   extracts variables, applies them to the shell document, then calls `notifyDemo()`
   which sends `skin-change` with the variables object to the demo.

8. **Demo receives SKIN_CHANGE**: `initDemo()` calls `applySkinVariables(data.variables)`,
   updating `:root` CSS variables in the demo document. The SVG elements that reference
   `var(--accent)` update instantly.

### Exercises

- [ ] Add `console.log` to trace every message in both directions. In `shell.js`,
      inside the `window.addEventListener('message')` handler, add:
      ```javascript
      console.log('[Shell received]', data.type, data);
      ```
      In `shared/demo-contract.js`, inside `sendToShell()`, add:
      ```javascript
      console.log('[Demo sending]', type, payload);
      ```
      Load a demo and watch the Console. You should see the DEMO_READY message.

- [ ] Build a minimal 2-file postMessage test. Create `test-parent.html` and
      `test-child.html` anywhere on your machine:

      `test-child.html`:
      ```html
      <!DOCTYPE html><html><body>
      <p id="msg">waiting...</p>
      <script>
        window.addEventListener('message', e => {
          document.getElementById('msg').textContent = e.data;
        });
      </script>
      </body></html>
      ```

      `test-parent.html`:
      ```html
      <!DOCTYPE html><html><body>
      <iframe id="child" src="test-child.html"></iframe>
      <button onclick="document.getElementById('child').contentWindow.postMessage('Hello from parent!', '*')">
        Send message
      </button>
      </body></html>
      ```

      Open `test-parent.html` in a browser (must be served, not file://) and click
      the button. Verify the child iframe updates.

- [ ] Add a new message type `PING`/`PONG` to `demo-contract.js`. Add `PING` to the
      `MSG` enum. In `initDemo()`, handle an incoming `PING` by calling
      `sendToShell(MSG.PONG, { timestamp: Date.now() })`. Add `PONG` to the enum.
      In `shell.js`, send a ping after the demo loads and log the pong response.

---

## Module 6: The Shell — The Orchestrator

**Goal:** Understand how `shell.js`, `skin-system.js`, and `code-panel.js` work
together to create the application runtime.

### Theory

**Single Page Application (SPA)**

A traditional website loads a new HTML file for each page navigation (full page
reload). An SPA loads once and updates the DOM in place to simulate page navigation.
This makes transitions feel instantaneous since no network round-trip is needed.

This app is an SPA. There is only one HTML file (`index.html`). Navigation between
the hub and individual demos changes the DOM (show/hide `hub-view` and `demo-view`)
rather than loading new pages.

**Hash-based routing**

The URL has the form `http://localhost:5173/#01-infinite-scaling`. The `#` part is
the **hash** (also called the fragment). The browser never sends the hash to the
server — it is purely client-side state. Changing `window.location.hash` does not
reload the page.

When you click a demo card, the `<a href="#01-infinite-scaling">` changes the hash.
The browser fires a `hashchange` event. The shell listens for this event and loads
the appropriate demo. When you press the back button, the hash reverts and the
`hashchange` fires again.

This is a simple but effective routing strategy that requires zero server configuration.
More sophisticated SPAs use the History API (`pushState`) instead, but hash routing
works fine for this use case.

**Lazy loading**

The CodeMirror editor is not loaded until the user first opens the code panel. This
pattern is called lazy loading or on-demand loading:

```javascript
// Not loaded at startup — only when first needed
async function loadEditor() {
  const [{ EditorView, basicSetup }, { xml }, { oneDark }] = await Promise.all([
    import('codemirror'),
    import('@codemirror/lang-xml'),
    import('@codemirror/theme-one-dark')
  ]);
  // ...create editor...
}
```

`import()` as a function (dynamic import) returns a Promise. `Promise.all([...])` runs
multiple imports in parallel and waits for all of them. This is equivalent to
parallel async I/O in Java's `CompletableFuture.allOf()`.

Lazy loading improves initial page load time: the large CodeMirror library is only
downloaded if the user actually opens the code panel.

### Implementation Study

**Read `shell/shell.js` in full.**

`initShell()` is the application entry point called from `index.html`. Walk through
what it wires up:

1. Gets all DOM element references by ID (`getElementById`).
2. Calls `initCodePanel(container, callback)` — passes the editor container element
   and an onChange callback that sends `code-update` to the demo.
3. Wires the `code-toggle` button: `togglePanel()` adds/removes the `open` class.
4. Populates the `<select>` element for skins using `getSkins()`. Notice the template
   literal: `` `<option value="${s.id}">${s.name}</option>` ``. Template literals are
   JS's equivalent of Java's `String.format()` or C's `sprintf()`.
5. Calls `initInspector(...)` and `initInspectorPanel(...)`.
6. Wires the inspector toggle button.
7. Wires the back button: `window.location.hash = ''` clears the hash, which triggers
   `hashchange`, which calls `showHub()`.
8. Adds the `message` event listener for demo messages.
9. Calls `initSkins(demoIframe)` — loads the saved or default skin.
10. Calls `handleRoute()` — checks the current hash immediately on load (handles
    direct links like `http://localhost:5173/#06-shape-primitives`).
11. Adds `hashchange` listener for subsequent navigations.

`handleRoute()` — strips the `#` with `.slice(1)`, calls `loadDemo(hash)` if non-empty,
otherwise `showHub()`.

`showHub()` and `loadDemo(demoId)` — these are the two view states. Notice how they
work: both toggle the `hidden` class on `#hub-view` and `#demo-view`. `loadDemo` also
sets `demoIframe.src = 'demos/${demoId}/index.html'` and registers an `onload` handler
that waits 300ms (for the demo's JS to run) before requesting the SVG source.

`buildHub()` — fetches `demos-catalog.json` (generated by `build-catalog.js`), renders
all demo cards as HTML strings joined with `.join('')`, inserts them into `#demo-grid`
with `.innerHTML = ...`. Then wires search and category filter.

`filterDemos()` — iterates all `.demo-card` elements, checks each against the search
query and category filter using `textContent.toLowerCase().includes(q)`, and toggles
the `hidden` class. This is a purely DOM-based filter: no re-rendering, just
show/hide.

**Read `shell/skin-system.js` in full.**

The `SKINS` object maps skin IDs to file names. `getSkins()` converts this to an
array for the dropdown.

`applySkin(skinId)` is async because it `fetch()`es the SVG file. The flow:
1. `fetch()` the SVG file from the server.
2. `.text()` converts the Response to a string.
3. `extractVariables(svgText)` parses CSS vars from the SVG's `<style>` block.
4. `applyVariablesToDocument(variables)` updates `:root` CSS vars on the shell.
5. `applySkinDecor(svgText)` inserts the SVG as a `position:fixed` background layer.
6. `notifyDemo(skinId, variables)` sends `skin-change` to the demo iframe.
7. `localStorage.setItem('svg-playground-skin', skinId)` persists the choice.

`extractVariables(svgText)` — this regex deserves attention:
```javascript
const match = svgText.match(/:root\s*\{([^}]+)\}/);
// Matches the content inside :root { ... }
const declarations = match[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g);
// Finds every --property: value; pair
```
`matchAll()` returns an iterator of all regex matches. `for (const [, prop, value] of declarations)` destructures each match (skip index 0 which is the full match, take
groups 1 and 2).

**Read `shell/code-panel.js` in full.**

`initCodePanel(container, onChange)` — just stores references. No editor is created
yet.

`setSource(svgSource)` — called when a demo sends its SVG. First formats the XML with
`formatXml()`, then calls `loadEditor()` if the editor has not been created yet.
After the editor exists, dispatches a document-replace operation.

`loadEditor()` — the dynamic import pattern. Creates a CodeMirror 6 `EditorView` with
extensions:
- `basicSetup` — default keybindings, line numbers, undo/redo.
- `xml()` — XML/SVG syntax highlighting.
- `oneDark` — the dark theme.
- `EV.updateListener.of(update => ...)` — fires on every document change.
- A custom theme overriding height and font.

The `loadFallbackEditor()` creates a plain `<textarea>` if CodeMirror fails to load.
It even mimics the CodeMirror API (`editorView.dispatch`, `editorView.state.doc`) so
the rest of the code does not need to know which editor is active.

`formatXml(xml)` — a hand-written XML pretty-printer. Splits on `>\n<`, tracks
indentation level by detecting opening vs. closing tags, rebuilds with two-space
indentation. Not robust for all XML edge cases, but good enough for SVG.

### Exercises

- [ ] Add a "next demo" and "previous demo" button. In `index.html`, add two buttons
      to the nav:
      ```html
      <button id="prev-btn" class="nav-btn" style="display:none">&#8592; Prev</button>
      <button id="next-btn" class="nav-btn" style="display:none">Next &#8594;</button>
      ```
      In `shell.js`, after the back button handler, add logic to find the current demo
      in the catalog array and load the adjacent one. Show the buttons when a demo is
      active (alongside the back button logic).

- [ ] Make the code panel remember its open/closed state in localStorage. In
      `shell.js`, after `togglePanel(codePanel)`:
      ```javascript
      const open = togglePanel(codePanel);
      localStorage.setItem('code-panel-open', open);
      ```
      On startup in `initShell()`, after `initCodePanel(...)`, read and restore:
      ```javascript
      if (localStorage.getItem('code-panel-open') === 'true') {
        codePanel.classList.add('open');
      }
      ```

- [ ] Add a fifth skin. Create `shell/skins/forest.svg`:
      ```xml
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" data-skin="forest" data-name="Forest">
        <style>
          :root {
            --bg: #0d1a0d;
            --bg-surface: #0f2010;
            --text: #d0e8d0;
            --text-muted: #6a9a6a;
            --accent: #44cc44;
            --accent-hover: #33aa33;
            --border: #1a3a1a;
            --radius: 8px;
            --shadow: 0 2px 12px rgba(0,0,0,0.4);
          }
        </style>
        <rect width="100%" height="100%" fill="#0a1a0a"/>
        <circle cx="960" cy="200" r="300" fill="#44cc44" opacity="0.02"/>
      </svg>
      ```
      Add it to `SKINS` in `skin-system.js`:
      ```javascript
      forest: { name: 'Forest', file: 'forest.svg' },
      ```
      Verify it appears in the skin dropdown and changes the app colors.

- [ ] Add keyboard navigation: pressing the right arrow key advances to the next demo,
      left arrow goes to the previous. Add a `keydown` listener to `window` in
      `shell.js`. Guard it so it only fires when viewing a demo (not the hub).

---

## Module 7: The Inspector — DevTools in Your App

**Goal:** Understand how the inspector injects behavior into the demo iframe, how it
renders an overlay without touching the demo's DOM, and how the panel wires live
attribute editing.

### Theory

**Script injection via eval**

The shell cannot add event listeners to the demo iframe's DOM directly without
violating separation of concerns. Instead, it injects a self-contained script string
into the iframe using `contentWindow.eval(scriptString)`.

`eval()` executes a string as JavaScript code in the current context. When called as
`iframe.contentWindow.eval(...)`, it runs in the iframe's global scope. This is like
`ptrace`/code injection in systems programming — powerful but requires trust (works
because both pages are same-origin).

The injected script (`INJECT_SCRIPT`) is a self-contained IIFE (Immediately Invoked
Function Expression) — a function that calls itself to create its own scope and avoid
polluting the iframe's global namespace. It uses `window.__svgInspectorActive` as a
guard to prevent double-injection.

**getBoundingClientRect and overlays**

`element.getBoundingClientRect()` returns the element's position and size in
**viewport coordinates** (pixels from the top-left corner of the browser window).
The inspector sends this bounding box data to the shell via postMessage.

The shell renders highlight boxes as absolutely-positioned `<div>` elements on top of
the iframe. The crucial insight: because the demo iframe and the overlay div are in
the same viewport, the bounding box coordinates from `getBoundingClientRect()` in
the iframe match the pixel positions in the shell's layout. The overlay div is
positioned to exactly overlap the highlighted element.

**Debouncing**

When the user types in an attribute text field, firing a postMessage on every
keystroke would be wasteful — most intermediate values (like "1", "14", "140") are
not useful. Debouncing delays the action until the user stops typing:

```javascript
let timer = null;
input.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    mutateAttribute(input.dataset.attr, input.value);
  }, 150);
});
```

Every keypress resets the 150ms timer. The actual postMessage only fires 150ms after
the last keypress. This is a standard UI technique for reducing update frequency.

### Implementation Study

**Read `shell/inspector.js` in full.**

`INJECT_SCRIPT` string (lines 29-190) — this entire string is sent into the demo
iframe via `eval()`. Read it as if it were a separate JS file:

- `getSVGs()` — finds all SVG elements in the demo that lack `data-shell="true"`.
  This excludes the skin background SVG which is injected by `applySkinDecor()`.
- `getPath(el)` — walks up the DOM tree to build a CSS selector string like
  `"svg > g.layer > circle#ball"`. Limited to 6 ancestors to keep labels short.
- `getAttrs(el)` — iterates `el.attributes` (a `NamedNodeMap`) to collect all
  attribute name-value pairs as a plain object.
- `getBBoxInfo(el)` — calls `getBoundingClientRect()` and returns a plain object
  (not the `DOMRect` object, which is not serializable by `postMessage`).
- `getComputed(el)` — calls `getComputedStyle(el)` to get resolved CSS values. Note
  that for SVG elements, properties like `fill` reflect the actual rendered color
  even when set via CSS classes or inheritance.
- `sendInfo(type, el)` — packages all the above into a postMessage payload.
- `onMouseMove` and `onClick` — the event handlers added to SVG elements when
  the inspector is enabled. The `true` argument to `addEventListener` uses the
  capture phase — handlers fire during the capture phase before reaching the target,
  which lets the inspector intercept clicks that demo elements might handle.
- The `inspector-mutate` handler applies `setAttribute` or `removeAttribute` to the
  currently selected element based on messages from the shell.

Shell-side API:

`initInspector()` — creates the overlay `<div>` and appends it to
`.demo-frame-container`. The overlay has `pointer-events: none` so it does not
intercept mouse events intended for the iframe.

`injectScript()` — calls `demoIframe.contentWindow.eval(INJECT_SCRIPT)`. The
`try/catch` handles the case where `eval` might fail due to browser security
policies. Notice `onDemoLoad()` calls `injectScript()` again with a 500ms delay
whenever a new demo loads — the new demo has a fresh document without the injected
listeners.

`renderHoverHighlight(data)` — creates or reuses a `.inspector-hover-box` div and
sets its `style.cssText` to position and size it based on `data.bbox`. Calculates
label position above the box (or below if near the top of the viewport).

**Read `shell/inspector-panel.js` in full.**

`COLOR_ATTRS` and `RANGE_ATTRS` — these two constants determine which attributes get
special inputs. `COLOR_ATTRS` is a `Set` for O(1) lookups. `RANGE_ATTRS` is an
object mapping attribute names to `{ min, max, step }` — notice it covers geometry
attributes (`r`, `cx`, `cy`, `x`, `y`, `width`, `height`) as well as visual ones
(`opacity`, `stroke-width`).

`showElementInfo(data)` — builds the entire panel HTML as a string with template
literals, then sets `panelEl.innerHTML = htmlString`. This "replace the whole DOM"
approach is simple but effective for a panel that fully re-renders on every selection.

The attribute sorting logic sorts `visualFirst` attributes before alphabetical
remainder. `Array.sort()` with a comparator: if both attributes are in the priority
list, sort by their position; if only one is, it wins; otherwise alphabetical.

`buildAttrRow(name, value)` — generates the HTML for one attribute row. Conditionally
includes a `<input type="color">` for color attributes and `<input type="range">` for
numeric attributes. The `data-attr` attribute on each input stores the attribute name
for use in event handlers.

`wireAttrEditing()` — attaches event listeners after the HTML is injected into the
DOM. Notice the three types of inputs each have different update strategies:
- Text inputs: debounced (150ms delay).
- Color pickers: immediate (color picker only fires `input` when user releases).
- Range sliders: immediate (smooth real-time feedback is desirable).

### Exercises

- [ ] Add a "computed dimensions in SVG user units" row to the inspector. In
      `INJECT_SCRIPT`, inside `getBBoxInfo()`, also call `el.getBBox()` if it exists:
      ```javascript
      try {
        const svgBox = el.getBBox ? el.getBBox() : null;
        return {
          x: rect.x, y: rect.y, width: rect.width, height: rect.height,
          svgX: svgBox?.x, svgY: svgBox?.y,
          svgWidth: svgBox?.width, svgHeight: svgBox?.height
        };
      }
      ```
      In `showElementInfo()` in `inspector-panel.js`, show the SVG-space dimensions
      alongside the viewport dimensions.

- [ ] Add a "Copy element markup" button to the inspector header. In `showElementInfo()`,
      add a button to the inspector header HTML:
      ```html
      <button id="copy-markup-btn" style="font-size:0.75rem;padding:2px 6px;
        background:var(--bg);border:1px solid var(--border);color:var(--text-muted);
        border-radius:3px;cursor:pointer">Copy</button>
      ```
      In `wireAttrEditing()`, wire it:
      ```javascript
      document.getElementById('copy-markup-btn')?.addEventListener('click', () => {
        const tag = data.tag;
        const attrs = Object.entries(data.attrs)
          .map(([k,v]) => `${k}="${v}"`).join(' ');
        navigator.clipboard.writeText(`<${tag} ${attrs}/>`);
      });
      ```

- [ ] Add an "Escape to deselect" visual hint. When `inspector-deselect` is received
      in `handleInspectorMessage()`, in addition to clearing the highlight, also
      show a brief flash in the inspector panel:
      ```javascript
      panelEl.innerHTML = '<div style="padding:1rem;color:var(--text-muted)">Deselected (Esc)</div>';
      setTimeout(() => showElementInfo(null), 800);
      ```

---

## Module 8: The Build System

**Goal:** Understand how Vite transforms the development source into a production
build, and why a build tool is needed at all.

### Theory

**Why a build tool?**

During development, browsers can load ES modules directly — no bundling needed. But
for production deployment there are several problems:
- Thousands of small module files mean thousands of HTTP requests.
- Variable names and function names are long and human-readable (wastes bytes).
- Some modern JS/CSS features may not be supported in older browsers.
- Assets like images should be hashed for cache busting.

A build tool solves these by bundling many files into fewer, minifying code, and
optimizing assets.

**Vite's two modes**

Vite operates in two modes:
1. **Dev server** (`npm run dev`): serves files directly, no bundling. Uses browser-native
   ES modules. Changes reflect instantly via HMR (Hot Module Replacement) — the
   server pushes updates to the browser over a WebSocket without a full reload.
2. **Build mode** (`npm run build`): uses Rollup to bundle all JS, tree-shake unused
   code, and write optimized output to `dist/`.

**Multi-page app (MPA) configuration**

Most Vite tutorials show single-page apps. This project is a multi-page app: the
shell (`index.html`) plus 46 demo pages. Vite's `rollupOptions.input` accepts an
object mapping names to entry HTML files. Vite processes each HTML file, finds its
`<script>` and `<link>` tags, bundles those assets, and writes the result to `dist/`.

### Implementation Study

**Read `vite.config.js`.**

`getDemoInputs()` — scans the `demos/` directory, finds every `index.html`, and
returns them as an input object:
```javascript
{
  'demos/01-infinite-scaling': '/path/to/demos/01-infinite-scaling/index.html',
  'demos/06-shape-primitives': '/path/to/demos/06-shape-primitives/index.html',
  // ...46 entries
}
```

`rollupOptions.input` merges these with `{ main: 'index.html' }`. Rollup processes
all 47 HTML entry points, bundles their JS, and writes to `dist/`.

`server: { open: true }` — automatically opens the browser when `npm run dev` starts.

**Read `package.json`.**

The `scripts` section defines commands:
- `"dev": "vite"` — starts the dev server.
- `"build": "node scripts/build-catalog.js && vite build"` — generates the catalog
  JSON first, then runs the Vite build. The `&&` ensures the catalog is ready before
  Vite runs (Vite copies `demos-catalog.json` to `dist/`).
- `"preview": "vite preview"` — serves the `dist/` folder locally to test the build.
- `"catalog": "node scripts/build-catalog.js"` — regenerate catalog only.
- `"new-demo": "node scripts/new-demo.js"` — scaffold a new demo.

`"type": "module"` — tells Node.js to treat `.js` files as ES modules. Without this,
you would need `.mjs` extensions for ES module syntax.

`devDependencies` contains only `vite`. `dependencies` contains the CodeMirror
packages. This distinction matters for production optimization: Vite bundles
everything in `dependencies` into the output, while `devDependencies` are only
used during development/build.

### Exercises

- [ ] Run `npm run build`. Inspect the `dist/` directory structure:
      ```
      dist/
        index.html
        demos-catalog.json
        demos/
          01-infinite-scaling/index.html
          ...
        assets/
          index-[hash].js
          index-[hash].css
          ...
      ```
      Notice that JS and CSS files have content hashes in their names. Explain in
      a comment why this is necessary for browser caching.

- [ ] Compare `shell/shell.js` (source) to the corresponding bundled JS in
      `dist/assets/`. Open the `.js` file in VS Code. Notice that variable names
      are shortened (minified), whitespace is removed, and multiple modules are
      combined into one file.

- [ ] Run `npm run preview` and open `http://localhost:4173`. Verify the production
      build works identically to the dev server. Check the Network tab — notice that
      JS and CSS files are loaded from `/assets/` with hash filenames.

- [ ] Add a custom Vite plugin that logs demo count during build. In `vite.config.js`,
      add a plugin before `export default`:
      ```javascript
      function logDemoCount() {
        return {
          name: 'log-demo-count',
          buildStart() {
            const inputs = getDemoInputs();
            console.log(`[log-demo-count] Building ${Object.keys(inputs).length} demos`);
          }
        };
      }
      ```
      Add `plugins: [logDemoCount()]` to `defineConfig({...})`. Run `npm run build`
      and verify the log appears.

---

## Module 9: Building Your Own Demos

**Goal:** Apply everything learned by building three complete demos from scratch.
Each demo introduces new SVG concepts and tests a different level of JavaScript
integration.

### Theory Review: The Demo Contract

Every demo must fulfill three requirements:

1. **`manifest.json`**: metadata for the catalog.
2. **`initDemo()` call**: registers shell communication (skin changes, code updates).
3. **Standalone capability**: the demo works when opened directly in a browser, not
   just inside the shell. The `sendToShell()` guard (`window.parent === window`)
   ensures this.

The SVG to be shown in the code panel must have `class="demo-svg"` so that
`getSVGSource()` can locate it.

### Demo A: SVG Color Mixer

**Create `demos/47-color-mixer/`**

This is a beginner demo teaching fill, opacity, and visual layering.

**Concept:** Three overlapping circles with different fill colors. Three sliders
control the opacity of each circle. Students see how semi-transparent colored
shapes combine visually.

Run: `npm run new-demo 47-color-mixer "Color Mixer" paint-style`

Then edit `demos/47-color-mixer/manifest.json`:
```json
{
  "id": "47-color-mixer",
  "title": "Color Mixer",
  "category": "paint-style",
  "difficulty": 1,
  "tech": ["vanilla"],
  "description": "Three overlapping circles with adjustable opacity — see how SVG layers and blends colors.",
  "svgElements": ["circle"],
  "svgAttributes": ["fill", "opacity", "cx", "cy", "r"]
}
```

Edit `demos/47-color-mixer/index.html` — replace the SVG and controls:
```html
<div class="demo-area">
  <svg class="demo-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <circle id="c1" cx="160" cy="130" r="100" fill="#ff6b6b" opacity="0.7"/>
    <circle id="c2" cx="240" cy="130" r="100" fill="#6bcb77" opacity="0.7"/>
    <circle id="c3" cx="200" cy="200" r="100" fill="#4d9de0" opacity="0.7"/>
  </svg>
</div>
<div class="controls">
  <label>Red   <input type="range" id="op1" min="0" max="1" step="0.05" value="0.7"></label>
  <label>Green <input type="range" id="op2" min="0" max="1" step="0.05" value="0.7"></label>
  <label>Blue  <input type="range" id="op3" min="0" max="1" step="0.05" value="0.7"></label>
</div>
```

Edit `demos/47-color-mixer/demo.js`:
```javascript
import { initDemo } from '../../shared/demo-contract.js';

initDemo({
  onSkinChange(_skin, _vars) { /* CSS vars update automatically */ }
});

const circles = [
  { el: document.getElementById('c1'), slider: document.getElementById('op1') },
  { el: document.getElementById('c2'), slider: document.getElementById('op2') },
  { el: document.getElementById('c3'), slider: document.getElementById('op3') },
];

circles.forEach(({ el, slider }) => {
  slider.addEventListener('input', () => {
    el.setAttribute('opacity', slider.value);
  });
});
```

**Exercises for Demo A:**
- [ ] Scaffold and implement Demo A as described.
- [ ] Add a fourth slider that controls a `mix-blend-mode` CSS property on the SVG
      itself. Try values like `screen` and `multiply`.
- [ ] Add a color picker for each circle so the user can change the fill color.
- [ ] Verify the demo works standalone (open `demos/47-color-mixer/index.html`
      directly in the browser) and inside the shell.

### Demo B: Bezier Curve Explorer

**Create `demos/48-bezier-explorer/`**

This is an intermediate demo teaching cubic bezier curves and drag interactions.

**Concept:** A cubic bezier path with two control points shown as draggable handles.
The path `d` attribute updates in real time as handles are dragged. Dashed lines
connect control points to their anchor points.

Run: `npm run new-demo 48-bezier-explorer "Bezier Explorer" shapes-paths`

`manifest.json`:
```json
{
  "id": "48-bezier-explorer",
  "title": "Bezier Explorer",
  "category": "shapes-paths",
  "difficulty": 2,
  "tech": ["vanilla"],
  "description": "Drag the control points of a cubic bezier curve — watch the path d attribute update in real time.",
  "svgElements": ["path", "circle", "line"],
  "svgAttributes": ["d", "cx", "cy", "stroke-dasharray"]
}
```

`index.html` SVG structure:
```html
<svg class="demo-svg" viewBox="0 0 500 400" xmlns="http://www.w3.org/2000/svg">
  <!-- Helper lines from anchors to control points -->
  <line id="line1" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="4,4"/>
  <line id="line2" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="4,4"/>
  <!-- The bezier path -->
  <path id="curve" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
  <!-- Anchor points (fixed) -->
  <circle cx="80"  cy="300" r="8" fill="var(--accent)" opacity="0.7"/>
  <circle cx="420" cy="300" r="8" fill="var(--accent)" opacity="0.7"/>
  <!-- Draggable control points -->
  <circle id="cp1" cx="160" cy="80"  r="10" fill="#ff6b6b" cursor="grab"/>
  <circle id="cp2" cx="340" cy="80"  r="10" fill="#ffd93d" cursor="grab"/>
</svg>
<div id="path-readout" class="info-box" style="max-width:500px;text-align:center"></div>
```

`demo.js` key logic (sketch — implement fully):
```javascript
import { initDemo } from '../../shared/demo-contract.js';
import { getSVGPoint } from '../../shared/svg-utils.js';

initDemo({});

const svg   = document.querySelector('.demo-svg');
const curve = document.getElementById('curve');
const cp1   = document.getElementById('cp1');
const cp2   = document.getElementById('cp2');
const line1 = document.getElementById('line1');
const line2 = document.getElementById('line2');
const readout = document.getElementById('path-readout');

// Fixed anchor points
const A = { x: 80, y: 300 };
const B = { x: 420, y: 300 };

// Control point state
let ctrl = { cp1: { x: 160, y: 80 }, cp2: { x: 340, y: 80 } };

function updateCurve() {
  const { cp1: c1, cp2: c2 } = ctrl;
  const d = `M ${A.x} ${A.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${B.x} ${B.y}`;
  curve.setAttribute('d', d);
  // Update helper lines
  line1.setAttribute('x1', A.x); line1.setAttribute('y1', A.y);
  line1.setAttribute('x2', c1.x); line1.setAttribute('y2', c1.y);
  line2.setAttribute('x1', B.x); line2.setAttribute('y1', B.y);
  line2.setAttribute('x2', c2.x); line2.setAttribute('y2', c2.y);
  // Update position of control point circles
  cp1.setAttribute('cx', c1.x); cp1.setAttribute('cy', c1.y);
  cp2.setAttribute('cx', c2.x); cp2.setAttribute('cy', c2.y);
  readout.textContent = `d="${d}"`;
}

// Drag handling
let dragging = null;
svg.addEventListener('mousedown', e => {
  if (e.target === cp1) dragging = 'cp1';
  if (e.target === cp2) dragging = 'cp2';
});
svg.addEventListener('mousemove', e => {
  if (!dragging) return;
  const pt = getSVGPoint(svg, e);
  ctrl[dragging] = { x: Math.round(pt.x), y: Math.round(pt.y) };
  updateCurve();
});
svg.addEventListener('mouseup', () => { dragging = null; });

updateCurve();
```

**Exercises for Demo B:**
- [ ] Scaffold and implement Demo B as described above.
- [ ] Add touch support by also handling `touchstart`, `touchmove`, `touchend` events.
      The `getSVGPoint` utility already handles `event.touches[0]`.
- [ ] Display the parametric position on the curve at `t=0.5` using the bezier
      formula: `B(0.5) = (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3`.
- [ ] Verify the code panel shows the live SVG source as handles are dragged.

### Demo C: SVG Clock

**Create `demos/49-svg-clock/`**

This is an advanced demo teaching transforms, groups, real-time animation with
`requestAnimationFrame`, and the interplay between SVG and JavaScript.

Run: `npm run new-demo 49-svg-clock "SVG Clock" animation`

`manifest.json`:
```json
{
  "id": "49-svg-clock",
  "title": "SVG Clock",
  "category": "animation",
  "difficulty": 2,
  "tech": ["vanilla"],
  "description": "A ticking analog clock — SVG transforms + requestAnimationFrame = smooth real-time animation.",
  "svgElements": ["circle", "line", "g", "text"],
  "svgAttributes": ["transform", "stroke-width", "stroke-linecap"]
}
```

`index.html` SVG (the clock face, without hands — JS will add them):
```html
<svg class="demo-svg" viewBox="-100 -100 200 200" xmlns="http://www.w3.org/2000/svg">
  <!-- Clock face -->
  <circle cx="0" cy="0" r="95" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2"/>
  <!-- Hour tick marks -->
  <g id="ticks" stroke="var(--text-muted)" stroke-width="2">
    <!-- JS will generate these -->
  </g>
  <!-- Hands (JS will update transforms on each frame) -->
  <line id="hour-hand"   x1="0" y1="10" x2="0" y2="-55" stroke="var(--text)"   stroke-width="4" stroke-linecap="round"/>
  <line id="minute-hand" x1="0" y1="12" x2="0" y2="-75" stroke="var(--text)"   stroke-width="2.5" stroke-linecap="round"/>
  <line id="second-hand" x1="0" y1="15" x2="0" y2="-80" stroke="var(--accent)" stroke-width="1" stroke-linecap="round"/>
  <!-- Center dot -->
  <circle cx="0" cy="0" r="4" fill="var(--accent)"/>
</svg>
```

`demo.js` key logic:
```javascript
import { initDemo } from '../../shared/demo-contract.js';

initDemo({});

// Generate hour tick marks
const ticksGroup = document.getElementById('ticks');
for (let i = 0; i < 12; i++) {
  const angle = (i * 30) * Math.PI / 180;
  const inner = 80, outer = 90;
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', Math.sin(angle) * inner);
  line.setAttribute('y1', -Math.cos(angle) * inner);
  line.setAttribute('x2', Math.sin(angle) * outer);
  line.setAttribute('y2', -Math.cos(angle) * outer);
  ticksGroup.appendChild(line);
}

const hourHand   = document.getElementById('hour-hand');
const minuteHand = document.getElementById('minute-hand');
const secondHand = document.getElementById('second-hand');

function tick() {
  const now = new Date();
  const s = now.getSeconds() + now.getMilliseconds() / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;

  secondHand.setAttribute('transform', `rotate(${s * 6})`);
  minuteHand.setAttribute('transform', `rotate(${m * 6})`);
  hourHand.setAttribute('transform',   `rotate(${h * 30})`);

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
```

Note: `rotate(degrees)` in SVG rotates around the element's origin (0,0 in this
viewBox, which is the center). Because the hands are defined vertically (pointing
at 12 o'clock at angle 0), rotating by the time angle directly points them at the
correct position.

**Exercises for Demo C:**
- [ ] Scaffold and implement Demo C as described.
- [ ] Add minute tick marks (60 shorter marks between the hour marks).
- [ ] Add a digital time readout below the clock face using a `<text>` element that
      updates each second with `el.textContent = now.toLocaleTimeString()`.
- [ ] Make the second hand have a slight "tick" effect: on each second boundary,
      briefly over-rotate by 5 degrees then spring back using a CSS transition.
- [ ] Add the clock to `demos-catalog.json` by running `npm run catalog`.

---

## Module 10: Advanced Topics and Mastery

**Goal:** Push into the more complex parts of the codebase and SVG specification.
Choose a final project that adds a real feature to the application.

### Deep Dives

**Performance and `requestAnimationFrame`**

`requestAnimationFrame(callback)` schedules `callback` to run before the next browser
paint — typically 60 times per second. It is the correct mechanism for any animation
that requires JavaScript (as opposed to CSS transitions or SMIL, which the browser
optimizes independently).

Key rule: do not modify DOM layout properties inside a `requestAnimationFrame`
callback and then read layout properties (like `getBoundingClientRect`) in the same
frame. This forces the browser to recalculate layout mid-frame (a "forced reflow")
and destroys performance.

Study `demos/39-complexity-profiler` to see how SVG rendering performance scales with
element count.

**Accessibility**

SVG elements can carry ARIA attributes to describe them to screen readers:
```xml
<svg role="img" aria-label="Bar chart showing monthly sales">
  <title>Monthly Sales Chart</title>
  <desc>A bar chart with 12 bars representing sales from Jan to Dec 2024.</desc>
  <!-- bars -->
  <g role="list">
    <g role="listitem" aria-label="January: 42 units">
      <rect x="10" y="58" width="20" height="42"/>
    </g>
  </g>
</svg>
```

Study `demos/36-screen-reader` and `demos/37-motion-respect` for accessibility
patterns.

**Security considerations**

The inspector uses `eval()` which is powerful but dangerous. In this app it is safe
because:
1. Both the shell and demos are served from the same origin (localhost or your domain).
2. The `INJECT_SCRIPT` string is a constant defined in the source — it is not
   dynamically constructed from user input.
3. The `sandbox="allow-scripts allow-same-origin"` iframe attribute limits what the
   demo can do even if it were compromised.

In production web apps, `eval()` should generally be avoided and replaced with
safer alternatives. Content Security Policy (CSP) headers can block `eval()` entirely.

**The realism demos (41-46)**

These push SVG to its limits using complex filter chains, mesh gradients, and
hybrid techniques. Study them in order:

- `demos/41-gradient-painting` — layered gradients simulating brushstrokes.
- `demos/42-path-stacking` — many overlapping paths for depth illusion.
- `demos/43-filter-photorealism` — complex filter chains for photographic effects.
- `demos/44-mesh-gradient` — gradient meshes approximated with many stop elements.
- `demos/45-hybrid-masterpiece` — combines all techniques.
- `demos/46-svg-vs-photo` — direct comparison between SVG rendering and photography.

For each: open the code panel, study the SVG source, use the inspector to select
individual elements and understand their attributes.

### Final Project Options

Choose one of the following. Each is a real feature that would improve the
application for all users.

---

**Option 1: Guided Tour Mode**

Add a "Tour" button that walks users through the 46 demos in sequence with an
overlay explaining what each demo teaches.

Implementation sketch:
- Add a `tour` button to the nav in `index.html`.
- In `shell.js`, maintain a `tourActive` boolean and `tourIndex` counter.
- When tour is active, load `catalog[tourIndex]` into the iframe.
- Show an overlay panel with the demo's `description` from the catalog.
- Add Previous/Next buttons in the overlay.
- Store `tourIndex` in localStorage so the tour can be resumed.

Key challenges: the overlay must appear above the iframe without blocking it entirely.
Consider a bottom-of-screen panel rather than a full overlay.

---

**Option 2: Bookmark System**

Allow users to mark favorite demos and see a filtered "Favorites" view.

Implementation sketch:
- Add a bookmark icon to each demo card.
- Store bookmarked IDs in `localStorage` as a JSON array.
- Add a "Favorites" toggle button to the hub controls.
- When active, `filterDemos()` additionally hides non-bookmarked cards.
- On the demo view, show a bookmark toggle button in the nav.

Key challenges: the bookmark state must survive page reloads; the hub filter must
compose with the existing search and category filters.

---

**Option 3: Share Button**

Add a "Share" button that exports the current demo state (including any live edits
made in the code panel) as a shareable URL.

Implementation sketch:
- Base64-encode or URL-encode the current SVG source from the code panel.
- Append it to the URL as a query parameter: `?svg=<encoded>`.
- On load, detect the query parameter, load the appropriate demo, and then send
  the encoded SVG as a `code-update` message to replace the demo's SVG.
- Add a "Copy link" button that copies the current URL to the clipboard.

Key challenges: SVG source can be very long; consider `LZString` compression.
Query parameters survive the `#hash` — the full URL format would be
`/#01-infinite-scaling?svg=<encoded>`.

---

**Option 4: Diff View**

Add a side-by-side diff view showing the original SVG source alongside the edited
version, with changed lines highlighted.

Implementation sketch:
- When the code panel is open and the user has made edits, show a "Diff" tab.
- Store the original source (from `demo-ready`) separately from the current source.
- Implement a simple line-diff algorithm (or use the browser's built-in approach
  of splitting into lines and comparing).
- Render unchanged lines in muted color, additions in green, deletions in red.
- Add a "Reset" button that sends the original source back to the demo.

Key challenges: this requires tracking "original" vs "current" state carefully.
Consider adding `originalSource` to the code panel module.

---

## Appendix A: Concept Translation Table

| Web Concept | C/C++ Equivalent | Java Equivalent |
|---|---|---|
| HTML DOM | Tree data structure (`struct Node*`) | XML DOM / Swing component tree |
| CSS | No direct equivalent | Swing `LookAndFeel` / CSS-in-Java |
| JavaScript | Scripting language with closures | Java but dynamically typed |
| `import`/`export` | `#include` / symbol visibility | `import` statement |
| `package.json` | `CMakeLists.txt` | `pom.xml` / `build.gradle` |
| `npm install` | `make deps` / `vcpkg install` | `mvn install` |
| Vite (bundler) | `gcc` + `make` | `javac` + Maven |
| `node_modules/` | `lib/` / `vendor/` | `~/.m2/repository` |
| `document.querySelector` | walk a tree by predicate | `document.getElementById` |
| `addEventListener` | `signal()` / callback registration | `ActionListener.addActionListener` |
| `fetch()` | `libcurl` / `recv()` | `java.net.http.HttpClient` |
| `localStorage` | `fopen/fwrite` config file | `java.util.prefs.Preferences` |
| `postMessage` | pipe / Unix socket / `write()` | JMS / RMI / `Socket` |
| `iframe` | `fork()`/`exec()` subprocess | Separate `JFrame` / process |
| CSS variables (`--x`) | `#define X value` | `static final` constant |
| `async`/`await` | `epoll` / `io_uring` coroutine | `CompletableFuture` |
| JSON | struct with `printf`/`scanf` | Jackson `ObjectMapper` |
| Closure | Function pointer + captured struct | Lambda with captured variables |
| Prototype chain | vtable / inheritance chain | Class hierarchy / `instanceof` |
| SVG `viewBox` | OpenGL viewport + projection | `Graphics2D.setTransform` |
| `eval()` | `dlopen()` / JIT | `ScriptEngine.eval()` |
| `DOMParser` | `libxml2` / `expat` | `DocumentBuilder.parse()` |
| `XMLSerializer` | `xmlDocDumpMemory()` | `Transformer.transform()` |
| `requestAnimationFrame` | `VSYNC` / `SwapBuffers` callback | `javax.swing.Timer` at 60fps |
| `canvas` 2D API | SDL / Cairo immediate-mode drawing | `Graphics2D` in `paintComponent` |
| CSS `transition` | Lerp in game loop | `javax.swing.Timer` + manual lerp |
| `debounce` | Timer with cancellation | `ScheduledExecutorService` with cancel |
| `Set` / `Map` | `std::unordered_set/map` | `HashSet` / `HashMap` |
| Template literals `` `${x}` `` | `sprintf(buf, "%s", x)` | `String.format("%s", x)` |
| Destructuring `const [a,b] = arr` | `a = arr[0]; b = arr[1];` | No direct equivalent (Java 21 records) |

---

## Appendix B: Key File Reference

| File | Purpose | Read in Module |
|---|---|---|
| `index.html` | Shell entry point, DOM structure | 1 |
| `shell/shell.js` | App orchestrator, routing, message hub | 6 |
| `shell/shell.css` | All shell styles, CSS variables | 2 |
| `shell/skin-system.js` | Theme loading, CSS var injection | 6 |
| `shell/code-panel.js` | CodeMirror editor, lazy loading | 6 |
| `shell/inspector.js` | Script injection, overlay rendering | 7 |
| `shell/inspector-panel.js` | Attribute editor UI | 7 |
| `shell/skins/default.svg` | Default theme definition | 2, 4 |
| `shared/demo-contract.js` | Shell-demo protocol API | 5 |
| `shared/svg-utils.js` | SVG utility functions | 3 |
| `shared/styles/demo-chrome.css` | Demo page base styles | 2 |
| `shared/styles/reset.css` | CSS normalization | 2 |
| `demos/_template/index.html` | Demo HTML template | 1 |
| `demos/_template/demo.js` | Demo JS template | 5 |
| `demos/01-infinite-scaling/index.html` | SVG/canvas comparison demo | 1, 4 |
| `demos/01-infinite-scaling/demo.js` | Canvas drawing, zoom logic | 3, 4 |
| `demos/06-shape-primitives/demo.js` | Shape config pattern, live rendering | 3, 4 |
| `scripts/build-catalog.js` | Catalog generator (Node.js) | 3 |
| `scripts/new-demo.js` | Demo scaffolding script | 3 |
| `vite.config.js` | Build configuration, MPA setup | 8 |
| `package.json` | Dependencies, npm scripts | 8 |

---

## Appendix C: Progress Checklist

### Module 0: Setting Up Your Workbench
- [ ] Install Node.js LTS
- [ ] Install VS Code
- [ ] Run `npm install` without errors
- [ ] Run `npm run dev` and see the hub page
- [ ] Open DevTools and find `<div id="demo-grid">`
- [ ] Type `document.title` in the Console and see the correct title
- [ ] Change the nav background color via the Console
- [ ] Navigate to a demo and observe the URL hash change

### Module 1: HTML — The Structure
- [ ] Read `index.html` line by line with this document open
- [ ] Identify the purpose of every top-level element in `index.html`
- [ ] Read `demos/_template/index.html` and understand each div's role
- [ ] Read `demos/01-infinite-scaling/index.html` and note differences from template
- [ ] Change the `<title>` in `index.html` and verify hot-reload
- [ ] Add a `<footer>` to `index.html` and verify it appears
- [ ] Create `hello.html` with an inline SVG circle and open it in the browser
- [ ] Count demo cards in DevTools using "Expand recursively"

### Module 2: CSS — The Styling
- [ ] Read `shell/shell.css` in full, section by section
- [ ] Read `shared/styles/demo-chrome.css` in full
- [ ] Read `shared/styles/reset.css` in full
- [ ] Read `shell/skins/default.svg` and understand the `:root` block
- [ ] Read `shell/skins/neon.svg` and compare to `default.svg`
- [ ] Change `--accent` to green and verify the entire app updates
- [ ] Modify the card hover animation
- [ ] Add a 2-column media query for tablet screens
- [ ] Edit `neon.svg` to change the accent color
- [ ] Add a glow shadow to `.demo-area` in `demo-chrome.css`

### Module 3: JavaScript Fundamentals for Web
- [ ] Read `shared/svg-utils.js` in full
- [ ] Understand why `createElementNS` is needed for SVG elements
- [ ] Understand `getSVGPoint` and the matrix inversion
- [ ] Read `scripts/build-catalog.js` in full
- [ ] Read `scripts/new-demo.js` in full
- [ ] Run Console experiments with `querySelector`, `textContent`, `localStorage`
- [ ] Add `getCenter()` utility to `svg-utils.js`
- [ ] Modify `build-catalog.js` to log category counts
- [ ] Write and run `scripts/list-demos.js`

### Module 4: SVG — The Star of the Show
- [ ] Read the SVG theory section completely
- [ ] Understand `viewBox="-100 -100 200 200"` and why it centers the origin
- [ ] Trace every element in `demos/01-infinite-scaling/index.html` SVG
- [ ] Understand all six path commands (M, L, C, Q, A, Z) with examples
- [ ] Play with every slider in `demos/06-shape-primitives`
- [ ] Play with every control in `demos/07-gradient-studio`
- [ ] Play with every control in `demos/14-viewbox-explorer`
- [ ] Inspect the source of `demos/22-smil-animation` in the code panel
- [ ] Create `exercise-svg.html` with gradients and text
- [ ] Add a decorative circle to `shell/skins/default.svg`
- [ ] Add a SMIL animation to the template demo
- [ ] Run `document.querySelector('circle').setAttribute('fill', '#ff0000')` in Console

### Module 5: The PostMessage Protocol
- [ ] Read `shared/demo-contract.js` in full
- [ ] Trace the DEMO_READY message flow from demo load to code panel
- [ ] Trace the CODE_UPDATE flow from text edit to SVG replacement
- [ ] Trace the SKIN_CHANGE flow from dropdown to demo variables
- [ ] Add `console.log` to trace messages in both directions
- [ ] Verify DEMO_READY appears in the Console when loading a demo
- [ ] Build `test-parent.html` + `test-child.html` and test postMessage manually
- [ ] Add `PING`/`PONG` message types to the protocol

### Module 6: The Shell — The Orchestrator
- [ ] Read `shell/shell.js` in full
- [ ] Read `shell/skin-system.js` in full
- [ ] Read `shell/code-panel.js` in full
- [ ] Understand the hash routing mechanism
- [ ] Understand lazy loading in `loadEditor()`
- [ ] Understand the fallback textarea editor
- [ ] Add "next demo" / "previous demo" buttons
- [ ] Make the code panel remember its state in localStorage
- [ ] Create and register the "Forest" skin
- [ ] Add keyboard arrow navigation between demos

### Module 7: The Inspector — DevTools in Your App
- [ ] Read `shell/inspector.js` in full, including `INJECT_SCRIPT`
- [ ] Read `shell/inspector-panel.js` in full
- [ ] Understand why `INJECT_SCRIPT` is a string and not a function
- [ ] Understand why the overlay uses `getBoundingClientRect` coordinates
- [ ] Understand the debounce pattern in `wireAttrEditing()`
- [ ] Add SVG-space dimensions to the inspector
- [ ] Add a "Copy element markup" button to the inspector
- [ ] Add visual feedback on deselect

### Module 8: The Build System
- [ ] Read `vite.config.js` in full
- [ ] Read `package.json` and understand every script
- [ ] Run `npm run build` successfully
- [ ] Inspect `dist/` directory structure
- [ ] Run `npm run preview` and verify the production build
- [ ] Compare minified output to source
- [ ] Add the `logDemoCount` Vite plugin

### Module 9: Building Your Own Demos
- [ ] Scaffold Demo A with `npm run new-demo`
- [ ] Implement Demo A (Color Mixer) — three circles, opacity sliders
- [ ] Add blend mode slider to Demo A
- [ ] Add color pickers to Demo A
- [ ] Verify Demo A works standalone
- [ ] Scaffold Demo B with `npm run new-demo`
- [ ] Implement Demo B (Bezier Explorer) — draggable control points
- [ ] Add touch support to Demo B
- [ ] Verify Demo B's code panel updates while dragging
- [ ] Scaffold Demo C with `npm run new-demo`
- [ ] Implement Demo C (SVG Clock) — running analog clock
- [ ] Add minute tick marks to Demo C
- [ ] Add digital time readout to Demo C
- [ ] Run `npm run catalog` and verify all three demos appear in the hub

### Module 10: Advanced Topics and Mastery
- [ ] Study `demos/36-screen-reader` — inspect the ARIA attributes
- [ ] Study `demos/37-motion-respect` — understand `prefers-reduced-motion`
- [ ] Study `demos/39-complexity-profiler` — observe performance cliffs
- [ ] Study `demos/43-filter-photorealism` — trace the filter primitive chain
- [ ] Study `demos/40-skin-editor` — the meta-demo that edits the skin SVG live
- [ ] Choose a final project option
- [ ] Implement the final project completely
- [ ] Verify the feature works on mobile (use DevTools device emulation)
- [ ] Test that all 49 demos (including your three) appear in the hub and load correctly

---

## Appendix D: Resources

**Primary References (use these before searching the web)**

- **MDN Web Docs** (developer.mozilla.org) — the definitive reference for HTML, CSS,
  and JavaScript APIs. Every property, method, and element has an article. The
  "Browser compatibility" table at the bottom of each article tells you which browsers
  support a feature.

- **MDN SVG reference** (developer.mozilla.org/en-US/docs/Web/SVG) — all SVG
  elements and attributes with live examples.

- **SVG 2 specification** (w3.org/TR/SVG2/) — the formal spec. Dense reading, but
  authoritative when MDN is ambiguous.

**Tools**

- **Vite documentation** (vitejs.dev) — all configuration options, plugin API,
  optimization settings.

- **CodeMirror 6 documentation** (codemirror.net) — extension system, language
  packages, theming. Relevant when extending the code panel.

- **Can I Use** (caniuse.com) — browser support tables for web platform features.
  Useful for checking whether an SVG filter or CSS property works in all major browsers.

**When You Are Stuck**

1. Read the error message in the DevTools Console carefully. It usually includes the
   file name and line number.
2. Set a breakpoint in the Sources tab and step through the code.
3. Add `console.log()` at strategic points to trace values.
4. Search MDN for the specific API method that is failing.
5. Check whether the issue is a typo, a wrong ID, or a missing `await`.

The most common beginner errors in this codebase:
- Forgetting `await` before a `fetch()` or `import()` call.
- Querying a DOM element before it exists (script runs before HTML parses — solved
  by putting scripts at the bottom of `<body>`, which this app does).
- Using `createElement` instead of `createElementNS` for SVG elements.
- Sending a postMessage but forgetting to add a listener on the receiving side.
- Editing a file but looking at the wrong demo in the browser.
