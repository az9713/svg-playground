# SVG Playground - Project Context

## Project Overview

Interactive SVG playground featuring 46 demos, a hub/gallery shell, live code editor, and SVG inspector. The project is designed for learning and experimenting with SVG features in an isolated, interactive environment.

## Source Code Location

All source code and documentation lives in `C:\Users\simon\Downloads\svg-playground\`.

## Tech Stack

- **Runtime**: Vanilla HTML, JavaScript, CSS — no frameworks
- **Build tool**: Vite 5
- **Editor**: CodeMirror 6
  - `@codemirror/lang-xml` — SVG/XML syntax highlighting
  - `@codemirror/lang-css` — CSS syntax highlighting
  - `@codemirror/theme-one-dark` — editor theme

## Key Architecture Decisions

### iframe Isolation

Each demo runs inside an `<iframe>`. This keeps demos self-contained and prevents global state from leaking between demos. The shell and demo iframes communicate exclusively via `postMessage`.

### Messaging Protocol

All cross-iframe messages use the `'svg-playground'` protocol at version 1. The message envelope looks like:

```js
{ protocol: 'svg-playground', version: 1, type: '<message-type>', payload: { ... } }
```

Supported message types:

| Type | Direction | Purpose |
|---|---|---|
| `skin-change` | shell -> demo | Apply a new skin (CSS custom properties) |
| `code-update` | shell -> demo | Push edited source code into the demo |
| `request-source` | shell -> demo | Ask the demo to send its current source |
| `demo-ready` | demo -> shell | Demo has finished loading |
| `source-response` | demo -> shell | Response carrying the demo's source code |
| `title-update` | demo -> shell | Demo reports its display title |

### SVG Skins

Skin files are SVG documents that declare CSS custom properties inside a `:root` rule. The skin system reads those properties and injects them into the demo iframe's document, enabling live re-theming without a page reload.

### Inspector

The inspector works by injecting a script into the active demo iframe. The injected script adds hover/click listeners to SVG elements and forwards element metadata back to the shell via `postMessage`, where it is rendered in the inspector panel.

### Demos as Standalone Files

Every demo is a self-contained HTML file that works when opened directly in a browser without the shell. The shell is purely an orchestrator that adds editing, skinning, and inspection on top.

## Directory Structure

```
svg-playground/
├── shell/                  # Shell / orchestrator
│   ├── shell.js            # Main shell entry point
│   ├── code-panel.js       # CodeMirror editor integration
│   ├── skin-system.js      # Skin loading and application
│   ├── inspector.js        # Script injection for element inspection
│   ├── inspector-panel.js  # Inspector UI panel
│   ├── shell.css           # Shell styles
│   └── skins/              # SVG skin files
├── shared/                 # Shared utilities used by demos and shell
│   ├── demo-contract.js    # postMessage protocol helpers
│   ├── svg-utils.js        # SVG utility functions
│   └── styles/             # Shared CSS (custom properties, resets, etc.)
├── demos/                  # All demo directories
│   ├── _template/          # Starter template for new demos
│   ├── 01-*/               # Demo 01 ...
│   └── 46-*/               # Demo 46 ...
└── scripts/
    ├── build-catalog.js    # Generates demos-catalog.json from manifests
    └── new-demo.js         # Scaffolds a new demo directory
```

## npm Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Generate catalog then run Vite build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run catalog` | Regenerate `demos-catalog.json` only |
| `npm run new-demo` | Scaffold a new demo from `_template` |

### Build Details

The build command expands to:

```
node scripts/build-catalog.js && vite build
```

`build-catalog.js` reads every `demos/*/manifest.json` and writes `demos-catalog.json`. Vite then bundles everything into `dist/`.

## Conventions

### Modules

The project uses ES modules throughout. `package.json` sets `"type": "module"`, so all `.js` files use `import`/`export` syntax.

### Demo IDs and Naming

Demo directories follow the pattern `NN-kebab-name`, e.g. `01-basic-shapes`, `12-clip-paths`. The numeric prefix determines display order in the gallery.

### manifest.json Schema

Each demo directory contains a `manifest.json`:

```json
{
  "id": "01-basic-shapes",
  "title": "Basic Shapes",
  "category": "Fundamentals",
  "difficulty": "beginner",
  "tech": ["rect", "circle", "ellipse"],
  "description": "Short description shown in the gallery card.",
  "svgElements": ["rect", "circle", "ellipse", "line"],
  "svgAttributes": ["cx", "cy", "r", "fill", "stroke"]
}
```

### CSS Custom Properties for Theming

All components use a shared set of custom properties. The core set is:

| Property | Purpose |
|---|---|
| `--bg` | Page background |
| `--bg-surface` | Card / panel background |
| `--text` | Primary text colour |
| `--text-muted` | Secondary / dimmed text |
| `--accent` | Brand / highlight colour |
| `--border` | Border colour |

Skins override these properties to re-theme the entire application.

### Demo Template

New demos should be scaffolded from `demos/_template/` using `npm run new-demo`. The template includes the boilerplate `postMessage` contract wiring so demos work both standalone and inside the shell.

## Testing Approach

There is no automated test suite. Verification is done manually by checking:

1. Dev server — `npm run dev`, open shell, navigate demos
2. Standalone — open a demo HTML file directly in the browser
3. Code panel — edit code and confirm the demo updates live
4. Skin switch — cycle through skins and confirm theming applies
5. Build — `npm run build` completes without errors, `npm run preview` works
6. Mobile — verify layout is usable on a narrow viewport
7. No-Node fallback — confirm demos open without a build step if needed
