import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import nextPlugin from '@next/eslint-plugin-next';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import solarIconsConvention from './eslint-solar-icons.js';

const solarIconsPlugin = {
  meta: {
    name: 'solar-icons',
    version: '1.0.0',
  },
  rules: {
    convention: solarIconsConvention,
  },
};

export default defineConfig([
  globalIgnores(['.next', 'out', 'dist', 'coverage', 'node_modules', 'next-env.d.ts']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      nextPlugin.configs['core-web-vitals'],
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'solar-icons': solarIconsPlugin,
    },
    rules: {
      'solar-icons/convention': 'error',
    },
  },
]);
