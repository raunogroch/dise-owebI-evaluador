import { defineConfig } from 'vite';

const backend = 'http://localhost:3000';

export default defineConfig({
  server: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/uploads': { target: backend, changeOrigin: true },
      '/ws': { target: backend, changeOrigin: true, ws: true }
    }
  },
  build: {
    outDir: 'dist'
  }
});
