import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const manifestPath = join('public', 'ecosystem-manifest.json');
if (!existsSync(manifestPath)) {
  console.error('Missing public/ecosystem-manifest.json — run npm run mirror-ecosystem');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const missing = [];

for (const section of manifest.sections) {
  for (const page of section.pages) {
    if (!page.mirrorFile) continue;
    const file = join('public', page.mirrorFile);
    if (!existsSync(file)) missing.push({ route: page.route, file: page.mirrorFile });
  }
}

const total = manifest.sections.reduce((n, s) => n + s.pages.length, 0);
const mirrored = manifest.sections.reduce(
  (n, s) => n + s.pages.filter((p) => p.mirrorFile).length,
  0
);

console.log(`Manifest: ${total} routes, ${mirrored} mirrored HTML entries`);
if (missing.length) {
  console.log(`Missing files (${missing.length}):`);
  for (const m of missing) console.log(`  ${m.route} → ${m.file}`);
  process.exit(1);
}
console.log('All mirrored HTML files are present on disk.');