import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BrandDefs } from '../components/BrandDefs';
import { EcosystemDock } from './EcosystemDock';
import { chapterFromPath, chapterMeta } from './chapters';

export function EcosystemShell() {
  const location = useLocation();
  const first = useRef(true);
  const [wipe, setWipe] = useState(false);
  const chapter = chapterMeta(chapterFromPath(location.pathname));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!chapterFromPath(location.pathname) && !location.pathname.startsWith('/platform')) {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    setWipe(true);
    const timer = window.setTimeout(() => setWipe(false), 780);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="eco-app eco-app--mirror">
      <BrandDefs />
      <main className="eco-main">
        <Outlet />
      </main>
      <EcosystemDock />
      <div className={`eco-wipe ${wipe ? 'is-on' : ''}`} aria-hidden="true">
        <span>{chapter?.step ?? '01'}</span>
        <strong>{chapter?.title ?? 'Casting Bridge'}</strong>
      </div>
    </div>
  );
}