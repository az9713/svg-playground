# Chrome Browser Testing (Claude-in-Chrome)

Manual and semi-automated visual testing performed using the **Claude-in-Chrome** browser extension, which provides MCP tools for browser automation (screenshots, navigation, clicking, JS execution).

These tests complement the headless Playwright suite by verifying **visual rendering, interactivity, and UX** in a real Chrome browser with GPU rendering and full CSS/SVG support.

---

## Test Environment

- **Browser**: Chrome (real, non-headless) via Claude-in-Chrome MCP extension
- **Dev server**: Vite on `http://localhost:5199`
- **Method**: Screenshots + JS evaluation + click automation
- **Date**: March 2026

---

## Tests Performed

### 1. Hub Page — Visual Rendering

**Action**: Navigate to `http://localhost:5199`
**Screenshot**: Verified

| Check | Result |
|-------|--------|
| Gradient title "SVG Playground" renders with multi-color gradient | PASS |
| Subtitle text visible | PASS |
| Search bar with placeholder "Search demos..." | PASS |
| Category dropdown shows "All Categories" | PASS |
| Nav bar: SVG logo, "SVG Playground" brand, Midnight skin selector, Inspect button, `</>` code toggle | PASS |
| Demo cards render in 3-column grid | PASS |
| Card 1 "Infinite Scaling" has SVG vs PNG thumbnail | PASS |
| Cards have title, description, difficulty dots, category label | PASS |
| Scrolling reveals all 46 cards | PASS |

### 2. Search Filter — Interactive

**Action**: Click search box, type "animation"
**Screenshot**: Verified

| Check | Result |
|-------|--------|
| Cards filter live as user types | PASS |
| "Stroke Explorer", "Text Animation", "SMIL Animator" visible | PASS |
| Non-matching cards hidden | PASS |
| Clearing search restores all cards | PASS |

### 3. Demo 01 — Infinite Scaling

**Action**: Click "Infinite Scaling" card → demo loads in shell iframe

| Check | Result |
|-------|--------|
| Demo loads in iframe with shell nav visible | PASS |
| "Gallery" back button appears in nav | PASS |
| Title "Infinite Scaling" displayed | PASS |
| SVG star graphic on left, raster on right | PASS |
| Zoom slider at 1.0x, both labeled "Sharp" | PASS |
| **Zoom to 10x** (via JS): SVG stays crisp, raster heavily pixelated | PASS |
| Badge updates: "Sharp ✓" vs "Pixelated ✗" | PASS |
| Readout: "Zoom: 10.0x — SVG: Sharp ✓ | Raster: Pixelated ✗" | PASS |

### 4. Demo 22 — SMIL Animator

**Action**: Navigate to `/#22-smil-animation`

| Check | Result |
|-------|--------|
| 6 exhibit cards in grid layout | PASS |
| "Attribute Animation" — pulsing color-cycling circle visible | PASS |
| "Transform Animation" — rotating rect visible | PASS |
| "Motion Path" — circle following path | PASS |
| "Chained Animation" — staggered bar animation | PASS |
| "Value Keyframes" — bouncing ball | PASS |
| **Solar System showpiece**: Sun with glow, 6 planets with orbits, Saturn rings, moons, asteroid belt, twinkling stars, planet labels | PASS |
| Key insight callout: "ZERO JavaScript" | PASS |
| "View Code" buttons present on each exhibit | PASS |
| Pause All button present | PASS |

### 5. Demo 34 — Generative Art Engine

**Action**: Navigate to `/#34-generative-art`

| Check | Result |
|-------|--------|
| Spiral Rose algorithm renders beautiful parametric curves | PASS |
| Sunset palette applied (orange/magenta/purple tones) | PASS |
| 5 mode tabs visible: Spiral Rose, Tessellation, Flow Field, Circle Packing, Phyllotaxis | PASS |
| Randomize and Export SVG buttons visible | PASS |
| Palette swatches visible | PASS |
| **Switch to Circle Packing**: renders non-overlapping circles with inner rings, varying sizes | PASS |

### 6. Skin Switching

**Action**: Change skin selector from Midnight to Neon

| Check | Result |
|-------|--------|
| Nav shows "Neon" selected | PASS |
| Title shifts to magenta/pink | PASS |
| Brand text "SVG Playground" turns pink | PASS |
| Active "Circle Packing" button turns magenta | PASS |
| Background darkens | PASS |
| Switching back to "default" restores Midnight theme | PASS |

### 7. Demo 06 — Shape Primitives Lab

**Action**: Navigate to `/#06-shape-primitives`

| Check | Result |
|-------|--------|
| Large coral rectangle displayed on checkerboard | PASS |
| 5 shape tabs: rect, circle, ellipse, line, polygon | PASS |
| Sliders visible: x: 100, y: 70, width: 400 | PASS |

### 8. Code Panel Toggle

**Action**: Click `</>` button in nav while on Shape Primitives

| Check | Result |
|-------|--------|
| Code panel slides open from right | PASS |
| Syntax-highlighted SVG source visible | PASS |
| Shows `<svg>` tag with viewBox | PASS |
| Shows `<rect x="100" y="70" width="400" height="200">` matching sliders | PASS |
| Line numbers visible | PASS |
| "SVG Source" header with "Edit live" label | PASS |

### 9. Demo 14 — ViewBox Explorer

**Action**: Navigate to `/#14-viewbox-explorer`

| Check | Result |
|-------|--------|
| House/tree/sun scene with coordinate grid | PASS |
| Dashed viewBox boundary with corner labels (0,0 and 500,350) | PASS |
| Minimap at bottom-left showing full world | PASS |
| Controls: 4 viewBox sliders, preserveAspectRatio dropdown, meet/slice, viewport size | PASS |
| 8 preset buttons visible | PASS |
| **Click "Zoom In" preset**: viewBox changes to 130,80,220,180; scene zooms into house; sliders update; minimap rectangle shrinks | PASS |

### 10. Demo 10 — CSS Restyler

**Action**: Navigate to `/#10-css-restyler`

| Check | Result |
|-------|--------|
| City skyline illustration in Day theme | PASS |
| 6 theme buttons: Day, Night, Sunset, Neon, Winter, Blueprint | PASS |
| CSS code panel shows active theme variables | PASS |
| **Click Neon theme**: sky darkens, moon turns magenta, windows glow cyan with drop-shadow, neon pink accents on road | PASS |
| CSS panel updates to show `.theme-neon` variables and `filter: drop-shadow()` rule | PASS |
| Same SVG markup, completely different visual | PASS |

### 11. Demo 26 — DOM Surgery (Bug Found & Fixed)

**Action**: Navigate to `/#26-dom-surgery`, click "Add Hat"

| Check | Result | Notes |
|-------|--------|-------|
| Smiley face scene with operation buttons | PASS | |
| Click "Add Hat" | **FAIL → FIXED** | `showCode()` crashed: `lines.join is not a function`. Callers passed pre-joined strings but function expected arrays. Fixed to accept both. |
| Hat visibility | **FAIL → FIXED** | Hat fill `#1a1a2e` was invisible against dark background. Changed to visible `#2c3e50` with strokes. |
| After fix: Hat with red band visible on face | PASS | |
| Console shows "appendChild(hat)" | PASS | |
| Code display shows syntax-highlighted JS | PASS | |
| "Undo: Add Hat" button active | PASS | |

### 12. Back Button — Cross-Demo Verification

**Action**: JS test checking back button visibility across 5 random demos

| Demo | Back Button Visible |
|------|-------------------|
| 17-filter-pipeline | PASS |
| 33-data-chart | PASS |
| 41-gradient-painting | PASS |
| 09-stroke-explorer | PASS |
| 46-svg-vs-photo | PASS |

### 13. Back Button Navigation

**Action**: On Shape Shifter demo, click "Gallery" back button

| Check | Result |
|-------|--------|
| Back button visible on Shape Shifter | PASS |
| Click navigates to hub page | PASS |
| Hub shows all demo cards | PASS |
| Back button hidden on hub | PASS |

### 14. Batch Demo Load Test

**Action**: JS automated sequential loading of 12 demos, checking for SVG content and errors

| Demo | Loaded | SVG Present | JS Errors |
|------|--------|------------|-----------|
| 05-path-commands | PASS | PASS | None |
| 07-gradient-studio | PASS | PASS | None |
| 11-text-on-path | PASS | PASS | None |
| 17-filter-pipeline | PASS | PASS | None |
| 23-css-motion | PASS | PASS | None |
| 27-event-playground | PASS | PASS | None |
| 33-data-chart | PASS | PASS | None (false positive from hidden `.json-error` element) |
| 41-gradient-painting | PASS | PASS | None |
| 42-path-stacking | PASS | PASS | None |
| 43-filter-photorealism | PASS | PASS | None |
| 46-svg-vs-photo | PASS | PASS | None |
| 40-skin-editor | PASS | PASS | None |

### 15. Catalog Verification

**Action**: Fetch `/demos-catalog.json`

| Check | Result |
|-------|--------|
| Catalog returns 46 entries | PASS |
| First 5 IDs: 01-infinite-scaling, 02-file-size, 03-view-source, 04-resolution-independence, 05-path-commands | PASS |

---

## Bugs Discovered & Fixed During Testing

### Bug 1: DOM Surgery — `showCode()` TypeError
- **Symptom**: Clicking any operation button (Add Hat, Change Eyes, etc.) had no visible effect
- **Root cause**: `showCode(lines)` called `lines.join('\n')` but callers passed strings (already joined) instead of arrays
- **Fix**: Changed `showCode` to accept both: `Array.isArray(lines) ? lines.join('\n') : lines`
- **File**: `demos/26-dom-surgery/demo.js:63`

### Bug 2: DOM Surgery — Invisible hat
- **Symptom**: Hat was appended to SVG DOM but invisible
- **Root cause**: Hat fill color `#1a1a2e` was nearly identical to the dark checkerboard background
- **Fix**: Changed hat fill to `#2c3e50` with `#1a252f` strokes for visibility
- **File**: `demos/26-dom-surgery/demo.js:118-133`

### Bug 3: Back button race condition
- **Symptom**: Back button occasionally missing when navigating directly to `/#demo-id` URLs
- **Root cause**: `MutationObserver` in `index.html` could miss the class change if `handleRoute()` fired before observer was attached
- **Fix**: Replaced observer with explicit `style.display` toggle in `loadDemo()` and `showHub()` in `shell.js`
- **Files**: `shell/shell.js`, `index.html`

---

## Testing Methodology

### Why Chrome-in-Chrome?

Chrome-in-Chrome tests in a **real browser** with:
- Full GPU-accelerated SVG rendering (important for filter demos, animations)
- Real CSS transitions and hover states
- Actual screen pixels for visual verification
- Same Chrome build the user sees

### Complementary to Playwright

| Aspect | Playwright (headless) | Chrome-in-Chrome |
|--------|--------------------|-----------------|
| Speed | Fast (parallel, no GPU) | Slower (serial, real rendering) |
| Visual verification | No (DOM-only checks) | Yes (screenshots) |
| CSS transitions | Not rendered | Fully rendered |
| SVG filters | May not render | Full GPU support |
| SMIL animations | Running but not visible | Visible in screenshots |
| Clipboard | Often blocked | Works with extension |
| Automation | Fully scripted | Semi-automated (screenshot review) |
| Reliability | High (deterministic) | Medium (extension disconnects possible) |

Both approaches together provide comprehensive coverage: Playwright handles the bulk structural testing across all 46 demos, while Chrome-in-Chrome provides visual verification and catches rendering issues that DOM inspection alone would miss.
