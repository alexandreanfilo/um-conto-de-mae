import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '.agents/**',
      '.codex/**',
      '.specs/**',
      '**/coverage/**',
      '**/dist/**',
      '**/dist-web/**',
      '**/node_modules/**',
      '**/web-build/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
);
