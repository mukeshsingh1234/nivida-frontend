import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    env: {
      NEXT_PUBLIC_API_URL: 'http://api.test',
      TZ: 'UTC',
    },
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/components/**', 'src/features/**', 'src/lib/**'],
      exclude: ['src/lib/api-types.ts', '**/*.test.{ts,tsx}', '**/index.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
