import { defineConfig } from 'vite';
import { readdirSync, existsSync } from 'fs';
import { resolve } from 'path';

// Auto-discover demo pages
function getDemoInputs() {
  const demosDir = resolve(__dirname, 'demos');
  const inputs = {};

  for (const dir of readdirSync(demosDir)) {
    if (dir.startsWith('_')) continue;
    const indexPath = resolve(demosDir, dir, 'index.html');
    if (existsSync(indexPath)) {
      inputs[`demos/${dir}`] = indexPath;
    }
  }
  return inputs;
}

export default defineConfig({
  root: '.',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        ...getDemoInputs()
      }
    },
    outDir: 'dist'
  },
  server: {
    open: true
  }
});
