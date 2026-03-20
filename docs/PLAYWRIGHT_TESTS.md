# Playwright Test Suite

Automated browser tests using [Playwright](https://playwright.dev/) to verify demo loading, interactivity, export controls, and shell integration across all 46 demos.

## Prerequisites

```bash
npm install          # installs playwright as devDependency
npx playwright install chromium   # downloads Chromium browser (first time only)
```

## Running Tests

Start the dev server, then run the test scripts:

```bash
# Terminal 1: start dev server
npm run dev -- --port 5200

# Terminal 2: run tests
node tests/test-demos.mjs      # full demo suite
node tests/test-exports.mjs    # export controls only
```

Override the base URL with `BASE_URL` env var:
```bash
BASE_URL=http://localhost:3000 node tests/test-demos.mjs
```

---

## Test Files

### `tests/test-demos.mjs` — Demo Loading & Shell Integration

**9 test groups, ~70+ assertions.**

| Test | What it verifies |
|------|-----------------|
| **1. Hub page** | Title, 46 demo cards rendered, search input, category filter, skin selector with 4 options |
| **2. Search filter** | Typing "animation" filters cards; clearing restores all 46 |
| **3. Category filter** | Selecting "animation" category filters to subset |
| **4. Hash routing + back button** | Direct `/#06-shape-primitives` shows demo view, hides hub, shows back button; clicking back returns to hub, hides back button |
| **5. Back button on 10 demos** | Verifies back button is visible on: 01, 09, 14, 22, 25, 33, 34, 40, 43, 46 |
| **6. Code panel** | Panel starts closed (0px width); toggle opens it (>100px); panel contains SVG source |
| **7. All 46 demos load** | Each demo loaded standalone at `/demos/{id}/index.html`. Checks: SVG element exists, body >200 bytes, `<h1>` title present, zero JS errors |
| **8. Skin switching** | Switches through all 4 skins (default, minimal, neon, blueprint) on a demo; verifies `--accent` CSS variable changes |
| **9. Catalog JSON** | Fetches `/demos-catalog.json`; verifies 46 entries, all have required fields, all IDs unique |

### `tests/test-exports.mjs` — Export & Download Controls

**3 phases, ~25+ assertions.**

| Phase | What it verifies |
|-------|-----------------|
| **1. Scan all demos** | Discovers every demo with Export/Download buttons. Currently 8 demos: 08, 17, 28, 33, 34, 38, 40, 44 |
| **2. Download exports** | Tests actual file downloads for demos that produce `.svg` files |
| **3. Clipboard exports** | Tests Copy buttons don't throw JS errors |

#### Download export tests in detail:

| Demo | Control | Verified |
|------|---------|----------|
| **34 Generative Art** — Spiral Rose | Export SVG | Downloads `generative-spiral-rose-{ts}.svg`, >100B, valid `<svg>`, contains `<path>` or `<circle>` |
| **34 Generative Art** — Flow Field | Export SVG | Mode switch → export, file contains `<path>`, filename includes "flow-field" |
| **34 Generative Art** — Circle Packing | Export SVG | Mode switch → export, file contains `<circle>` |
| **44 Mesh Gradient** | Export SVG | Downloads `mesh-gradient.svg`, valid SVG |
| **40 Skin Editor** | Export Skin SVG + Download | Clicks "Export Skin SVG" first to generate (4.9KB), then "Download .svg" triggers download with `:root` CSS vars |
| **28 Drag & Drop Builder** | All 3 buttons | Verifies "Update Export", "Copy SVG", "Download" buttons exist; empty state shows placeholder; no JS errors |

#### Clipboard export tests:

| Demo | Button | Verified |
|------|--------|----------|
| **08 Pattern Creator** | Copy | Button exists, no JS errors on click |
| **17 Filter Pipeline** | Copy | Button exists, no JS errors on click |

---

## Test Results (Last Run — March 2026)

### test-demos.mjs
```
TOTAL: ~70 passed, 0 failed
```

All 46 demos loaded successfully without JS errors. Hub rendering, search, routing, back button, code panel, skins, and catalog all verified.

### test-exports.mjs
```
TOTAL: 25 passed, 0 failed
```

All download-based exports produce valid SVG files. All clipboard copy buttons function without errors.

---

## Known Limitations

1. **Clipboard in headless mode**: Playwright's headless Chromium may block `navigator.clipboard.writeText()`. The tests verify the button exists and doesn't throw errors, but can't always verify clipboard content. The demos have `document.execCommand('copy')` or selection-range fallbacks.

2. **HTML5 Drag-and-Drop**: The Drag & Drop Builder (demo 28) requires native drag events to add shapes to the canvas. Playwright's synthetic DnD doesn't fully replicate the browser's `DataTransfer` behavior, so the export test verifies button existence and code structure rather than a full end-to-end drag→export flow.

3. **SMIL animations**: SMIL animations auto-play in headless Chromium but can't be visually verified. The test only checks that the SVG elements and `<animate>` elements exist.

## Adding Tests

To add a test for a new demo:

1. Add a test case in `test-demos.mjs` Test 7 (it auto-discovers all demos)
2. If the demo has export controls, `test-exports.mjs` Phase 1 will auto-discover them
3. For demo-specific interaction tests, add a new section following the existing patterns
