import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const LAB_MIRROR = path.join(ROOT, 'public', 'mirror', 'lab');
const LAB_ORIGIN = 'https://castingbridgelab.com';
const ASSET_PREFIX = '/mirror/lab/_next/';

async function* walkHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walkHtmlFiles(full);
    else if (ent.name.endsWith('.html')) yield full;
  }
}

function rewriteLabAssetPaths(html) {
  let out = html;
  const rules = [
    ['url(/_next/static/', `url(${ASSET_PREFIX}static/`],
    ['href="/_next/', `href="${ASSET_PREFIX}`],
    ["href='/_next/", `href='${ASSET_PREFIX}`],
    ['src="/_next/', `src="${ASSET_PREFIX}`],
    ["src='/_next/", `src='${ASSET_PREFIX}`],
  ];
  for (const [from, to] of rules) {
    out = out.split(from).join(to);
  }
  return out;
}

function collectWoffPaths(html) {
  const paths = new Set();
  for (const m of html.matchAll(/\/_next\/static\/media\/[^)"'\s]+\.woff2/g)) {
    paths.add(m[0]);
  }
  for (const m of html.matchAll(/\/mirror\/lab\/_next\/static\/media\/[^)"'\s]+\.woff2/g)) {
    paths.add(m[0].replace('/mirror/lab', ''));
  }
  return [...paths];
}

async function downloadBinary(urlPath) {
  const url = `${LAB_ORIGIN}${urlPath}`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'CastingBridgeEcosystemMirror/1.0 (+local fonts)' },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function ensureFont(urlPath) {
  const rel = urlPath.replace(/^\/_next\//, '_next/');
  const dest = path.join(LAB_MIRROR, rel);
  try {
    await readFile(dest);
    return dest;
  } catch {
    await mkdir(path.dirname(dest), { recursive: true });
    const buf = await downloadBinary(urlPath);
    await writeFile(dest, buf);
    console.log('font', rel);
    return dest;
  }
}

async function main() {
  const allWoff = new Set();
  const htmlFiles = [];
  for await (const file of walkHtmlFiles(LAB_MIRROR)) {
    htmlFiles.push(file);
    const html = await readFile(file, 'utf8');
    for (const p of collectWoffPaths(html)) allWoff.add(p);
  }

  console.log(`LAB: ${htmlFiles.length} HTML, ${allWoff.size} font files`);
  for (const woffPath of allWoff) {
    try {
      await ensureFont(woffPath);
    } catch (e) {
      console.warn('FAIL', woffPath, e.message);
    }
  }

  for (const file of htmlFiles) {
    const before = await readFile(file, 'utf8');
    const after = rewriteLabAssetPaths(before);
    if (after !== before) await writeFile(file, after, 'utf8');
  }

  console.log('Patched LAB HTML asset paths → /mirror/lab/_next/…');
}

await main();