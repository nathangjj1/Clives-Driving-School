import { defineConfig } from 'vite';

export default defineConfig({
  // Local dev uses './'. GitHub Actions sets BASE_PATH for the project Pages URL.
  base: process.env.BASE_PATH || './',
  server: {
    // Respect an externally assigned port (e.g. preview tooling); default 5173.
    port: Number(process.env.PORT) || 5173,
  },
  build: {
    target: 'es2020',
  },
});
