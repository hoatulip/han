import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';

// SINGLE=1 inlines everything into one HTML file, so the game can be shared as a single page.
const single = process.env.SINGLE === '1';
export default defineConfig({
  base: './',
  plugins: [preact(), ...(single ? [viteSingleFile()] : [])],
  define: { __SINGLE__: JSON.stringify(single) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: single ? { assetsInlineLimit: 100_000_000, cssCodeSplit: false } : {},
  test: { testTimeout: 30_000, environment: 'jsdom', include: ['tests/unit/**/*.test.{ts,tsx}'] },
});
