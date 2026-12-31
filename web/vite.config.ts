import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // React runs on 5173 and server.ts on 3000.
    // This forwards /api so the page can call it as if it were local.
    proxy: { '/api': 'http://127.0.0.1:3000' },
  },
});
