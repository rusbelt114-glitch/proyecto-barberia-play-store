import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  optimizeDeps: {
    // Exclude lucide-react so Vite dev mode serves only used icon modules (~2 KB each)
    // instead of a >1.5 MB pre-bundled icon barrel, avoiding mobile proxy >4 MB limits.
    exclude: ['lucide-react'],
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 2000,
    sourcemap: false,
  },
});
