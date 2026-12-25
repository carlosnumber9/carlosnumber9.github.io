import js from '@eslint/js';
import react from '@eslint-react/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist/**', 'node_modules/**']),
  {
    files: ['**/*.{js,mjs,ts,tsx,mts}'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [tseslint.configs.recommended],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      react.configs['recommended-typescript'],
      react.configs['disable-naming-convention'],
    ],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': hooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      '@eslint-react/no-context-provider': 'off',
      '@eslint-react/no-use-context': 'off',
    },
  },
  {
    files: ['src/Veil.tsx'],
    rules: {
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/web-api-no-leaked-timeout': 'off',
    },
  },
  {
    files: ['src/i18n/LanguageProvider.tsx'],
    rules: {
      '@eslint-react/dom-no-flush-sync': 'off',
    },
  },
  {
    files: ['src/sections/Writing/Writing.tsx'],
    rules: {
      '@eslint-react/dom-no-dangerously-set-innerhtml': 'off',
    },
  },
);
