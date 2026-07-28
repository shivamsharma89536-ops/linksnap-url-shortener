// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls to the backend during development so we avoid CORS issues
    // (the browser talks to port 5173 which proxies to port 5000)
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy redirect routes: any /XXXX that isn't an asset
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
