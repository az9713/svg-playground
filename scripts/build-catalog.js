/**
 * Scans demos/ directories, reads manifest.json files,
 * and outputs demos-catalog.json for the hub page.
 */

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const demosDir = resolve(__dirname, '..', 'demos');
const outputPath = resolve(__dirname, '..', 'demos-catalog.json');

const catalog = [];

for (const dir of readdirSync(demosDir).sort()) {
  if (dir.startsWith('_') || dir.startsWith('.')) continue;
  const manifestPath = resolve(demosDir, dir, 'manifest.json');

  if (existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
      catalog.push({
        id: manifest.id || dir,
        title: manifest.title || dir,
        category: manifest.category || 'uncategorized',
        difficulty: manifest.difficulty || 1,
        tech: manifest.tech || ['vanilla'],
        description: manifest.description || '',
        svgElements: manifest.svgElements || [],
        svgAttributes: manifest.svgAttributes || []
      });
    } catch (e) {
      console.warn(`Skipping ${dir}: invalid manifest.json —`, e.message);
    }
  }
}

writeFileSync(outputPath, JSON.stringify(catalog, null, 2));
console.log(`Built catalog with ${catalog.length} demos → demos-catalog.json`);
