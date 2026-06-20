import { defineConfig } from 'vite';

export default defineConfig({
  // Set to './' for relative paths (works on GitHub Pages sub-paths too)
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: true,
  },
});
