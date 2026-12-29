import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const pagesBase =
  process.env.GITHUB_PAGES === 'true' ? '/castingbridge-catalog-demo/' : './';

export default defineConfig({
  base: pagesBase,
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
});
