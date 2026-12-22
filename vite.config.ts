import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Static build for GitHub Pages. No API key is baked in: AI features read a
// visitor-supplied key at runtime (public/byok.js + lib/gemini.ts) and fall back to demo output.
export default defineConfig({
  base: './',
  server: { port: 3000, host: '0.0.0.0' },
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
