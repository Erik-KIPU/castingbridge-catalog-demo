import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LAB_ORIGIN = 'https://castingbridgelab.com';
const PLATFORM_ORIGIN = 'https://castingbridge.com';

const LAB_PAGES = ['/privacy/', '/consent/', '/cookies/', '/terms/'];

async function* walkHtml(dir) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walkHtml(full);
    else if (ent.name.endsWith('.html')) yield full;
  }
}

function rewriteLab(html) {
  let out = html;
  out = out.split(`${LAB_ORIGIN}${LAB_ORIGIN}`).join(LAB_ORIGIN);
  // Fonts and Next chunks stay on local /mirror/lab/_next/ (already patched).
  // Speaker photos are rewritten to the live origin so they load inside the iframe.
  out = out.split(`${LAB_ORIGIN}/uploads/`).join('__LAB_UPLOADS__/');
  out = out.split('/uploads/').join(`${LAB_ORIGIN}/uploads/`);
  out = out.split('__LAB_UPLOADS__/').join(`${LAB_ORIGIN}/uploads/`);
  out = out.split(`${LAB_ORIGIN}/speakers/`).join('__LAB_SPEAKERS__/');
  out = out.split('/speakers/').join(`${LAB_ORIGIN}/speakers/`);
  out = out.split('__LAB_SPEAKERS__/').join(`${LAB_ORIGIN}/speakers/`);
  out = out.split(`${LAB_ORIGIN}${LAB_ORIGIN}`).join(LAB_ORIGIN);
  for (const page of LAB_PAGES) {
    out = out.split(`href="${page}`).join(`href="/lab${page}`);
    out = out.split(`href="${page.slice(0, -1)}"`).join(`href="/lab${page.slice(0, -1)}"`);
  }
  return out;
}

function rewritePlatform(html) {
  let out = html;
  // Tilda pages still reference root-relative site files (css, images, fonts).
  const prefixes = ['/tilda-', '/css/', '/js/', '/images/', '/files/', '/ws/'];
  for (const prefix of prefixes) {
    const target = `${PLATFORM_ORIGIN}${prefix}`;
    out = out.split(`href="${prefix}`).join(`href="${target}`);
    out = out.split(`src="${prefix}`).join(`src="${target}`);
    out = out.split(`url(${prefix}`).join(`url(${target}`);
  }
  return out;
}

async function patchDir(dir, rewrite) {
  let files = 0;
  let changed = 0;
  for await (const file of walkHtml(dir)) {
    files += 1;
    const before = await readFile(file, 'utf8');
    const after = rewrite(before);
    if (after !== before) {
      await writeFile(file, after, 'utf8');
      changed += 1;
    }
  }
  return { files, changed };
}

const lab = await patchDir(path.join(ROOT, 'public', 'mirror', 'lab'), rewriteLab);
const platform = await patchDir(path.join(ROOT, 'public', 'mirror', 'platform'), rewritePlatform);
console.log('LAB html', lab.files, 'patched', lab.changed);
console.log('Platform html', platform.files, 'patched', platform.changed);