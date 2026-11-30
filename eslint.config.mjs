import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/**', 'data/**', 'uploads/**'] },
  js.configs.recommended,
  { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  { files: ['**/*.mjs'], languageOptions: { globals: globals.node } },
  { files: ['src/pages/assets/*.{js,mjs}'], languageOptions: { sourceType: 'module', globals: globals.browser } },
  { rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }] } },
  // PDF extraction deliberately removes control bytes from untrusted text.
  { files: ['src/services/resumeText.js'], rules: { 'no-control-regex': 'off' } },
];
