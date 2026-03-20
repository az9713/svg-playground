/**
 * Playwright Test: Demo Loading & Basic Functionality
 *
 * Verifies that all 46 demos load without JS errors, render SVG content,
 * and integrate with the shell (back button, routing, code panel).
 * Run: node tests/test-demos.mjs
 * Requires: npm install playwright, dev server running on port 5200
 */

import { chromium } from 'playwright';
import { readdirSync } from 'fs';

const BASE = process.env.BASE_URL || 'http://localhost:5200';
const RESULTS = [];

function log(msg, ok = true) {
  const icon = ok ? 'PASS' : 'FAIL';
  console.log(`  [${icon}] ${msg}`);
  RESULTS.push({ msg, ok });
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();

  // ── Test 1: Hub page loads ───────────────────────────────────────────────
  console.log('=== Test 1: Hub page ===\n');
  {
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });

    const title = await page.title();
    log('Hub page title correct', title.includes('SVG Playground'));

    const cardCount = await page.evaluate(() =>
      document.querySelectorAll('.demo-card').length
    );
    log(`Hub shows ${cardCount} demo cards`, cardCount === 46);

    const searchExists = await page.evaluate(() => !!document.getElementById('demo-search'));
    log('Search input present', searchExists);

    const categoryExists = await page.evaluate(() => !!document.getElementById('category-filter'));
    log('Category filter present', categoryExists);

    const skinSelect = await page.evaluate(() => {
      const sel = document.getElementById('skin-select');
      return sel ? sel.options.length : 0;
    });
    log(`Skin selector has ${skinSelect} options`, skinSelect === 4);

    await page.close();
  }

  // ── Test 2: Search filter ────────────────────────────────────────────────
  console.log('\n=== Test 2: Search filter ===\n');
  {
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });

    await page.fill('#demo-search', 'animation');
    await page.waitForTimeout(300);

    const visibleCards = await page.evaluate(() => {
      const cards = document.querySelectorAll('.demo-card');
      return Array.from(cards).filter(c => !c.classList.contains('hidden')).length;
    });
    log(`Searching "animation" shows ${visibleCards} cards`, visibleCards > 0 && visibleCards < 46);

    // Clear and check all return
    await page.fill('#demo-search', '');
    await page.waitForTimeout(300);
    const allCards = await page.evaluate(() => {
      const cards = document.querySelectorAll('.demo-card');
      return Array.from(cards).filter(c => !c.classList.contains('hidden')).length;
    });
    log(`Clearing search restores ${allCards} cards`, allCards === 46);

    await page.close();
  }

  // ── Test 3: Category filter ──────────────────────────────────────────────
  console.log('\n=== Test 3: Category filter ===\n');
  {
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });

    await page.selectOption('#category-filter', 'animation');
    await page.waitForTimeout(300);

    const animCards = await page.evaluate(() => {
      const cards = document.querySelectorAll('.demo-card');
      return Array.from(cards).filter(c => !c.classList.contains('hidden')).length;
    });
    log(`Animation category shows ${animCards} cards`, animCards > 0 && animCards < 46);

    await page.close();
  }

  // ── Test 4: Demo loading via hash routing ────────────────────────────────
  console.log('\n=== Test 4: Hash routing + back button ===\n');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/#06-shape-primitives`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const demoVisible = await page.evaluate(() =>
      !document.getElementById('demo-view').classList.contains('hidden')
    );
    log('Demo view visible after hash nav', demoVisible);

    const hubHidden = await page.evaluate(() =>
      document.getElementById('hub-view').classList.contains('hidden')
    );
    log('Hub view hidden', hubHidden);

    const backBtnVisible = await page.evaluate(() => {
      const btn = document.getElementById('back-btn');
      return btn && getComputedStyle(btn).display !== 'none';
    });
    log('Back button visible in demo view', backBtnVisible);

    // Click back
    await page.click('#back-btn');
    await page.waitForTimeout(500);

    const hubVisible = await page.evaluate(() =>
      !document.getElementById('hub-view').classList.contains('hidden')
    );
    log('Hub visible after back click', hubVisible);

    const backHidden = await page.evaluate(() => {
      const btn = document.getElementById('back-btn');
      return getComputedStyle(btn).display === 'none';
    });
    log('Back button hidden on hub', backHidden);

    await page.close();
  }

  // ── Test 5: Back button present on multiple demos ────────────────────────
  console.log('\n=== Test 5: Back button on 10 random demos ===\n');
  {
    const testDemos = [
      '01-infinite-scaling', '09-stroke-explorer', '14-viewbox-explorer',
      '22-smil-animation', '25-shape-shifter', '33-data-chart',
      '34-generative-art', '40-skin-editor', '43-filter-photorealism',
      '46-svg-vs-photo'
    ];
    for (const id of testDemos) {
      const page = await context.newPage();
      await page.goto(`${BASE}/#${id}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(800);

      const visible = await page.evaluate(() => {
        const btn = document.getElementById('back-btn');
        return btn && getComputedStyle(btn).display !== 'none';
      });
      log(`${id}: back button visible`, visible);

      await page.close();
    }
  }

  // ── Test 6: Code panel toggle ────────────────────────────────────────────
  console.log('\n=== Test 6: Code panel ===\n');
  {
    const page = await context.newPage();
    // Navigate to hub first, then to demo — ensures clean state
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.goto(`${BASE}/#06-shape-primitives`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    // Code panel starts closed (no 'open' class)
    const panelClosed = await page.evaluate(() => {
      const panel = document.getElementById('code-panel');
      return panel ? !panel.classList.contains('open') : false;
    });
    log('Code panel starts closed', panelClosed);

    // Click toggle
    await page.click('#code-toggle');
    await page.waitForTimeout(400);

    const openWidth = await page.evaluate(() => {
      const panel = document.getElementById('code-panel');
      return panel ? panel.offsetWidth : -1;
    });
    log(`Code panel opens (${openWidth}px wide)`, openWidth > 100);

    // Check it has content
    const hasContent = await page.evaluate(() => {
      const editor = document.getElementById('code-panel-editor');
      return editor ? editor.textContent.length > 10 || editor.children.length > 0 : false;
    });
    log('Code panel has content', hasContent);

    await page.close();
  }

  // ── Test 7: All 46 demos load without JS errors ──────────────────────────
  console.log('\n=== Test 7: Load all 46 demos (standalone) ===\n');
  {
    const demoDirs = readdirSync('demos').filter(d => !d.startsWith('_') && !d.startsWith('.')).sort();
    let loadPass = 0;
    let loadFail = 0;

    for (const id of demoDirs) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));

      try {
        await page.goto(`${BASE}/demos/${id}/index.html`, { waitUntil: 'domcontentloaded', timeout: 8000 });
        await page.waitForTimeout(1000);

        const hasSvg = await page.evaluate(() => !!document.querySelector('svg'));
        const bodyLen = await page.evaluate(() => document.body.innerHTML.length);
        const hasTitle = await page.evaluate(() => document.querySelector('h1')?.textContent?.length > 0);

        const ok = hasSvg && bodyLen > 200 && hasTitle && errors.length === 0;
        if (!ok) {
          log(`${id}: SVG=${hasSvg}, body=${bodyLen}B, title=${hasTitle}, errors=${errors.length}`, false);
          if (errors.length > 0) console.log(`    Error: ${errors[0].slice(0, 100)}`);
          loadFail++;
        } else {
          loadPass++;
        }
      } catch (e) {
        log(`${id}: failed to load — ${e.message.slice(0, 60)}`, false);
        loadFail++;
      }

      await page.close();
    }

    log(`${loadPass}/${demoDirs.length} demos loaded successfully`, loadFail === 0);
    if (loadFail > 0) {
      console.log(`    ${loadFail} demos had issues (see above)`);
    }
  }

  // ── Test 8: Skin switching ───────────────────────────────────────────────
  console.log('\n=== Test 8: Skin switching ===\n');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/#01-infinite-scaling`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const skins = ['default', 'minimal', 'neon', 'blueprint'];
    for (const skin of skins) {
      await page.selectOption('#skin-select', skin);
      await page.waitForTimeout(500);

      const accentColor = await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()
      );
      log(`Skin "${skin}" applied (accent: ${accentColor})`, accentColor.length > 0);
    }

    await page.close();
  }

  // ── Test 9: Catalog JSON ─────────────────────────────────────────────────
  console.log('\n=== Test 9: Catalog JSON ===\n');
  {
    const page = await context.newPage();
    const response = await page.goto(`${BASE}/demos-catalog.json`);
    const catalog = await response.json();

    log(`Catalog has ${catalog.length} entries`, catalog.length === 46);

    const hasRequiredFields = catalog.every(d => d.id && d.title && d.category && d.description);
    log('All entries have id, title, category, description', hasRequiredFields);

    const uniqueIds = new Set(catalog.map(d => d.id));
    log('All IDs are unique', uniqueIds.size === catalog.length);

    await page.close();
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log('\n' + '='.repeat(60));
  const passed = RESULTS.filter(r => r.ok).length;
  const failed = RESULTS.filter(r => !r.ok).length;
  console.log(`TOTAL: ${passed} passed, ${failed} failed out of ${RESULTS.length}`);
  if (failed > 0) {
    console.log('\nFailed:');
    RESULTS.filter(r => !r.ok).forEach(r => console.log(`  FAIL: ${r.msg}`));
  }
  console.log('='.repeat(60));

  await browser.close();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(e => { console.error('Fatal:', e); process.exit(1); });
