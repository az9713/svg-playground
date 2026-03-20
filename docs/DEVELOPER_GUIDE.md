# SVG Playground — Developer Guide

**For developers with C/C++/Java backgrounds who are new to web development.**

This guide assumes you can read code, understand functions, and are comfortable with a terminal. It does **not** assume you know HTML, CSS, JavaScript, or any browser technology. Every concept is explained from first principles with comparisons to what you already know.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Getting Started](#2-getting-started)
3. [Understanding the Project for C/Java Developers](#3-understanding-the-project-for-cjava-developers)
4. [Project Architecture Overview](#4-project-architecture-overview)
5. [How to Create a New Demo (Step by Step)](#5-how-to-create-a-new-demo-step-by-step)
6. [Understanding the Shell System](#6-understanding-the-shell-system)
7. [The PostMessage Protocol](#7-the-postmessage-protocol)
8. [CSS Theming System](#8-css-theming-system)
9. [How to Create a New Skin](#9-how-to-create-a-new-skin)
10. [Build and Deployment](#10-build-and-deployment)
11. [Common Development Tasks](#11-common-development-tasks)
12. [Troubleshooting](#12-troubleshooting)
13. [Code Style and Conventions](#13-code-style-and-conventions)

---

## 1. Prerequisites

Before you can work on this project you need four things on your machine: Node.js, a code editor, a modern browser, and Git. Here is what each one is and how to install it.

### 1.1 Node.js 18 or newer

**What it is.** Node.js is a JavaScript runtime that lets you run JavaScript programs directly on your operating system — outside of a browser. Think of it the same way you think of the JVM (Java Virtual Machine) or the GCC toolchain: it is the execution environment that makes JavaScript-based development tools work. You will not be writing Node.js code in this project; Node.js is used only to run the build tools and the dev server.

**How to check if you already have it.**

Open a terminal and run:

```
node --version
```

If you see `v18.x.x` or higher, you are set. If not, install it.

**Installing on Windows.**

1. Open your browser and go to `https://nodejs.org`.
2. Click the button labelled **LTS** (Long Term Support). As of 2026 this is v22.x. Do not pick the "Current" release.
3. Run the downloaded `.msi` installer. Accept all defaults.
4. When the installer finishes, open a **new** terminal window (important — existing terminals will not see the new PATH) and verify: `node --version`.

Alternatively, if you use the `winget` package manager:

```
winget install OpenJS.NodeJS.LTS
```

**Installing on macOS.**

If you have Homebrew:

```
brew install node@22
brew link node@22
```

Without Homebrew, download the `.pkg` installer from `https://nodejs.org`.

**Installing on Linux (Ubuntu/Debian).**

The version in the default apt repository is often outdated. Use NodeSource instead:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
```

For Fedora/RHEL:

```bash
curl -fsSL https://rpm.nodesource.com/setup_22.x | sudo bash -
sudo dnf install nodejs
```

### 1.2 npm (comes with Node.js automatically)

**What it is.** npm stands for Node Package Manager. When you installed Node.js, npm was installed alongside it automatically. npm does three things:

1. It downloads third-party libraries ("packages") from the npm registry (`registry.npmjs.org`) into a `node_modules/` folder in your project.
2. It reads a file called `package.json` to know which packages your project depends on.
3. It provides a way to run project-defined scripts (like `npm run build`).

Verify it is installed:

```
npm --version
```

You should see something like `10.x.x`. You do not need to install npm separately.

### 1.3 A code editor

Any text editor works. **Visual Studio Code** is strongly recommended because:

- It has built-in JavaScript, HTML, and CSS language support with auto-complete and error highlighting.
- It has an integrated terminal so you can run commands without switching windows.
- It is free and available at `https://code.visualstudio.com`.

Useful VS Code extensions for this project:

| Extension | Publisher | What it does |
|---|---|---|
| SVG Preview | jock.svg | Renders SVG files inline in the editor |
| ESLint | Microsoft | JavaScript linting |
| Prettier | Prettier | Code formatting |

After installing VS Code, open the project folder with `File > Open Folder`.

### 1.4 A modern browser

Use Chrome, Firefox, or Edge — any version from 2022 or later. Safari works but is sometimes behind on SVG filter support. The dev server will open your default browser automatically; if your default is Internet Explorer, change it.

### 1.5 Git basics

You need Git to clone the repository. If you do not have it:

- **Windows:** Download from `https://git-scm.com` or run `winget install Git.Git`.
- **macOS:** Run `xcode-select --install` (installs Git as part of Xcode command-line tools), or `brew install git`.
- **Linux:** `sudo apt-get install git` or `sudo dnf install git`.

The only Git commands you need to know for day-to-day work are:

```bash
git clone <url>        # copy a remote repository to your machine
git status             # see what files have changed
git add <file>         # stage a file for commit
git commit -m "msg"    # save a snapshot of staged changes
git push               # upload your commits to the remote
git pull               # download others' commits from the remote
```

---

## 2. Getting Started

### 2.1 Clone the repository

Open a terminal in the directory where you want the project to live and run:

```bash
git clone https://github.com/your-org/svg-playground.git
```

Replace the URL with the actual repository URL. This creates a new directory called `svg-playground/` containing all the source files.

### 2.2 Enter the project directory

```bash
cd svg-playground
```

All subsequent commands in this guide assume your terminal is inside this directory.

### 2.3 Install dependencies

```bash
npm install
```

**What this does, step by step.**

1. npm reads `package.json` in the current directory.
2. `package.json` lists every library this project depends on under `"dependencies"` and `"devDependencies"`.
3. npm contacts the npm registry, downloads every listed package, and saves it into a new folder called `node_modules/`.
4. npm also downloads every package that *those* packages depend on, recursively. The total installed package tree will be significantly larger than the direct dependencies listed in `package.json`.
5. npm writes a `package-lock.json` file that records the exact version of every package that was installed, so every developer who runs `npm install` gets the identical tree.

This is functionally identical to Maven's `mvn install` resolving from `.m2/` or CMake's `FetchContent`. The result is a `node_modules/` folder you should never edit manually and never commit to Git (it is listed in `.gitignore`).

For this project the installed packages are:

- `vite` — the dev server and build tool (a devDependency; not included in the final deployed site)
- `codemirror` — the live code editor component shown in the shell's code panel
- `@codemirror/lang-xml` — XML/SVG syntax highlighting grammar for CodeMirror
- `@codemirror/lang-css` — CSS syntax highlighting grammar for CodeMirror
- `@codemirror/theme-one-dark` — the One Dark color theme for CodeMirror

### 2.4 Start the development server

```bash
npm run dev
```

**What this does.**

This command reads the `"dev"` script from `package.json`:

```json
"scripts": {
  "dev": "vite"
}
```

It runs the `vite` executable (found inside `node_modules/.bin/vite`). Vite starts a local HTTP server, typically at `http://localhost:5173`, and opens your default browser to that address automatically.

**Key dev-server behaviours to understand:**

- **Hot Module Replacement (HMR).** When you save a JavaScript or CSS file, Vite injects the changed code into the running browser page without a full reload. Your browser immediately reflects the edit. Think of it as a live patch applied to a running process — you do not need to press Refresh.
- **No compilation step.** Unlike Java or C++, you do not wait for a compile before testing. The browser receives the JavaScript files almost as-is (with some URL rewriting for imports). Changes appear in under a second.
- **The server terminates when you close the terminal.** It is not a background service. Press `Ctrl+C` to stop it.

### 2.5 What you see: the hub gallery

When the browser opens, you are on the **hub page** — a gallery of demo cards. Each card shows:

- A thumbnail SVG animation
- The demo title
- A one-sentence description
- A difficulty indicator (filled/empty circles)
- A category label

At the top of the page is a navigation bar with:

- A **theme selector** (dropdown listing available skins)
- An **Inspect** button (activates the SVG element inspector)
- A `</>` button (opens the live code editor panel)

Click any demo card to open that demo. The shell loads the demo's `index.html` into an iframe, and the toolbar buttons become functional. Click `<- Gallery` to return to the hub.

---

## 3. Understanding the Project for C/Java Developers

This section maps every web concept you will encounter to something you already know.

### 3.1 package.json ≈ pom.xml or CMakeLists.txt

In a Maven Java project, `pom.xml` declares:

- The project's name, version, and description
- Which libraries to download and at what version
- Build lifecycle phases and goals

In a CMake project, `CMakeLists.txt` declares:

- The project name
- Source files and targets
- Linked libraries and where to find them

`package.json` does exactly the same job in the Node.js ecosystem:

```json
{
  "name": "svg-playground",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "node scripts/build-catalog.js && vite build"
  },
  "devDependencies": {
    "vite": "^5.4.0"
  },
  "dependencies": {
    "codemirror": "^6.0.1"
  }
}
```

The `"^5.4.0"` version syntax means "5.4.0 or any compatible newer version" — comparable to Maven's `[5.4.0,6.0.0)` range notation.

### 3.2 node_modules/ ≈ lib/ or Maven's ~/.m2 cache

When you run `npm install`, all downloaded packages land in `node_modules/`. This is the local dependency cache for this specific project. Rules:

- Never edit files in `node_modules/`.
- Never commit `node_modules/` to Git (it is in `.gitignore`).
- If `node_modules/` gets corrupted or deleted, `npm install` recreates it in under a minute.
- Different projects can have different versions of the same library in their own `node_modules/` — no version conflicts between projects.

### 3.3 npm scripts ≈ Makefile targets

In a C project, you run `make build`, `make clean`, `make test`. These targets are defined in a `Makefile`.

In this project, the `"scripts"` section of `package.json` defines equivalent targets:

```
npm run dev       ≈  make dev
npm run build     ≈  make build
npm run catalog   ≈  make catalog
npm run new-demo  ≈  make new-demo
```

The full set of scripts is:

| Command | What it does |
|---|---|
| `npm run dev` | Start Vite dev server with hot reload, opens browser automatically |
| `npm run build` | Generate `demos-catalog.json`, then bundle everything to `dist/` |
| `npm run preview` | Serve the `dist/` production build locally for final checks |
| `npm run catalog` | Regenerate `demos-catalog.json` only (no full build) |
| `npm run new-demo` | Scaffold a new demo directory from the template |

### 3.4 ES modules (import/export) ≈ #include / Java import

**In C**, you include a header file to access declarations from another translation unit:

```c
#include "svg-utils.h"
```

**In Java**, you import a class to use it:

```java
import com.example.SvgUtils;
```

**In this project**, you use ES module syntax:

```js
import { createSVGElement, clamp } from '../../shared/svg-utils.js';
```

Key differences from C/Java:

- The path is **relative to the current file**, not to a search path or classpath.
- You must include the `.js` extension in the path.
- The `export` keyword in front of a function or variable makes it importable from other files. Without `export`, a function is private to that file.
- There is no header file. The `.js` file itself is both the declaration and the implementation.

Example — a file that exports two functions:

```js
// shared/svg-utils.js
export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
```

A file that imports them:

```js
// demos/my-demo/demo.js
import { clamp, lerp } from '../../shared/svg-utils.js';

const bounded = clamp(myValue, 0, 100);
```

The `package.json` field `"type": "module"` tells Node.js (and Vite) that all `.js` files in this project use ES module syntax rather than the older CommonJS (`require()`/`module.exports`) syntax.

### 3.5 Vite ≈ gcc/javac but for web

When you write a C program you run `gcc` to compile source files into a binary. When you write Java you run `javac` to compile `.java` into `.class` files.

Vite plays a similar role for the web:

- **During development (`npm run dev`):** Vite acts as a smart HTTP server. It serves your `.js`, `.html`, and `.css` files with minimal transformation and uses HMR to patch the browser when files change. There is no waiting for compilation.
- **During production build (`npm run build`):** Vite runs Rollup (a module bundler) under the hood. It reads every import statement, traces the full dependency graph, combines related modules into fewer larger files ("bundles"), minifies all code, and outputs the final deployable files to `dist/`. This is equivalent to the linking phase in C.

You almost never need to touch `vite.config.js`. The existing configuration automatically discovers every `demos/*/index.html` file as a separate entry point, so new demos you create are picked up without any config changes.

### 3.6 HTML = structure, CSS = styling, JS = logic

If you are entirely new to web development, here is the three-layer model:

**HTML (HyperText Markup Language)** is the structure of a page — the DOM tree. It declares what elements exist:

```html
<div class="demo-container">
  <h1>My Demo</h1>
  <svg viewBox="0 0 800 500">
    <circle cx="400" cy="250" r="100" fill="red"/>
  </svg>
</div>
```

Think of HTML as a serialisation format for a tree data structure. The browser parses the file and builds a live in-memory tree of objects called the **DOM**.

**CSS (Cascading Style Sheets)** is the styling layer. It selects elements by tag name, class, or ID and applies visual properties:

```css
.demo-container {
  background: #1a1a2e;
  color: #e0e0e0;
  padding: 1.5rem;
}
```

Think of CSS as a declarative configuration file that maps element selectors to visual property objects.

**JavaScript** is the logic layer. It runs in the browser and can read and modify the HTML and CSS at runtime:

```js
const circle = document.querySelector('circle');
circle.setAttribute('fill', 'blue'); // change the SVG element's color
circle.addEventListener('click', () => console.log('clicked'));
```

### 3.7 DOM ≈ a tree data structure representing the page

The **DOM** (Document Object Model) is the live in-memory representation of the HTML document. When the browser parses the HTML it builds a tree of `Node` objects. Every element in the HTML becomes a node in the tree.

You access and manipulate it through JavaScript:

```js
// Like a .find() or XPath query
const element = document.getElementById('my-id');
const elements = document.querySelectorAll('.my-class');

// Read/write attributes (like getter/setter methods on a struct)
element.getAttribute('fill');           // read
element.setAttribute('fill', 'green'); // write

// Traverse the tree
element.parentElement
element.children[0]
element.nextSibling

// Modify the tree
parent.appendChild(newChild);
element.remove();
```

For SVG specifically, every SVG element (`<circle>`, `<rect>`, `<path>`, etc.) is also a DOM node and responds to the same API.

### 3.8 iframe ≈ an embedded subprocess with its own memory space

An `<iframe>` (inline frame) is an HTML element that embeds a completely separate HTML page inside the current page. Each demo in this playground runs inside an iframe.

The key properties:

- The iframe has its **own separate `window` object** — its own global scope, its own JavaScript heap, its own DOM.
- Code running in the outer page (the "shell") **cannot directly access** the iframe's variables or DOM objects (unless both pages are on the same domain).
- The iframe is loaded by setting its `src` attribute to a URL, exactly like pointing a browser tab to a URL.

In the shell's HTML:

```html
<iframe id="demo-frame"
        sandbox="allow-scripts allow-same-origin"
        src="demos/01-infinite-scaling/index.html">
</iframe>
```

The `sandbox` attribute restricts what the iframe can do. `allow-scripts` permits JavaScript; `allow-same-origin` is required for the shell to call `contentWindow.eval()` to inject the inspector script.

The mental model: the shell page and each demo are two separate processes (though actually they share the same OS process and thread, the JavaScript isolation is strict enough that memory cannot be shared directly).

### 3.9 postMessage ≈ IPC (inter-process communication)

Because the shell and each demo are isolated from each other, they need a structured communication channel. In operating systems this is Inter-Process Communication (IPC) — pipes, sockets, message queues, shared memory.

In the browser, the equivalent is `window.postMessage()`. It lets two windows (or a page and an iframe) send serialised messages to each other across the isolation boundary.

**Sending a message from the shell to the demo:**

```js
// Shell code
demoIframe.contentWindow.postMessage({
  protocol: 'svg-playground',
  version: 1,
  type: 'skin-change',
  skin: 'minimal',
  variables: { '--bg': '#f5f5f0', '--accent': '#0066cc' }
}, '*');
// The second argument '*' is the target origin.
// In production you would use the exact origin for security.
```

**Receiving a message inside the demo:**

```js
// Demo code
window.addEventListener('message', (event) => {
  const data = event.data;
  if (data?.protocol !== 'svg-playground') return; // ignore unrelated messages
  if (data.type === 'skin-change') {
    applyTheme(data.variables);
  }
});
```

**Sending a message from the demo back to the shell:**

```js
// Demo code
window.parent.postMessage({
  protocol: 'svg-playground',
  version: 1,
  type: 'demo-ready',
  title: document.title,
  source: getSVGSource()
}, '*');
```

The `protocol` and `version` fields act like a message discriminator — the shell and demos both ignore any messages that do not carry `protocol: 'svg-playground'`. This prevents interference from third-party browser extensions or other iframes.

### 3.10 CSS custom properties ≈ global config variables

CSS custom properties (also called "CSS variables") are named values defined in CSS that you can reference throughout your stylesheets. They are conceptually identical to named constants or configuration values in C (`#define BG_COLOR 0x1a1a2e`) or Java (`static final String BG_COLOR = "#1a1a2e"`).

**Declaring a custom property:**

```css
:root {
  --bg: #1a1a2e;
  --accent: #00d4ff;
  --radius: 8px;
}
```

`:root` is the top-level element of the document (equivalent to `document.documentElement`). Defining variables on `:root` makes them globally available throughout the document.

**Using a custom property:**

```css
body {
  background: var(--bg);
}

button {
  border-radius: var(--radius);
  color: var(--accent);
}
```

**Overriding a custom property at runtime from JavaScript:**

```js
document.documentElement.style.setProperty('--accent', '#ff6b6b');
```

This is how the skin system works: when the user changes the theme, the shell sends new values for `--bg`, `--accent`, `--text`, etc. to the demo iframe, and the demo calls `setProperty` to update them. Because all CSS rules use `var(--accent)` rather than hardcoded hex values, the entire visual theme changes instantly.

### 3.11 localStorage ≈ a persistent key-value store in the browser

`localStorage` is a browser API that stores string key-value pairs that persist across browser sessions. It is scoped to the current origin (protocol + hostname + port) and survives page reloads and browser restarts.

```js
// Save a value (like writing to a config file)
localStorage.setItem('svg-playground-skin', 'minimal');

// Read it back later, in the same session or a future one
const savedSkin = localStorage.getItem('svg-playground-skin'); // 'minimal'

// Delete a value
localStorage.removeItem('svg-playground-skin');
```

This project uses `localStorage` in one place: `shell/skin-system.js` saves the user's selected skin so it persists across visits. When the skin system initialises it calls:

```js
const saved = localStorage.getItem('svg-playground-skin') || 'default';
applySkin(saved);
```

There is no server, no database, no user account — just a key in the browser's local storage.

---

## 4. Project Architecture Overview

The project is organised into four main areas:

```
svg-playground/
├── index.html              ← The shell / hub page (entry point)
├── shell/                  ← Shell orchestration code
│   ├── shell.js            ← Routing, iframe management, toolbar wiring
│   ├── shell.css           ← Shell visual styles
│   ├── code-panel.js       ← Live CodeMirror code editor
│   ├── skin-system.js      ← Skin loading and CSS variable broadcasting
│   ├── inspector.js        ← SVG element inspector (script injection + overlay)
│   ├── inspector-panel.js  ← Inspector property panel UI
│   └── skins/              ← SVG skin files (one file = one theme)
├── shared/                 ← Code shared between shell and every demo
│   ├── demo-contract.js    ← postMessage helpers + initDemo()
│   ├── svg-utils.js        ← SVG utility functions
│   └── styles/
│       ├── reset.css       ← Browser default style normalisation
│       └── demo-chrome.css ← Common demo page styles + CSS variables
├── demos/                  ← One subdirectory per demo
│   ├── _template/          ← Copy this to create a new demo
│   └── 01-infinite-scaling/ through 46-svg-vs-photo/
└── scripts/                ← Node.js build helper scripts
    ├── build-catalog.js    ← Scans demos/ and writes demos-catalog.json
    └── new-demo.js         ← Scaffolds a new demo from _template
```

The central design decision is **iframe isolation**: every demo is a completely self-contained HTML page. The shell is purely an orchestrator that wraps any demo in a toolbar, adds the code editor, and enables the inspector. A demo never imports anything from the shell, and the shell communicates with demos only through `postMessage`.

For a deeper discussion of the architecture, see `docs/ARCHITECTURE.md` (if present) or the `CLAUDE.md` file in the project root which contains the authoritative architectural notes.

---

## 5. How to Create a New Demo (Step by Step)

This section walks through creating a complete demo from scratch. We will create demo `47-spiral-generator` as a concrete example.

### Step 1: Run the scaffold script

The `new-demo.js` script copies the `_template` directory, renames files, and pre-fills the title in `manifest.json` and `index.html`.

```bash
node scripts/new-demo.js 47-spiral-generator "Spiral Generator" shapes-paths
```

**Arguments:**

| Argument | Value | Meaning |
|---|---|---|
| 1 | `47-spiral-generator` | The directory name. Format: `NN-kebab-case`. The number determines sort order in the gallery. |
| 2 | `"Spiral Generator"` | The human-readable title shown in the gallery card and page heading. Quote it if it contains spaces. |
| 3 | `shapes-paths` | The category slug. Must match one of the values in the hub's category filter. |

**What it creates:**

```
demos/47-spiral-generator/
├── index.html      ← Pre-filled with the title "Spiral Generator"
├── demo.js         ← Boilerplate with initDemo() already wired
└── manifest.json   ← Pre-filled with id, title, and category
```

You will see this output in the terminal:

```
Created demo: demos/47-spiral-generator/
  Title: Spiral Generator
  Category: shapes-paths

Next: edit demos/47-spiral-generator/index.html and demos/47-spiral-generator/demo.js
```

### Step 2: Edit manifest.json

Open `demos/47-spiral-generator/manifest.json`. It will look like this after the scaffold:

```json
{
  "id": "47-spiral-generator",
  "title": "Spiral Generator",
  "category": "shapes-paths",
  "difficulty": 1,
  "tech": ["vanilla"],
  "description": "Short description of what this demo shows.",
  "svgElements": [],
  "svgAttributes": []
}
```

Fill in every field:

```json
{
  "id": "47-spiral-generator",
  "title": "Spiral Generator",
  "category": "shapes-paths",
  "difficulty": 2,
  "tech": ["vanilla"],
  "description": "Build an Archimedean spiral by adjusting arm count, spacing, and stroke with live sliders.",
  "svgElements": ["path", "g"],
  "svgAttributes": ["d", "stroke", "stroke-width", "fill", "transform"]
}
```

**Field reference:**

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Must exactly match the directory name. Used as the URL hash (e.g. `#47-spiral-generator`). |
| `title` | string | Displayed as the card heading in the gallery and as the `<h1>` on the demo page. |
| `category` | string | One of the valid category slugs listed below. Controls which gallery filter shows this demo. |
| `difficulty` | number | `1` = beginner, `2` = intermediate, `3` = advanced. Rendered as filled/empty circles on the card. |
| `tech` | string array | Technologies or SVG features highlighted in this demo. Informational only; not used by any filter yet. |
| `description` | string | One sentence shown on the gallery card below the title. Keep it under 100 characters. |
| `svgElements` | string array | SVG element tags this demo demonstrates (e.g. `["path", "circle", "filter"]`). |
| `svgAttributes` | string array | SVG attributes this demo demonstrates (e.g. `["d", "r", "stroke-dasharray"]`). |

**Valid category values:**

```
core            shapes-paths    paint-style     text
transforms      filters         animation       interactivity
composability   data-driven     accessibility   performance
realism         meta
```

### Step 3: Edit index.html

Open `demos/47-spiral-generator/index.html`. The scaffold has already substituted the title, but you need to add your SVG content and controls:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Spiral Generator — SVG Playground</title>
  <link rel="stylesheet" href="../../shared/styles/reset.css">
  <link rel="stylesheet" href="../../shared/styles/demo-chrome.css">
</head>
<body>
  <div class="demo-container">

    <div class="demo-header">
      <h1>Spiral Generator</h1>
      <p>Build an Archimedean spiral by adjusting arm count, spacing, and stroke.</p>
    </div>

    <div class="demo-area">
      <!-- This SVG element is the "demo-svg" — the code panel will show its source.
           The class="demo-svg" is important: demo-contract.js uses it to locate
           the primary SVG when serialising source for the code editor. -->
      <svg class="demo-svg" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
        <!-- demo.js will draw into this SVG element via JavaScript -->
      </svg>
    </div>

    <!-- Controls are optional but common. Use the .controls CSS class so
         the shared stylesheet handles the layout automatically. -->
    <div class="controls">
      <label>
        Turns
        <input type="range" id="turns" min="1" max="10" value="4" step="0.5">
      </label>
      <label>
        Spacing
        <input type="range" id="spacing" min="5" max="40" value="20" step="1">
      </label>
      <label>
        Stroke width
        <input type="range" id="stroke-width" min="0.5" max="8" value="2" step="0.5">
      </label>
    </div>

  </div>

  <!-- The script must be type="module" to use ES import syntax.
       It must come at the end of <body> or use defer. -->
  <script type="module" src="./demo.js"></script>
</body>
</html>
```

**Anatomy of the template structure:**

```
.demo-container          ← Full-page flex column, centres content vertically
  .demo-header           ← Title and description text, centred
    <h1>                 ← Accent-coloured heading
    <p>                  ← Muted secondary text
  .demo-area             ← Dark panel with border, contains the actual SVG
    <svg class="demo-svg"> ← The SVG. Must have class="demo-svg" OR data-demo attribute.
  .controls              ← Flex row of interactive controls
    <label>+<input>      ← Slider, button, or select. Styled automatically.
```

The two `<link>` stylesheet tags load:

- `reset.css` — normalises browser default styles (removes margins, sets `box-sizing: border-box`, etc.)
- `demo-chrome.css` — defines the `.demo-container`, `.demo-area`, and `.controls` layout classes, plus all the CSS custom properties (`--bg`, `--accent`, etc.)

**Do not change** the paths to these stylesheets. They are relative to the demo's own directory, pointing two levels up (`../../`) to `shared/styles/`.

### Step 4: Edit demo.js

Open `demos/47-spiral-generator/demo.js`. The scaffold gives you:

```js
import { initDemo } from '../../shared/demo-contract.js';

// Initialize shell communication
initDemo({
  onSkinChange(skin, variables) {
    // Handle skin changes if needed
  },
  onCodeUpdate(code) {
    // Handle live code edits from shell
  }
});

// Demo logic here
```

Add your demo logic:

```js
import { initDemo } from '../../shared/demo-contract.js';

// ── Get references to DOM elements ───────────────────────────────────────────
const svg = document.querySelector('.demo-svg');
const turnsSlider = document.getElementById('turns');
const spacingSlider = document.getElementById('spacing');
const strokeSlider = document.getElementById('stroke-width');

// ── Drawing function ─────────────────────────────────────────────────────────

function drawSpiral() {
  const turns = parseFloat(turnsSlider.value);
  const spacing = parseFloat(spacingSlider.value);
  const strokeWidth = parseFloat(strokeSlider.value);

  // Build an SVG path "d" attribute for an Archimedean spiral
  const cx = 400, cy = 250;
  const steps = Math.floor(turns * 60);
  let d = '';

  for (let i = 0; i <= steps; i++) {
    const angle = (i / 60) * 2 * Math.PI;
    const r = spacing * (i / 60);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    d += (i === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2) + ' ';
  }

  // Clear previous content and add a new path element
  svg.innerHTML = `
    <path
      d="${d}"
      fill="none"
      stroke="var(--accent)"
      stroke-width="${strokeWidth}"
      stroke-linecap="round"
    />
  `;
}

// ── Wire up controls ──────────────────────────────────────────────────────────

turnsSlider.addEventListener('input', drawSpiral);
spacingSlider.addEventListener('input', drawSpiral);
strokeSlider.addEventListener('input', drawSpiral);

// ── Shell integration ─────────────────────────────────────────────────────────

initDemo({
  onSkinChange(skin, variables) {
    // The CSS variables are applied automatically by initDemo().
    // Re-draw so stroke="var(--accent)" picks up the new accent colour.
    drawSpiral();
  },
  onCodeUpdate(code) {
    // The user edited the SVG source in the code panel.
    // Replace the SVG content with the new markup.
    svg.innerHTML = code;
  }
});

// ── Initial render ────────────────────────────────────────────────────────────
drawSpiral();
```

**What `initDemo()` does (explained in detail):**

`initDemo()` is defined in `shared/demo-contract.js`. When called, it:

1. Registers a `message` event listener on `window`.
2. When a `skin-change` message arrives from the shell, it:
   a. Calls your `onSkinChange` callback (if you provided one).
   b. Applies the new CSS variables to `document.documentElement` automatically — you do not need to call `setProperty` yourself.
3. When a `code-update` message arrives (the user edited the SVG in the code panel), it calls your `onCodeUpdate` callback.
4. When a `request-source` message arrives, it automatically serialises the current SVG element and sends it back to the shell as a `source-response`.
5. It immediately sends a `demo-ready` message to the shell, carrying the page title and the initial SVG source. This triggers the shell to populate the code panel.

**When `window.parent === window`** (i.e. the demo is opened standalone, not inside the shell's iframe), `initDemo()` detects this condition and skips all `postMessage` calls gracefully. The demo still works as a normal page.

### Step 5: Test standalone

Before testing in the shell, confirm the demo works on its own. Open the file directly in your browser:

```
File > Open File > demos/47-spiral-generator/index.html
```

Or if you have the dev server running, navigate to:

```
http://localhost:5173/demos/47-spiral-generator/index.html
```

Confirm:

- The SVG renders correctly.
- All sliders update the drawing.
- There are no JavaScript errors in the browser developer console (press `F12` to open it; look at the "Console" tab).

### Step 6: Test in the shell

Make sure the dev server is running (`npm run dev`). Navigate to `http://localhost:5173`. Your demo will not appear in the gallery yet — you need to rebuild the catalog first (Step 8). But you can navigate directly using the hash URL:

```
http://localhost:5173/#47-spiral-generator
```

The shell will load your demo into the iframe. Verify:

- The demo renders inside the shell's iframe.
- The `</>` button opens the code panel and shows your SVG source.
- Editing the SVG in the code panel and pressing Ctrl+S (or just typing) updates the demo live.
- Changing the skin via the dropdown changes the accent colour in your demo.
- The **Inspect** button lets you click SVG elements and see their attributes in the inspector panel.

### Step 7: Rebuild the catalog

The gallery reads from a pre-generated JSON file called `demos-catalog.json`. You need to regenerate it to include your new demo:

```bash
npm run catalog
```

This runs `scripts/build-catalog.js`, which:

1. Reads every `demos/*/manifest.json` file (skipping directories that start with `_`).
2. Extracts the fields from each manifest.
3. Writes the combined data to `demos-catalog.json` in the project root.

You will see output like:

```
Built catalog with 47 demos → demos-catalog.json
```

### Step 8: Verify it appears in the hub gallery

With the dev server running and the catalog rebuilt, refresh `http://localhost:5173`. Your new demo should appear in the gallery as a card. If it does not:

- Check that the directory name matches the `id` field in `manifest.json` exactly.
- Check the browser console for errors (press `F12`).
- Verify `demos-catalog.json` was updated (open the file, search for your demo id).

---

## 6. Understanding the Shell System

The shell is the outer UI wrapper that provides the navigation, code editor, skin switcher, and inspector. It lives in `shell/shell.js` and is loaded by `index.html`.

### 6.1 How shell.js orchestrates everything

`shell.js` exports two functions that `index.html` calls directly:

```js
import { initShell, buildHub } from './shell/shell.js';
initShell();  // wire up toolbar buttons and routing
buildHub();   // fetch demos-catalog.json and render the gallery grid
```

**Routing.** The shell uses the URL hash (`window.location.hash`) for navigation. When you click a demo card (which is an `<a href="#47-spiral-generator">`), the hash changes. The shell listens for `hashchange` events:

```js
window.addEventListener('hashchange', handleRoute);
```

`handleRoute()` reads the hash and either shows the hub view (hash is empty) or loads the specified demo:

```js
function handleRoute() {
  const hash = window.location.hash.slice(1); // remove the leading '#'
  if (hash && hash !== '/') {
    loadDemo(hash);      // e.g. hash = '47-spiral-generator'
  } else {
    showHub();
  }
}
```

**Loading a demo.** `loadDemo(demoId)` hides the hub grid, shows the iframe view, and sets the iframe's `src`:

```js
demoIframe.src = `demos/${demoId}/index.html`;
```

After the iframe finishes loading, the shell sends a `request-source` message to ask the demo for its SVG source (which populates the code panel), and re-injects the inspector script if the inspector is active.

**Receiving messages from the demo.** The shell listens for all `postMessage` events on `window`:

```js
window.addEventListener('message', (event) => {
  const data = event.data;
  if (data?.protocol !== 'svg-playground') return;

  switch (data.type) {
    case 'demo-ready':
      if (data.source) setSource(data.source); // populate code panel
      break;
    case 'source-response':
      if (data.source) setSource(data.source);
      break;
  }
});
```

### 6.2 How the code panel works

`shell/code-panel.js` manages the live code editor. It is designed around **lazy loading**: CodeMirror is a large library (~300 KB), so it is not loaded until the user clicks the `</>` button for the first time.

The sequence when the user first opens the code panel:

1. `togglePanel()` is called from `shell.js`.
2. `setSource(svgSource)` is called with the demo's current SVG.
3. Because `editorView` is `null` (CodeMirror has not loaded yet), `loadEditor()` is called.
4. `loadEditor()` uses dynamic `import()` to fetch CodeMirror from `node_modules`:
   ```js
   const [{ EditorView, basicSetup }, { xml }, { oneDark }] = await Promise.all([
     import('codemirror'),
     import('@codemirror/lang-xml'),
     import('@codemirror/theme-one-dark')
   ]);
   ```
5. The editor is created and mounted into the `#code-panel-editor` div.
6. An update listener fires every time the user types, calling the `onChange` callback.
7. The `onChange` callback in `shell.js` sends a `code-update` message to the demo iframe.

**Fallback.** If CodeMirror fails to load (network error, very old browser), `loadFallbackEditor()` creates a plain `<textarea>` with the same interface. Editing still works, just without syntax highlighting.

### 6.3 How the skin system works

`shell/skin-system.js` manages themes. The flow when the user picks a new skin:

1. The user selects a skin from the dropdown. `shell.js` calls `applySkin('minimal')`.
2. `applySkin()` fetches the skin's SVG file from `shell/skins/minimal.svg`.
3. The SVG text is parsed with a regex to extract the CSS custom properties from the `<style>` block's `:root` rule.
4. Those properties are applied to the shell's own `document.documentElement` (so the shell chrome re-themes itself).
5. The decorative SVG is injected into a fixed-position `<div id="skin-decor">` behind all other content (opacity 0.12, pointer-events none).
6. A `skin-change` message is sent to the demo iframe carrying the skin name and the extracted variables dictionary.
7. Inside the demo, `initDemo()` catches this message and calls `applySkinVariables(variables)`, which loops over the dictionary and calls `document.documentElement.style.setProperty()` for each entry.

The selected skin name is saved to `localStorage` so it persists across visits:

```js
localStorage.setItem('svg-playground-skin', skinId);
```

### 6.4 How the inspector works

`shell/inspector.js` implements a DevTools-like element picker that works across all demos without any demo modifications.

**The injection mechanism.** When the inspector is enabled, `inspector.js` injects a self-contained script string (`INJECT_SCRIPT`) directly into the demo iframe using `contentWindow.eval()`:

```js
demoIframe.contentWindow.eval(INJECT_SCRIPT);
```

`INJECT_SCRIPT` is a string containing a complete IIFE (Immediately Invoked Function Expression) that:

- Attaches `mousemove` and `click` listeners to all SVG elements in the demo.
- On hover, collects the element's tag, attributes, bounding box, computed styles, and DOM path, then sends an `inspector-hover` message to the shell.
- On click, sends an `inspector-select` message.
- Listens for `inspector-enable`, `inspector-disable`, and `inspector-mutate` messages from the shell.

**The overlay.** The shell creates a transparent `<div id="inspector-overlay">` positioned exactly on top of the iframe. When hover/select messages arrive, the shell draws bounding-box highlight rectangles and labels inside this overlay div. This avoids modifying the demo's DOM for visual feedback.

**Attribute mutation.** When the user edits an attribute in the inspector panel, `inspector-panel.js` calls `mutateAttribute(attrName, newValue)`. This sends an `inspector-mutate` message to the demo. The injected script applies the change directly to the selected element:

```js
window.__svgInspectorSelected.setAttribute(data.attr, data.value);
```

The change is live and immediate.

---

## 7. The PostMessage Protocol

All communication between the shell and demos uses a structured message envelope:

```js
{
  protocol: 'svg-playground',   // Always this string. Used to filter out unrelated messages.
  version: 1,                   // Protocol version. Allows future breaking changes.
  type: '<message-type>',       // Which message this is. See table below.
  // ... additional payload fields depending on type
}
```

### Message types reference

| Type | Direction | Description | Payload fields |
|---|---|---|---|
| `skin-change` | shell → demo | A new skin has been selected. Apply its CSS variables. | `skin` (string): skin id. `variables` (object): map of CSS property names to values, e.g. `{ "--bg": "#1a1a2e", "--accent": "#00d4ff" }` |
| `code-update` | shell → demo | The user edited the SVG source in the code panel. Update the live demo. | `code` (string): the full new SVG markup as a string |
| `request-source` | shell → demo | The shell needs the demo's current SVG source (e.g. after a demo loads). | *(no additional payload)* |
| `demo-ready` | demo → shell | The demo has finished loading and is ready to receive messages. | `title` (string): the demo's page title. `source` (string): the initial SVG markup |
| `source-response` | demo → shell | Reply to a `request-source` message. | `source` (string): the current SVG markup |
| `title-update` | demo → shell | The demo wants to update the display title (e.g. after a mode change). | `title` (string): the new title |
| `inspector-hover` | demo → shell | The user hovered over an SVG element while the inspector is active. | `tag`, `attrs`, `bbox`, `path`, `computed`, `hasChildren`, `childCount`, `textContent` |
| `inspector-select` | demo → shell | The user clicked an SVG element while the inspector is active. | Same fields as `inspector-hover` |
| `inspector-deselect` | demo → shell | The user pressed Escape to deselect. | *(no additional payload)* |
| `inspector-enable` | shell → demo (injected script) | Turn on element picking in the demo. | *(no additional payload)* |
| `inspector-disable` | shell → demo (injected script) | Turn off element picking in the demo. | *(no additional payload)* |
| `inspector-mutate` | shell → demo (injected script) | Change an attribute on the currently selected element. | `action` (string): `"set"` or `"remove"`. `attr` (string): attribute name. `value` (string): new value (for `"set"` only) |

### Using the protocol in a demo

The helper functions in `shared/demo-contract.js` handle all of this for you:

```js
import { initDemo, sendToShell, MSG } from '../../shared/demo-contract.js';

// Standard setup — handles skin-change, request-source, and demo-ready automatically
initDemo({
  onSkinChange(skin, variables) { /* react to skin change */ },
  onCodeUpdate(code) { /* react to live code edit */ }
});

// Send a custom message to the shell (rarely needed in demos)
sendToShell(MSG.TITLE_UPDATE, { title: 'My Updated Title' });
```

### Sending a message directly (without the helpers)

If you need to send a message that does not have a helper:

```js
// From a demo, to the shell
window.parent.postMessage({
  protocol: 'svg-playground',
  version: 1,
  type: 'title-update',
  title: 'Mode: Advanced'
}, '*');
```

```js
// From the shell, to the demo
demoIframe.contentWindow.postMessage({
  protocol: 'svg-playground',
  version: 1,
  type: 'code-update',
  code: newSvgSource
}, '*');
```

---

## 8. CSS Theming System

The theming system is built on CSS custom properties. Every colour, spacing, shadow, and border-radius value in the project is referenced through a custom property rather than hardcoded.

### 8.1 The complete set of custom properties

These are defined with default values in `shared/styles/demo-chrome.css` and overridden by each skin:

| Property | Default (Midnight skin) | Purpose |
|---|---|---|
| `--bg` | `#1a1a2e` | Main page background colour |
| `--bg-surface` | `#16213e` | Card, panel, and surface background colour |
| `--text` | `#e0e0e0` | Primary text colour |
| `--text-muted` | `#8888aa` | Secondary, dimmed, or caption text |
| `--accent` | `#00d4ff` | Brand highlight, interactive element colour, and SVG stroke colour |
| `--accent-hover` | `#00b8e6` | Accent colour when a button is hovered |
| `--border` | `#2a2a4a` | Border colour for panels and inputs |
| `--radius` | `8px` | Border-radius value for cards and panels |
| `--shadow` | `0 2px 12px rgba(0,0,0,0.3)` | Box-shadow for elevated elements |

### 8.2 How to use them in your demo

Simply reference the properties with `var()` in your CSS or HTML style attributes:

```css
/* In a <style> block or .css file */
.my-shape {
  fill: var(--accent);
  stroke: var(--border);
  filter: drop-shadow(var(--shadow));
}
```

```html
<!-- Inline on SVG attributes -->
<rect fill="var(--bg-surface)" stroke="var(--border)" rx="var(--radius)"/>
```

```js
// Dynamically in JavaScript
const color = getComputedStyle(document.documentElement)
  .getPropertyValue('--accent')
  .trim(); // returns '#00d4ff' or whatever the current skin has set
```

### 8.3 How skins override these values

Each skin SVG file contains a `<style>` block with a `:root` rule:

```xml
<!-- shell/skins/minimal.svg -->
<svg xmlns="http://www.w3.org/2000/svg" data-skin="minimal" data-name="Minimal">
  <style>
    :root {
      --bg: #f5f5f0;
      --bg-surface: #ffffff;
      --text: #2a2a2a;
      --text-muted: #666666;
      --accent: #0066cc;
      --accent-hover: #0052a3;
      --border: #e0e0e0;
      --radius: 6px;
      --shadow: 0 1px 4px rgba(0,0,0,0.08);
    }
  </style>
  <!-- Optional decorative SVG shapes shown as background -->
</svg>
```

The skin system reads these values and applies them to both the shell document and the demo iframe. Because all CSS rules use `var(--bg)` rather than hardcoded `#f5f5f0`, a single property update re-themes the entire UI.

---

## 9. How to Create a New Skin

A skin is a single SVG file. Creating one requires three steps.

### Step 1: Create the SVG file

Create a new file in `shell/skins/`. Name it after your skin's id, e.g. `shell/skins/forest.svg`.

Minimum required structure:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"
     data-skin="forest"
     data-name="Forest">
  <style>
    :root {
      --bg: #1a2e1a;
      --bg-surface: #162616;
      --text: #d4e8d4;
      --text-muted: #88aa88;
      --accent: #4caf50;
      --accent-hover: #388e3c;
      --border: #2a4a2a;
      --radius: 8px;
      --shadow: 0 2px 12px rgba(0,0,0,0.4);
    }
  </style>
</svg>
```

**Required attributes on the `<svg>` element:**

| Attribute | Value | Meaning |
|---|---|---|
| `data-skin` | your skin's id | Must match the key you add to the `SKINS` object (Step 2) |
| `data-name` | human-readable name | Displayed in the skin selector dropdown |
| `viewBox` | `"0 0 1920 1080"` | Standard widescreen canvas — keep this consistent |

**All nine CSS custom properties must be defined.** If you omit one, the shell will use the browser's initial value (usually transparent or zero), which will look broken.

**Optional: decorative background shapes.** After the `<style>` block you can add any SVG shapes. These are injected as a fixed-position background (opacity 0.12, z-index -1, pointer-events none) behind the shell chrome. Keep the shapes simple — they are purely decorative.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"
     data-skin="forest" data-name="Forest">
  <style>
    :root {
      --bg: #1a2e1a;
      --bg-surface: #162616;
      --text: #d4e8d4;
      --text-muted: #88aa88;
      --accent: #4caf50;
      --accent-hover: #388e3c;
      --border: #2a4a2a;
      --radius: 8px;
      --shadow: 0 2px 12px rgba(0,0,0,0.4);
    }
  </style>

  <!-- Subtle tree silhouettes in the background -->
  <defs>
    <pattern id="trees" width="80" height="120" patternUnits="userSpaceOnUse">
      <polygon points="40,10 20,80 60,80" fill="#2a4a2a" opacity="0.6"/>
      <rect x="36" y="80" width="8" height="30" fill="#2a4a2a" opacity="0.4"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#trees)" opacity="0.5"/>
</svg>
```

### Step 2: Register the skin in skin-system.js

Open `shell/skin-system.js` and find the `SKINS` object at the top of the file:

```js
const SKINS = {
  default: { name: 'Midnight', file: 'default.svg' },
  minimal: { name: 'Minimal', file: 'minimal.svg' },
  neon:    { name: 'Neon',    file: 'neon.svg' },
  blueprint: { name: 'Blueprint', file: 'blueprint.svg' }
};
```

Add your new skin:

```js
const SKINS = {
  default:   { name: 'Midnight',  file: 'default.svg' },
  minimal:   { name: 'Minimal',   file: 'minimal.svg' },
  neon:      { name: 'Neon',      file: 'neon.svg' },
  blueprint: { name: 'Blueprint', file: 'blueprint.svg' },
  forest:    { name: 'Forest',    file: 'forest.svg' }   // ← add this line
};
```

The key (`'forest'`) is the skin id used in the URL, localStorage, and postMessage payloads. The `name` value appears in the dropdown. The `file` value is the filename in `shell/skins/`.

### Step 3: Verify

1. Start or restart the dev server (`npm run dev`).
2. Open `http://localhost:5173`.
3. Click the skin selector dropdown. Your new skin should appear as "Forest".
4. Select it. The shell and the active demo should immediately re-theme with your colours.
5. Reload the page. The skin should persist (it was saved to localStorage).

If the skin does not appear in the dropdown, check the browser console for JavaScript errors. Common problems: a typo in the `file` path, a missing required CSS property, or malformed SVG syntax.

---

## 10. Build and Deployment

### 10.1 The build command

```bash
npm run build
```

This runs the following sequence (as defined in `package.json`):

```
node scripts/build-catalog.js && vite build
```

**Phase 1: `node scripts/build-catalog.js`**

Reads every `demos/*/manifest.json`, assembles an array of demo metadata objects, and writes `demos-catalog.json`. This file is what the shell fetches at runtime to populate the gallery grid.

**Phase 2: `vite build`**

Vite reads `vite.config.js`, which specifies multiple entry points:

```js
input: {
  main: 'index.html',              // shell / hub page
  'demos/01-infinite-scaling': 'demos/01-infinite-scaling/index.html',
  'demos/02-file-size': 'demos/02-file-size/index.html',
  // ... one entry per demo
}
```

For each entry point, Vite:

1. Traces all `import` statements recursively to find every JavaScript module.
2. Bundles related modules together.
3. Minifies JavaScript, CSS, and HTML.
4. Writes output files to `dist/` with content-hash filenames (e.g. `demo-Bh7X9K.js`) for long-term browser caching.
5. Writes an `index.html` for each entry point that references the hashed files.

### 10.2 The dist/ output

After a build, `dist/` contains a completely static site — plain HTML, CSS, and JavaScript files with no server-side code required. You can open `dist/index.html` directly in a browser (using `file://` protocol) but some features may not work correctly due to browser security restrictions on local files. Use a static file server instead.

### 10.3 Previewing the build

```bash
npm run preview
```

This starts a local HTTP server serving `dist/` at `http://localhost:4173`. Use this to do a final check before deploying.

### 10.4 Deploying to GitHub Pages

1. Push your repository to GitHub.
2. In the repository settings, go to **Pages**.
3. Set the source to **GitHub Actions**.
4. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: write
      id-token: write

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - run: npm ci

      - run: npm run build

      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

      - uses: actions/deploy-pages@v4
```

5. Push the workflow file. GitHub Actions will build and deploy the site automatically on every push to `main`.

**Note:** if you deploy to a subdirectory (e.g. `https://username.github.io/svg-playground/`), you must add a `base` option to `vite.config.js`:

```js
export default defineConfig({
  base: '/svg-playground/',   // ← add this
  // ... rest of config
});
```

### 10.5 Deploying to Netlify

1. Connect your repository to Netlify (go to `app.netlify.com`, click **Add new site**, and follow the prompts).
2. Netlify auto-detects Vite projects. Build command: `npm run build`. Publish directory: `dist`.
3. Click Deploy. Done.

### 10.6 Deploying to any static web server (Apache, Nginx, S3, etc.)

Run `npm run build`, then upload the contents of `dist/` to your server's web root. No server-side code, databases, or environment variables are needed.

### 10.7 No-Node fallback: running demos without a build step

Individual demos are self-contained HTML files. If Node.js is not available, you can open any demo directly:

**Using Python's built-in HTTP server** (avoids `file://` CORS issues):

```bash
# Python 3
python -m http.server 8080

# Then open: http://localhost:8080/demos/01-infinite-scaling/index.html
```

**Using Node.js's built-in http server** (if you have Node but not Vite):

```bash
npx serve .
```

The shell at `index.html` also works with this approach, but the gallery will fall back to a hardcoded set of five demo cards because `demos-catalog.json` may not exist without running `npm run catalog` first.

---

## 11. Common Development Tasks

### 11.1 Adding a control slider to a demo

Control sliders are standard HTML `<input type="range">` elements inside the `.controls` div. The shared `demo-chrome.css` stylesheet handles their appearance automatically.

**In index.html**, add inside the `.controls` div:

```html
<div class="controls">
  <label>
    Radius
    <input type="range" id="radius-slider" min="10" max="200" value="80" step="1">
  </label>
  <span id="radius-value">80</span>
</div>
```

**In demo.js**, read the slider's value and react to changes:

```js
const radiusSlider = document.getElementById('radius-slider');
const radiusDisplay = document.getElementById('radius-value');

// Update when the slider moves
radiusSlider.addEventListener('input', () => {
  const r = radiusSlider.value;
  radiusDisplay.textContent = r;

  // Apply to SVG
  document.querySelector('circle').setAttribute('r', r);
});
```

The `input` event fires on every drag position (continuous). If you prefer to update only when the user releases the handle, use the `change` event instead.

### 11.2 Making a demo respond to skin changes

When the user switches skins, the shell broadcasts new CSS variable values. `initDemo()` handles applying them to the document root automatically. If your demo uses `var(--accent)` in SVG attributes, those update instantly.

For demos that construct SVG programmatically (e.g. setting `setAttribute('fill', someColor)`), you need to re-draw after a skin change. Use the `onSkinChange` callback in `initDemo()`:

```js
function draw() {
  // Read the current accent colour from CSS variables
  const accentColor = getComputedStyle(document.documentElement)
    .getPropertyValue('--accent')
    .trim();

  svg.innerHTML = `<circle cx="400" cy="250" r="100" fill="${accentColor}"/>`;
}

initDemo({
  onSkinChange(skin, variables) {
    // Variables have already been applied to the document by the time this runs.
    // Just re-draw and your code will pick up the new values.
    draw();
  }
});

draw(); // initial render
```

### 11.3 Adding computed properties to the inspector panel

The inspector panel shows a "Computed" section for each selected element. The data comes from the injected script in `inspector.js`, which calls `getComputedStyle(el)` inside the demo iframe.

The currently captured computed properties are:

```js
{
  fill, stroke, strokeWidth, opacity,
  display, visibility, fontSize, fontFamily
}
```

To add more computed properties, find `getComputed()` inside the `INJECT_SCRIPT` string in `shell/inspector.js` and add to the return object:

```js
function getComputed(el) {
  try {
    const cs = getComputedStyle(el);
    return {
      fill: cs.fill,
      stroke: cs.stroke,
      strokeWidth: cs.strokeWidth,
      opacity: cs.opacity,
      display: cs.display,
      visibility: cs.visibility,
      fontSize: cs.fontSize,
      fontFamily: cs.fontFamily,
      // Add new properties here:
      transform: cs.transform,
      clipPath: cs.clipPath,
    };
  } catch { return {}; }
}
```

Because `INJECT_SCRIPT` is a string, you are editing JavaScript-inside-a-string. Be careful with quote characters.

### 11.4 Debugging postMessage communication

When a message is not arriving or the demo is not responding, use the browser DevTools to trace the messages.

**Method 1: log all playground messages in the shell console.**

Open `index.html`'s DevTools console (`F12`) and paste:

```js
window.addEventListener('message', e => {
  if (e.data?.protocol === 'svg-playground') console.log('[shell received]', e.data);
});
```

**Method 2: log all messages inside the demo iframe.**

Click the demo iframe in the DevTools Elements panel, then use the console dropdown to switch context to the iframe's origin. Paste:

```js
window.addEventListener('message', e => {
  if (e.data?.protocol === 'svg-playground') console.log('[demo received]', e.data);
});
```

Or add a temporary log directly in the demo's `demo.js`:

```js
window.addEventListener('message', (e) => {
  console.log('[demo got message]', e.data);
});
```

**Method 3: check same-origin requirements.**

The inspector uses `contentWindow.eval()`, which requires both the shell page and the demo to be served from the same origin. If you open `index.html` via `file://` and the demo is also loaded as `file://`, this may work. But if any cross-origin URLs are involved, `eval()` will be blocked. Always test using `npm run dev` or a proper static server, not by double-clicking the HTML files.

---

## 12. Troubleshooting

### "Module not found" or "Cannot find module" error

**Symptom:** The browser console shows an error like `Failed to resolve import "../../shared/demo-contract.js"`.

**Cause:** The `node_modules/` directory is missing, or a file was moved/renamed.

**Fix:**

```bash
npm install
```

If the error mentions a specific file path (not a package), check that the import path in your code exactly matches the actual file location and extension.

### Demo doesn't appear in the hub gallery

**Symptom:** You created a new demo directory but it does not appear as a card on the hub page.

**Cause:** `demos-catalog.json` has not been regenerated since you added the demo.

**Fix:**

```bash
npm run catalog
```

Then reload the browser. If the demo still does not appear, check:

1. The directory name does not start with `_` or `.` (those are skipped).
2. `manifest.json` exists in the demo directory and is valid JSON (no trailing commas, no missing quotes).
3. The `id` field in `manifest.json` matches the directory name exactly.

### Skin doesn't apply or reverts to default

**Symptom:** You select a skin from the dropdown and nothing changes, or it changes briefly then reverts.

**Possible causes and fixes:**

1. **The skin file could not be fetched.** Check the browser console for a fetch error. Confirm the filename in `SKINS` in `skin-system.js` exactly matches the actual `.svg` filename (including case — file systems on Linux are case-sensitive).

2. **The skin file has a CSS syntax error.** The `extractVariables()` regex in `skin-system.js` uses a simple regex on the `:root { }` block. Make sure every property declaration ends with a semicolon and there are no nested rules.

3. **A stale `localStorage` value is overriding your change.** Open DevTools, go to **Application > Local Storage > localhost:5173**, find `svg-playground-skin`, and delete it. Reload the page.

### Code panel is empty or shows no source

**Symptom:** You open the `</>` code panel and it is empty.

**Possible causes and fixes:**

1. **The demo has not sent a `demo-ready` message.** This means `initDemo()` was not called in the demo's `demo.js`. Verify the import and function call are present.

2. **The demo has no SVG element matching the selector.** `getSVGSource()` in `demo-contract.js` looks for `svg.demo-svg`, `svg[data-demo]`, or `svg:not([data-shell])`. Your SVG element must match at least one of these. The easiest fix is to add `class="demo-svg"` to your `<svg>` tag.

3. **The demo is not serving from the same origin as the shell.** If you are using `file://` URLs, `postMessage` may be blocked. Use the dev server (`npm run dev`).

### Inspector is not working or throws errors

**Symptom:** Clicking the Inspect button does nothing, or clicking elements in a demo shows no information in the inspector panel.

**Possible causes and fixes:**

1. **Same-origin policy.** The inspector injects a script via `contentWindow.eval()`, which requires the iframe to be loaded from the same origin as the shell. Always use `npm run dev` or a static server — do not open files directly with `file://`.

2. **The iframe `sandbox` attribute blocks script injection.** The iframe in `index.html` is declared with `sandbox="allow-scripts allow-same-origin"`. If `allow-same-origin` is ever removed, `eval()` will be blocked and the inspector will silently fail.

3. **The demo's SVG uses `pointer-events: none`.** If the SVG or its elements have `pointer-events: none` in CSS, mouse events are not fired and the injected handlers never trigger. Remove the property or override it.

4. **The inspector overlay is hidden.** The overlay div (`#inspector-overlay`) must be positioned as a sibling of the iframe inside `.demo-frame-container`. If the HTML structure changed, the overlay may not be positioned correctly.

### Hot reload is not updating the page

**Symptom:** You save a file but the browser does not update.

**Fix:** This is usually a one-time issue. Try:

- Hard-refresh the browser: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (macOS).
- Stop the dev server (`Ctrl+C`) and restart it (`npm run dev`).

Note that changes to `index.html` cause a full page reload, not a hot swap. This is expected.

---

## 13. Code Style and Conventions

### 13.1 Language: ES modules, no TypeScript

All source files are `.js`, not `.ts`. The project deliberately avoids TypeScript to keep the barrier to contribution low and to keep the code readable without build-step type stripping. Type safety is achieved through careful naming, JSDoc comments on public functions, and early input validation.

All files use ES module syntax (`import`/`export`). The `"type": "module"` in `package.json` enforces this globally.

### 13.2 Framework: Vanilla JavaScript

There are no frontend frameworks (React, Vue, Angular, Svelte, etc.). Every demo is plain HTML + CSS + JavaScript. This is intentional: demos are meant to illustrate SVG capabilities directly, not framework integration patterns. Using `document.querySelector()` and `element.setAttribute()` is correct and expected.

### 13.3 Dependencies: minimal

The only runtime dependency is CodeMirror, and it is loaded lazily. If you find yourself wanting to add a new `npm` dependency to a demo, ask: can this be done in 10 lines of vanilla JavaScript instead? For most SVG tasks the answer is yes.

### 13.4 CSS: custom properties for all colours

Never hardcode hex colour values in demo CSS or inline styles. Always use `var(--accent)`, `var(--bg)`, `var(--text)`, etc. This ensures your demo re-themes correctly when the user switches skins.

```js
// Wrong: hardcodes a color
circle.setAttribute('fill', '#00d4ff');

// Right: uses the theme variable
circle.setAttribute('fill', 'var(--accent)');
```

### 13.5 Demo IDs and naming

Demo directories follow the pattern `NN-kebab-case`:

- `NN` is a two-digit zero-padded number. It determines the sort order in the gallery.
- The kebab-case slug should describe the demo concisely.
- Valid examples: `01-infinite-scaling`, `22-smil-animation`, `47-spiral-generator`
- Invalid: `7-spiral` (not zero-padded), `47_spiral_generator` (underscores not hyphens), `47-Spiral-Generator` (uppercase letters)

### 13.6 Self-contained demos

Demos must not import from other demos. Every demo directory should be self-contained — the only permitted imports from outside the demo's directory are:

```js
import { ... } from '../../shared/demo-contract.js';
import { ... } from '../../shared/svg-utils.js';
```

No demo should import from `shell/`, and no demo should read or write global state that other demos depend on.

### 13.7 Error handling

Validate inputs and handle errors explicitly. Avoid letting errors propagate silently:

```js
// Wrong: crashes if svg is null
const bbox = document.querySelector('.demo-svg').getBBox();

// Right: guard against null
const svgEl = document.querySelector('.demo-svg');
if (!svgEl) {
  console.error('demo-svg element not found');
  return;
}
const bbox = svgEl.getBBox();
```

For `postMessage` handlers, always check the `protocol` field before acting:

```js
window.addEventListener('message', (event) => {
  const data = event.data;
  // Always validate before using
  if (!data || data.protocol !== 'svg-playground') return;
  // Safe to use data.type now
});
```

### 13.8 Function and variable naming

Follow the existing conventions:

| Case | Used for | Examples |
|---|---|---|
| `camelCase` | Functions and variables | `drawSpiral`, `isActive`, `currentSkin` |
| `UPPER_SNAKE_CASE` | Module-level constants | `PROTOCOL`, `VERSION`, `SKINS` |
| `PascalCase` | Classes (rare in this codebase) | `EditorView`, `DOMParser` |
| `kebab-case` | HTML id attributes, CSS classes, file names | `demo-svg`, `code-panel`, `new-demo.js` |

### 13.9 Comments

Write comments that explain *why*, not *what*. The code itself shows what it does; a comment's value is explaining intent or non-obvious reasoning:

```js
// Good: explains why
// Use a 300ms delay to ensure the iframe's document is fully interactive
// before injecting the inspector script. Without this, eval() may run
// before the demo's DOMContentLoaded has fired.
setTimeout(() => injectScript(), 300);

// Bad: restates the code
// Set the timeout to 300ms
setTimeout(() => injectScript(), 300);
```

Public functions in shared files should have JSDoc comments:

```js
/**
 * Apply a set of CSS custom properties to the document root.
 * Used by both the shell and demos to apply skin variables.
 *
 * @param {Record<string, string>} variables - Map of property name to value,
 *   e.g. { '--bg': '#1a1a2e', '--accent': '#00d4ff' }
 */
function applySkinVariables(variables) {
  if (!variables) return;
  const root = document.documentElement;
  for (const [key, value] of Object.entries(variables)) {
    root.style.setProperty(key, value);
  }
}
```

---

*This guide was written against the codebase state as of March 2026. If you find a discrepancy between this document and the source code, the source code is authoritative.*
