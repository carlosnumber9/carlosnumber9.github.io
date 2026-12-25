import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { writingManifestPlugin } from './build/writingManifestPlugin.ts';

export default defineConfig({
  plugins: [writingManifestPlugin(), react()],
  build: {
    outDir: 'dist',
    target: ['chrome111', 'edge111', 'firefox114', 'safari16.4'],
  },
  publicDir: 'public',
});
