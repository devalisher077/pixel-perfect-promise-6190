import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import { fileURLToPath, URL } from 'node:url';

// GitHub Pages build: browser-only React app, no application server.
export default defineConfig({
  base: '/AlemFest/',
  // Lovable's TanStack Start config owns src/routeTree.gen.ts.
  plugins: [tanstackRouter({ target: 'react', enableRouteGeneration: false, autoCodeSplitting: false }), react(), tailwindcss()],
  define: { 'import.meta.env.VITE_STATIC_EXPORT': JSON.stringify('true') },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: 'dist', emptyOutDir: true },
});
