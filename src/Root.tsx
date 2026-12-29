import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { App } from './App';
import { EcosystemShell } from './ecosystem/EcosystemShell';
import { MirrorPage } from './ecosystem/MirrorPage';
import { getDeployRoot } from './utils/publicPath';

function routerBasename() {
  const base = import.meta.env.BASE_URL;
  if (base && base !== '/' && base !== './') return base.replace(/\/$/, '');
  const root = getDeployRoot().replace(/\/$/, '');
  return root || undefined;
}

export function Root() {
  return (
    <BrowserRouter basename={routerBasename()}>
      <Routes>
        <Route element={<EcosystemShell />}>
          <Route index element={<MirrorPage />} />
          <Route path="lab" element={<MirrorPage />} />
          <Route path="lab/*" element={<MirrorPage />} />
          <Route path="platform" element={<Navigate to="/" replace />} />
          <Route path="platform/*" element={<MirrorPage />} />
          <Route path="catalog/*" element={<App />} />
          <Route path="catalog" element={<App />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}