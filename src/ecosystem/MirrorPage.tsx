import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getDeployRoot, resolvePublicFile } from '../utils/publicPath';
import { findPageByRoute, loadEcosystemManifest } from './manifest';

const ECO_STYLE = `
  body{padding-bottom:132px!important}
  .cb-eco-next{display:inline-flex;align-items:center;gap:8px;min-height:40px;margin-left:10px;padding:0 14px;border:1px solid #e5074c;background:#e5074c;color:#fff!important;text-decoration:none!important;font:600 11px/1.15 Inter,Montserrat,sans-serif;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%);transition:background .2s,color .2s,border-color .2s}
  .cb-eco-next span{font-size:10px;opacity:.78;letter-spacing:.08em}
  .cb-eco-next:hover{background:#2c2826;border-color:#2c2826;color:#fff!important}
  .cb-eco-next--ghost{background:transparent;color:#2c2826!important;border-color:#2c2826}
  .cb-eco-next--ghost:hover{background:#2c2826;color:#fff!important}
  .cb-head__lab.cb-eco-next{margin-left:18px}
  .cb-eco-gate{box-sizing:border-box;padding:72px 56px 88px;background:#fff;color:#2c2826;border-top:1px solid #ececec;font-family:Inter,'Helvetica Neue',Arial,sans-serif}
  .cb-eco-gate *{box-sizing:border-box}
  .cb-eco-gate__kicker{margin:0 0 14px;color:#e5074c;font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase}
  .cb-eco-gate h2{margin:0 0 28px;font-family:'Bebas Neue',Impact,sans-serif;font-size:clamp(42px,6vw,72px);line-height:.92;letter-spacing:.02em;font-weight:400}
  .cb-eco-gate__grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .cb-eco-card{display:flex;flex-direction:column;justify-content:space-between;min-height:220px;padding:28px;border:1px solid #2c2826;color:#2c2826;text-decoration:none;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%);transition:background .2s,color .2s,border-color .2s}
  .cb-eco-card:hover{background:#e5074c;border-color:#e5074c;color:#fff}
  .cb-eco-card--primary{background:#2c2826;border-color:#2c2826;color:#fff}
  .cb-eco-card--primary:hover{background:#e5074c;border-color:#e5074c}
  .cb-eco-card__step{font-size:12px;letter-spacing:.18em;text-transform:uppercase;opacity:.7}
  .cb-eco-card strong{display:block;margin-top:18px;font-family:'Bebas Neue',Impact,sans-serif;font-size:clamp(32px,4vw,44px);line-height:.92;font-weight:400;letter-spacing:.02em}
  .cb-eco-card em{display:block;margin-top:10px;font-style:normal;font-size:14px;line-height:1.45;max-width:28ch;opacity:.78}
  .cb-eco-card__go{margin-top:28px;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
  @media (max-width:800px){
    .cb-head{flex-wrap:wrap;gap:12px;padding:16px!important}
    .cb-head__brand{width:100%;flex-wrap:wrap;gap:8px}
    .cb-head__logo{flex:1 1 100%}
    .cb-head__lab.cb-eco-next{margin-left:0}
    .cb-eco-next{flex:1 1 100%;justify-content:center;margin-left:0;min-height:44px;padding:8px 10px;font-size:11px;letter-spacing:.08em;white-space:nowrap;text-align:center}
    .cb-head__menu{width:100%;gap:20px}
    .cb-eco-gate{padding:48px 20px 72px}
    .cb-eco-gate__grid{grid-template-columns:1fr}
    .cb-eco-card{min-height:180px}
  }
`;

function withDeployRoot(path: string) {
  const root = getDeployRoot();
  if (!root || root === '/') return path;
  if (path === '/') return root;
  return `${root.replace(/\/$/, '')}${path.startsWith('/') ? path : `/${path}`}`;
}

function stripDeployRoot(pathname: string) {
  const root = getDeployRoot().replace(/\/+$/, '');
  if (root && pathname.startsWith(root)) {
    const rest = pathname.slice(root.length) || '/';
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname;
}

function applyDeployRoot(doc: Document) {
  const root = getDeployRoot();
  if (!root || root === '/') return;
  const prefix = root.replace(/\/$/, '');

  const rewrite = (value: string | null) => {
    if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith(prefix + '/') || value === prefix) {
      return value;
    }
    if (
      value.startsWith('/mirror/') ||
      value.startsWith('/lab') ||
      value.startsWith('/platform') ||
      value.startsWith('/catalog') ||
      value === '/'
    ) {
      return `${prefix}${value === '/' ? '/' : value}`;
    }
    return value;
  };

  doc.querySelectorAll('[href],[src]').forEach((node) => {
    const href = node.getAttribute('href');
    const src = node.getAttribute('src');
    if (href) node.setAttribute('href', rewrite(href) ?? href);
    if (src) node.setAttribute('src', rewrite(src) ?? src);
  });

  doc.querySelectorAll('style').forEach((style) => {
    if (!style.textContent) return;
    style.textContent = style.textContent
      .split('url(/mirror/')
      .join(`url(${prefix}/mirror/`)
      .split('url("/mirror/')
      .join(`url("${prefix}/mirror/`)
      .split("url('/mirror/")
      .join(`url('${prefix}/mirror/`);
  });
}

function enhanceChapterHeader(doc: Document, pathname: string) {
  if (!doc.getElementById('cb-eco-style')) {
    const style = doc.createElement('style');
    style.id = 'cb-eco-style';
    style.textContent = ECO_STYLE;
    doc.head.appendChild(style);
  }

  const platformLab = doc.querySelector('a.cb-head__lab');
  if (platformLab && platformLab.getAttribute('data-eco') !== '1') {
    platformLab.setAttribute('data-eco', '1');
    platformLab.classList.add('cb-eco-next');
    platformLab.innerHTML = '<span>02</span> Casting Bridge LAB →';
    if (!doc.querySelector('a.cb-eco-catalog')) {
      const catalog = doc.createElement('a');
      catalog.href = withDeployRoot('/catalog');
      catalog.className = 'cb-eco-next cb-eco-next--ghost cb-eco-catalog';
      catalog.innerHTML = '<span>03</span> Catalog →';
      platformLab.after(catalog);
    }
  }

  const isHome = pathname === '/' || pathname === '' || pathname === '/platform';
  const isLabHome = pathname === '/lab' || pathname === '/lab/';
  if ((isHome || isLabHome) && !doc.getElementById('cb-eco-gate')) {
    const gate = doc.createElement('section');
    gate.id = 'cb-eco-gate';
    gate.className = 'cb-eco-gate';
    gate.innerHTML = isHome
      ? `
        <p class="cb-eco-gate__kicker">Casting Bridge ecosystem</p>
        <h2>Continue the journey</h2>
        <div class="cb-eco-gate__grid">
          <a class="cb-eco-card cb-eco-card--primary" href="${withDeployRoot('/lab')}">
            <span class="cb-eco-card__step">02 / Laboratory</span>
            <div>
              <strong>Casting Bridge LAB</strong>
              <em>The next chapter after Casting Bridge — program, practice and experts.</em>
            </div>
            <span class="cb-eco-card__go">Enter Casting Bridge LAB →</span>
          </a>
          <a class="cb-eco-card" href="${withDeployRoot('/catalog')}">
            <span class="cb-eco-card__step">03 / Members</span>
            <div>
              <strong>Catalog</strong>
              <em>Meet the people inside the network — profiles, cities and roles.</em>
            </div>
            <span class="cb-eco-card__go">Open catalog →</span>
          </a>
        </div>
      `
      : `
        <p class="cb-eco-gate__kicker">Casting Bridge ecosystem</p>
        <h2>Next chapter</h2>
        <div class="cb-eco-gate__grid">
          <a class="cb-eco-card" href="${withDeployRoot('/')}">
            <span class="cb-eco-card__step">01 / Home</span>
            <div>
              <strong>Casting Bridge</strong>
              <em>Return to the main community page.</em>
            </div>
            <span class="cb-eco-card__go">Back home →</span>
          </a>
          <a class="cb-eco-card cb-eco-card--primary" href="${withDeployRoot('/catalog')}">
            <span class="cb-eco-card__step">03 / Members</span>
            <div>
              <strong>Catalog</strong>
              <em>Continue to the talent catalog.</em>
            </div>
            <span class="cb-eco-card__go">Open catalog →</span>
          </a>
        </div>
      `;
    doc.body.appendChild(gate);
  }
}

function lookupRoute(pathname: string) {
  if (pathname === '/' || pathname === '') return '/platform';
  return pathname;
}

function isPlatformPath(pathname: string) {
  return pathname === '/' || pathname === '' || pathname.startsWith('/platform');
}

function shouldRouteInShell(href: string, baseUrl: URL, appPath: string): string | null {
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return null;
  }

  try {
    const url = new URL(href, baseUrl);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'castingbridgelab.com') {
      const rest = url.pathname.replace(/\/+$/, '') || '/';
      return `${rest === '/' ? '/lab' : `/lab${rest}`}${url.search}${url.hash}`;
    }
    if (host === 'castingbridge.com') {
      const rest = url.pathname.replace(/\/+$/, '') || '/';
      if (rest === '/' || rest === '') return `/${url.search}${url.hash}`;
      if (rest === '/castingbridgelab') return `/lab${url.search}${url.hash}`;
      return `/platform${rest}${url.search}${url.hash}`;
    }
    if (/^https?:\/\//i.test(href) && host !== '127.0.0.1' && host !== 'localhost') {
      return null;
    }

    const path = stripDeployRoot(url.pathname).replace(/\/+$/, '') || '/';

    if (path === '/platform/castingbridgelab' || path === '/castingbridgelab' || path === '/lab') {
      return `/lab${url.search}${url.hash}`;
    }
    if (path === '/' || path === '/platform') {
      return `/${url.search}${url.hash}`;
    }
    if (path.startsWith('/lab') || path.startsWith('/platform') || path === '/catalog') {
      return `${path}${url.search}${url.hash}`;
    }
    if (isPlatformPath(appPath) && path.startsWith('/') && !path.startsWith('/mirror')) {
      if (path === '/castingbridgelab') return `/lab${url.search}${url.hash}`;
      return `/platform${path}${url.search}${url.hash}`;
    }
    if (appPath.startsWith('/lab') && path.startsWith('/') && !path.startsWith('/mirror')) {
      return `/lab${path === '/' ? '' : path}${url.search}${url.hash}`;
    }
    if (path.startsWith('/mirror/')) {
      const manifestPath = path.replace(/^\/mirror\/(lab|platform)\//, '/$1/');
      if (manifestPath !== path) {
        const normalized = manifestPath.replace(/\/index\.html$/i, '').replace(/\.html$/i, '') || '/';
        if (normalized === '/platform') return `/${url.search}${url.hash}`;
        return `${normalized}${url.search}${url.hash}`;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function MirrorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [label, setLabel] = useState('Casting Bridge');
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSrc(null);
    setMissing(false);

    loadEcosystemManifest().then((manifest) => {
      if (cancelled) return;
      const match = findPageByRoute(manifest, lookupRoute(location.pathname));
      if (!match?.page.mirrorFile) {
        setMissing(true);
        return;
      }
      setLabel(match.page.label);
      setSrc(`${resolvePublicFile(match.page.mirrorFile)}${location.hash}`);
    });

    return () => {
      cancelled = true;
    };
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !src) return;

    let unbind: (() => void) | undefined;

    const bind = () => {
      unbind?.();
      const doc = iframe.contentDocument;
      if (!doc) return;

      applyDeployRoot(doc);
      enhanceChapterHeader(doc, location.pathname);

      const onClick = (event: MouseEvent) => {
        const anchor = (event.target as Element | null)?.closest('a');
        if (!anchor) return;
        const href = anchor.getAttribute('href');
        if (!href) return;

        const base = iframe.contentWindow?.location.href ?? window.location.href;
        const next = shouldRouteInShell(href, new URL(base), location.pathname);
        if (next) {
          event.preventDefault();
          navigate(next);
        }
      };

      doc.addEventListener('click', onClick, true);
      unbind = () => doc.removeEventListener('click', onClick, true);
    };

    iframe.addEventListener('load', bind);
    if (iframe.contentDocument?.readyState === 'complete') bind();

    return () => {
      iframe.removeEventListener('load', bind);
      unbind?.();
    };
  }, [src, navigate, location.pathname]);

  if (missing) {
    return (
      <div className="eco-mirror-missing wrap">
        <h2 className="h3">Page not mirrored yet</h2>
        <p className="muted">
          Run <code>npm run mirror-ecosystem</code> again to fetch this page.
        </p>
      </div>
    );
  }

  if (!src) {
    return <div className="eco-loading eco-loading--inline">Loading page…</div>;
  }

  return (
    <iframe
      ref={iframeRef}
      key={src}
      className="eco-frame"
      src={src}
      title={label}
      loading="eager"
    />
  );
}