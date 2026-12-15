import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  // The generator renders the homepage components, which use the automatic JSX runtime.
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
