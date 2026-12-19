import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    ignores: [
      'dist/**',
      '.build/**',
      'download/**',
      'coverage/**',
      'safari/build/**',
      'safari/Resources/**',
    ],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts}'],
    plugins: { js },
    extends: ['js/recommended'],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.webextensions,
      },
    },
  },
  tseslint.configs.recommended,
]);
