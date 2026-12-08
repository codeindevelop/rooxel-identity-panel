import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const src = (segment: string) => path.resolve(rootDir, 'src', segment);

export const aliases = {
  '@': src(''),
  '@app': src('app'),
  '@core': src('core'),
  '@layouts': src('layouts'),
  '@modules': src('modules'),
  '@store': src('store'),
  '@config': src('config'),
  '@lib': src('lib'),
  '@i18n': src('i18n'),
  '@routes': src('routes'),
  '@styles': src('styles'),
  '@shared': src('shared'),
} as const;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: aliases,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    include: ['src/**/__tests__/**/*.test.{ts,tsx}', 'src/**/tests/**/*.test.{ts,tsx}'],
    exclude: ['node_modules', '.next', 'dist'],
  },
});
