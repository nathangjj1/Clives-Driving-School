import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the built bundle works on GitHub Pages project sites
  // (and anywhere else) without knowing the repo name. Revisit in M8 if the
  // PWA service worker needs an absolute base.
  base: './',
  server: {
    // Respect an externally assigned port (e.g. preview tooling); default 5173.
    port: Number(process.env.PORT) || 5173,
  },
  build: {
    target: 'es2020',
  },
});
