import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';

// Relative base so the build works at https://<user>.github.io/maze-crawler/
export default defineConfig({
  base: './',
  plugins: [preact()],
  test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts'] },
});
