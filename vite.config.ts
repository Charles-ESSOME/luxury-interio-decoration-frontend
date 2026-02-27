import { defineConfig } from 'vite';

// Angular 18 uses Vite under the hood; this config tweaks dependency
// optimization to ignore domino, which contains non‑strict code that
// breaks esbuild during dev SSR builds.
export default defineConfig({
  optimizeDeps: {
    exclude: ['domino']
  },
  ssr: {
    external: ['domino']
  }
});
