// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',                    // ✅ Provides window/document
    setupFiles: ['./src/test/setupTests.js'],// ✅ Load jest-dom once
    css: false,                               // (optional) slightly faster
  },
});