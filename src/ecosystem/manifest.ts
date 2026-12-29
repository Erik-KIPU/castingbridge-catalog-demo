import { resolvePublicFile } from '../utils/publicPath';
import type { EcosystemManifest } from './types';

let cached: EcosystemManifest | null = null;

export async function loadEcosystemManifest(): Promise<EcosystemManifest> {
  if (cached) return cached;
  const res = await fetch(resolvePublicFile('ecosystem-manifest.json'), {
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Missing ecosystem manifest. Run: npm run mirror-ecosystem');
  }
  cached = (await res.json()) as EcosystemManifest;
  return cached;
}

export function findPageByRoute(manifest: EcosystemManifest, route: string) {
  const normalized = route.replace(/\/+$/, '') || '/';
  for (const section of manifest.sections) {
    const page = section.pages.find((p) => {
      const pr = p.route.replace(/\/+$/, '') || '/';
      return pr === normalized;
    });
    if (page) return { section, page };
  }
  return null;
}