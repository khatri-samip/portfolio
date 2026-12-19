import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works at a domain root or in a subfolder.
  base: './',
  // three.js loads on demand as its own chunk, after the text has painted.
  build: { chunkSizeWarningLimit: 800 },
});
