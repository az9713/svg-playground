/**
 * Scaffold a new demo from the template.
 * Usage: node scripts/new-demo.js 07-gradient-studio "Gradient Studio" paint-style
 */

import { mkdirSync, readFileSync, writeFileSync, cpSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templateDir = resolve(__dirname, '..', 'demos', '_template');

const [,, id, title, category] = process.argv;

if (!id) {
  console.error('Usage: node scripts/new-demo.js <id> [title] [category]');
  console.error('Example: node scripts/new-demo.js 07-gradient-studio "Gradient Studio" paint-style');
  process.exit(1);
}

const demoDir = resolve(__dirname, '..', 'demos', id);

// Copy template
cpSync(templateDir, demoDir, { recursive: true });

// Update manifest
const manifestPath = resolve(demoDir, 'manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
manifest.id = id;
manifest.title = title || id.replace(/^\d+-/, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
manifest.category = category || 'uncategorized';
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// Update index.html title
const indexPath = resolve(demoDir, 'index.html');
let html = readFileSync(indexPath, 'utf-8');
html = html.replace(/Demo Title/g, manifest.title);
writeFileSync(indexPath, html);

console.log(`Created demo: demos/${id}/`);
console.log(`  Title: ${manifest.title}`);
console.log(`  Category: ${manifest.category}`);
console.log(`\nNext: edit demos/${id}/index.html and demos/${id}/demo.js`);
