/**
 * Playwright Test: Export SVG Controls
 *
 * Verifies that all demos with Export/Download buttons produce valid SVG files.
 * Run: node tests/test-exports.mjs
 * Requires: npm install playwright, dev server running on port 5200
 */

import { chromium } from 'playwright';
import { readdirSync, readFileSync } from 'fs';

const BASE = process.env.BASE_URL || 'http://localhost:5200';
const RESULTS = [];

function log(msg, ok = true) {
  const icon = ok ? 'PASS' : 'FAIL';
  console.log(`  [${icon}] ${msg}`);
  RESULTS.push({ msg, ok });
}

async function testDownload(page, selector, timeout = 4000) {
  const btn = page.locator(selector).first();
  if (await btn.count() === 0) return { error: 'button not found' };

  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout }).catch(() => null),
    btn.click({ timeout: 5000 }).catch(() => null)
  ]);
  await page.waitForTimeout(300);

  if (download) {
    const filename = download.suggestedFilename();
    const dlPath = await download.path();
    const content = dlPath ? readFileSync(dlPath, 'utf-8') : '';
    return { filename, content, size: content.length };
  }
  return { noDownload: true };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ acceptDownloads: true });

  // ── Phase 1: Scan all demos for export controls ──────────────────────────
  console.log('=== Phase 1: Scanning all demos for export/download controls ===\n');

  const demoDirs = readdirSync('demos').filter(d => !d.startsWith('_') && !d.startsWith('.')).sort();
  const allExports = [];

  for (const id of demoDirs) {
    const page = await context.newPage();
    try {
      await page.goto(`${BASE}/demos/${id}/index.html`, { waitUntil: 'domcontentloaded', timeout: 8000 });
      await page.waitForTimeout(1000);

      const controls = await page.evaluate(() => {
        const found = [];
        document.querySelectorAll('button').forEach(btn => {
          const t = btn.textContent.trim().toLowerCase();
          if (t.includes('export') || t.includes('download')) {
            found.push({ text: btn.textContent.trim(), id: btn.id || '' });
          }
        });
        return found;
      });

      if (controls.length > 0) {
        allExports.push({ id, controls });
        console.log(`  ${id}: ${controls.map(c => c.text).join(', ')}`);
      }
    } catch {}
    await page.close();
  }

  console.log(`\nFound ${allExports.length} demos with export controls.\n`);

  // ── Phase 2: Test download-based exports ─────────────────────────────────
  console.log('=== Phase 2: Testing download-based exports ===\n');

  // Demo 34: Generative Art — Export SVG (default mode)
  console.log('--- 34-generative-art: Export SVG (Spiral Rose) ---');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/34-generative-art/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const r = await testDownload(page, 'button:has-text("Export SVG")');
    if (r.content) {
      log(`Download: "${r.filename}" (${r.size}B)`, r.size > 100);
      log('Valid SVG', r.content.includes('<svg'));
      log('Contains generated elements', r.content.includes('<path') || r.content.includes('<circle') || r.content.includes('<line'));
    } else {
      log('Export SVG — no download triggered', false);
    }
    await page.close();
  }

  // Demo 34: Generative Art — Export SVG after switching mode
  console.log('\n--- 34-generative-art: Export SVG (Flow Field) ---');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/34-generative-art/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.locator('button:has-text("Flow Field")').click();
    await page.waitForTimeout(1500);

    const r = await testDownload(page, 'button:has-text("Export SVG")');
    if (r.content) {
      log(`Download: "${r.filename}" (${r.size}B)`, r.size > 100);
      log('Contains flow field paths', r.content.includes('<path'));
      log('Filename includes mode name', r.filename.includes('flow-field'));
    } else {
      log('Flow Field export — no download triggered', false);
    }
    await page.close();
  }

  // Demo 34: Generative Art — Export SVG (Circle Packing)
  console.log('\n--- 34-generative-art: Export SVG (Circle Packing) ---');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/34-generative-art/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.locator('button:has-text("Circle Packing")').click();
    await page.waitForTimeout(1500);

    const r = await testDownload(page, 'button:has-text("Export SVG")');
    if (r.content) {
      log(`Download: "${r.filename}" (${r.size}B)`, r.size > 100);
      log('Contains circles', r.content.includes('<circle'));
    } else {
      log('Circle Packing export — no download triggered', false);
    }
    await page.close();
  }

  // Demo 44: Mesh Gradient — Export SVG
  console.log('\n--- 44-mesh-gradient: Export SVG ---');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/44-mesh-gradient/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const r = await testDownload(page, 'button:has-text("Export SVG")');
    if (r.content) {
      log(`Download: "${r.filename}" (${r.size}B)`, r.size > 50);
      log('Valid SVG', r.content.includes('<svg'));
    } else {
      log('Mesh Gradient export — no download triggered', false);
    }
    await page.close();
  }

  // Demo 40: Skin Editor — Export then Download
  console.log('\n--- 40-skin-editor: Export Skin SVG + Download ---');
  {
    const page = await context.newPage();
    await page.goto(`${BASE}/demos/40-skin-editor/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    // Must click Export first to generate the SVG
    await page.locator('button:has-text("Export Skin SVG")').click();
    await page.waitForTimeout(500);

    const outputLen = await page.evaluate(() => {
      const el = document.getElementById('exportOutput');
      return el ? el.textContent.length : 0;
    });
    log(`Export output generated (${outputLen}B)`, outputLen > 200);

    // Now test Download button
    const r = await testDownload(page, '#downloadExportBtn');
    if (r.content) {
      log(`Download: "${r.filename}" (${r.size}B)`, r.size > 200);
      log('Contains :root CSS vars', r.content.includes(':root'));
      log('Valid SVG', r.content.includes('<svg'));
    } else if (r.noDownload) {
      log('Download button — no download triggered', false);
    }
    await page.close();
  }

  // Demo 28: Drag & Drop Builder — verify export code structure
  console.log('\n--- 28-drag-drop-builder: Export code structure ---');
  {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${BASE}/demos/28-drag-drop-builder/index.html`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify buttons exist
    const btns = await page.evaluate(() => {
      return {
        updateExport: !!document.getElementById('btn-export'),
        copySvg: !!document.getElementById('btn-copy-export'),
        download: !!document.getElementById('btn-download-export'),
      };
    });
    log('Update Export button exists', btns.updateExport);
    log('Copy SVG button exists', btns.copySvg);
    log('Download button exists', btns.download);

    // Click Update Export (no shapes = placeholder)
    await page.locator('#btn-export').click();
    const code = await page.evaluate(() => document.getElementById('export-code')?.textContent || '');
    log('Empty state shows placeholder', code.includes('<!--'));

    // No JS errors
    log('No JS errors', errors.length === 0);
    if (errors.length > 0) console.log('    Errors:', errors);

    await page.close();
  }

  // ── Phase 3: Test clipboard-based exports ────────────────────────────────
  console.log('\n=== Phase 3: Testing clipboard-based copy controls ===\n');

  const clipboardDemos = [
    { id: '08-pattern-creator', btn: 'Copy' },
    { id: '17-filter-pipeline', btn: 'Copy' },
  ];

  for (const { id, btn: btnText } of clipboardDemos) {
    console.log(`--- ${id}: "${btnText}" ---`);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));

    await page.goto(`${BASE}/demos/${id}/index.html`, { waitUntil: 'networkidle', timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);

    const btn = page.locator(`button:has-text("${btnText}")`).first();
    const exists = await btn.count() > 0;
    log(`"${btnText}" button exists in ${id}`, exists);

    if (exists) {
      await btn.click().catch(() => {});
      await page.waitForTimeout(300);
      log(`No JS errors after click`, errors.length === 0);
      if (errors.length > 0) console.log('    Errors:', errors);
    }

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
