const ECO_SEGMENTS = new Set(['lab', 'platform', 'catalog']);

/** Deployment root (trailing slash), including GitHub Pages project folder when present. */
export function getDeployRoot(): string {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const ecoIndex = segments.findIndex((seg) => ECO_SEGMENTS.has(seg));
  if (ecoIndex > 0) {
    return `/${segments.slice(0, ecoIndex).join('/')}/`;
  }
  if (ecoIndex === 0) {
    return '/';
  }
  if (segments.length && segments[segments.length - 1].includes('.')) {
    segments.pop();
  }
  return segments.length ? `/${segments.join('/')}/` : '/';
}

export function resolvePublicFile(relativeFile: string): string {
  const clean = relativeFile.replace(/^\//, '');
  const base = import.meta.env.BASE_URL;
  if (base && base !== './' && base !== '/') {
    const root = base.endsWith('/') ? base : `${base}/`;
    return `${root}${clean}`;
  }
  const root = getDeployRoot();
  return `${root}${clean}`;
}