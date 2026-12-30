import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/onlinesalePlatform/website/' : '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:81',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/onlinesalePlatform/api'),
      },
    },
  },
});
