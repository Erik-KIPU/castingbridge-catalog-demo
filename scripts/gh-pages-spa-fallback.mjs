import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const index = join('dist', 'index.html');
const fallback = join('dist', '404.html');

if (!existsSync(index)) {
  console.error('gh-pages-spa-fallback: dist/index.html missing — run vite build first');
  process.exit(1);
}

copyFileSync(index, fallback);
console.log('Copied dist/index.html → dist/404.html (GitHub Pages SPA fallback)');