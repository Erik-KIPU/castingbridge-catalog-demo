import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const MIRROR_ROOT = path.join(ROOT, 'public', 'mirror');

const LAB_ORIGIN = 'https://castingbridgelab.com';
const PLATFORM_ORIGIN = 'https://castingbridge.com';

const LAB_PATHS = ['/', '/privacy/', '/consent/', '/cookies/', '/terms/'];

function urlToMirrorPath(section, urlString) {
  const url = new URL(urlString);
  let pathname = url.pathname;
  if (pathname !== '/' && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  if (pathname === '/' || pathname === '') {
    return path.join(MIRROR_ROOT, section, 'index.html');
  }
  if (pathname.endsWith('.html')) {
    return path.join(MIRROR_ROOT, section, pathname.slice(1));
  }
  return path.join(MIRROR_ROOT, section, pathname.slice(1), 'index.html');
}

function toRoutePath(section, urlString) {
  const url = new URL(urlString);
  let pathname = url.pathname;
  if (pathname !== '/' && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  if (section === 'lab') {
    if (pathname === '/' || pathname === '') return '/lab';
    return `/lab${pathname}`;
  }
  if (pathname === '/' || pathname === '') return '/platform';
  return `/platform${pathname}`;
}

const LAB_ASSET_PREFIX = '/mirror/lab/_next/';

function rewriteLabNextAssets(html) {
  let out = html;
  const rules = [
    ['url(/_next/static/', `url(${LAB_ASSET_PREFIX}static/`],
    ['href="/_next/', `href="${LAB_ASSET_PREFIX}`],
    ["href='/_next/", `href='${LAB_ASSET_PREFIX}`],
    ['src="/_next/', `src="${LAB_ASSET_PREFIX}`],
    ["src='/_next/", `src='${LAB_ASSET_PREFIX}`],
  ];
  for (const [from, to] of rules) {
    out = out.split(from).join(to);
  }
  return out;
}

function rewriteHtml(html, origin, routePrefix, section) {
  const host = origin.replace(/^https?:\/\//, '');
  let out = html;
  const replacements = [
    [origin, routePrefix],
    [`https://${host}`, routePrefix],
    [`http://${host}`, routePrefix],
    [`//${host}`, routePrefix],
  ];
  for (const [from, to] of replacements) {
    out = out.split(from).join(to);
  }
  if (section === 'lab') out = rewriteLabNextAssets(out);
  return out;
}

async function fetchText(url, attempts = 4) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'CastingBridgeEcosystemMirror/1.0 (+local demo bundler)',
          Accept: 'text/html,application/xhtml+xml',
        },
        redirect: 'follow',
      });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return res.text();
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastError;
}

async function saveMirror(section, urlString, origin, routePrefix, label) {
  const html = await fetchText(urlString);
  const filePath = urlToMirrorPath(section, urlString);
  await mkdir(path.dirname(filePath), { recursive: true });
  const rewritten = rewriteHtml(html, origin, routePrefix, section);
  await writeFile(filePath, rewritten, 'utf8');
  return {
    id: urlString,
    label,
    route: toRoutePath(section, urlString),
    mirrorFile: path.relative(path.join(ROOT, 'public'), filePath).replace(/\\/g, '/'),
    sourceUrl: urlString,
  };
}

function titleFromHtml(html, fallback) {
  const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (!m) return fallback;
  return m[1].replace(/\s+/g, ' ').trim();
}

async function loadPlatformUrls() {
  try {
    const xml = await fetchText(`${PLATFORM_ORIGIN}/sitemap.xml`);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    const filtered = locs.filter((u) => u.startsWith(PLATFORM_ORIGIN));
    if (filtered.length > 0) return filtered;
  } catch (e) {
    console.warn('Sitemap fetch failed, using local fallback list.', e.message);
  }
  const fallbackPath = path.join(__dirname, 'platform-sitemap-urls.json');
  const raw = await readFile(fallbackPath, 'utf8');
  return JSON.parse(raw);
}

function slugLabel(routePath) {
  const slug = routePath.split('/').filter(Boolean).pop() || 'home';
  return slug.replace(/_/g, ' ').replace(/-/g, ' ');
}

async function main() {
  const manifest = {
    generatedAt: new Date().toISOString(),
    sections: [],
  };

  const labPages = [];
  for (const p of LAB_PATHS) {
    const url = `${LAB_ORIGIN}${p === '/' ? '' : p}`;
    try {
      const html = await fetchText(url);
      const label = titleFromHtml(html, slugLabel(p));
      const entry = await saveMirror('lab', url.endsWith('/') ? url : `${url}/`, LAB_ORIGIN, '/lab', label);
      labPages.push(entry);
      console.log('LAB OK', entry.route);
    } catch (e) {
      console.error('LAB FAIL', url, e.message);
    }
  }

  manifest.sections.push({
    id: 'lab',
    title: 'Casting Bridge LAB',
    description: 'castingbridgelab.com',
    pages: labPages,
  });

  const platformUrls = await loadPlatformUrls();
  const platformPages = [];
  for (const url of platformUrls) {
    try {
      const html = await fetchText(url);
      const route = toRoutePath('platform', url);
      const label = titleFromHtml(html, slugLabel(route));
      const entry = await saveMirror('platform', url, PLATFORM_ORIGIN, '/platform', label);
      platformPages.push(entry);
      console.log('PLATFORM OK', entry.route);
      await new Promise((r) => setTimeout(r, 350));
    } catch (e) {
      console.error('PLATFORM FAIL', url, e.message);
    }
  }

  manifest.sections.push({
    id: 'platform',
    title: 'Casting Bridge',
    description: 'castingbridge.com',
    pages: platformPages,
  });

  manifest.sections.push({
    id: 'catalog',
    title: 'Talent Catalog (Demo)',
    description: 'Interactive member catalog demo',
    pages: [
      {
        id: 'catalog-home',
        label: 'Community catalog — map & profiles',
        route: '/catalog',
        mirrorFile: null,
        sourceUrl: null,
      },
    ],
  });

  const manifestPath = path.join(ROOT, 'public', 'ecosystem-manifest.json');
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\nManifest: ${manifestPath}`);
  console.log(
    `LAB: ${labPages.length}, Platform: ${platformPages.length}, Catalog: 1`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});