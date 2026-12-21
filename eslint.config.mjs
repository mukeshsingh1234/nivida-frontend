import { readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FlatCompat } from '@eslint/eslintrc';
import prettier from 'eslint-config-prettier';

const root = dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: root });

/** Every folder in src/features: each may not import another one's internals. */
const features = (() => {
  try {
    return readdirSync(`${root}/src/features`, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
  } catch {
    return [];
  }
})();

const LAYER_MESSAGE =
  'Atomic design: a level imports only from levels below it (CLAUDE.md, frontend-lld.md section 3).';

/** Zones for import/no-restricted-paths: files in `target` may not import from `from`. */
const zones = [
  // Atoms use tokens only.
  {
    target: './src/components/atoms',
    from: [
      './src/components/molecules',
      './src/components/organisms',
      './src/features',
      './src/store',
      './src/app',
    ],
    message: `${LAYER_MESSAGE} Atoms use tokens only.`,
  },
  // Molecules use atoms; no organisms and no data hooks.
  {
    target: './src/components/molecules',
    from: ['./src/components/organisms', './src/features', './src/store', './src/app'],
    message: `${LAYER_MESSAGE} Molecules use atoms and take props only.`,
  },
  // Organisms use atoms, molecules and feature hooks; never pages.
  {
    target: './src/components/organisms',
    from: ['./src/app'],
    message: `${LAYER_MESSAGE} Organisms never import pages.`,
  },
  // Features are logic only.
  {
    target: './src/features',
    from: ['./src/components', './src/app'],
    message: 'features/ holds logic only and never imports UI.',
  },
  // lib is the bottom layer.
  {
    target: './src/lib',
    from: ['./src/components', './src/features', './src/store', './src/app'],
    message: 'lib/ is the bottom layer and imports nothing from the app.',
  },
  // Features never import each other's internals.
  ...features.map((name) => ({
    target: `./src/features/${name}`,
    from: './src/features',
    except: [`./${name}`],
    message: 'Features never import each other’s internals.',
  })),
];

/** Raw hex colours and arbitrary Tailwind values (w-[137px], bg-[#fff]) are not allowed. */
const NO_RAW_VALUES = [
  {
    selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
    message: 'No raw hex colours: use a design token class (bg-primary-600, text-ink).',
  },
  {
    selector: 'TemplateElement[value.raw=/#[0-9a-fA-F]{3,8}\\b/]',
    message: 'No raw hex colours: use a design token class (bg-primary-600, text-ink).',
  },
  {
    selector: 'Literal[value=/(^|\\s)[a-z0-9:-]+-\\[[^\\]]+\\]/]',
    message: 'No arbitrary Tailwind values: add a token to tokens.css and tailwind.config.ts.',
  },
  {
    selector: 'TemplateElement[value.raw=/(^|\\s)[a-z0-9:-]+-\\[[^\\]]+\\]/]',
    message: 'No arbitrary Tailwind values: add a token to tokens.css and tailwind.config.ts.',
  },
];

const config = [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'next-env.d.ts',
      'src/lib/api-types.ts',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      'import/no-restricted-paths': ['error', { zones }],
      'import/no-default-export': 'error',
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
          pathGroups: [{ pattern: '@/**', group: 'internal' }],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      // Only lib/api-client.ts talks to the network; no session data in web storage.
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Only lib/api-client.ts calls fetch. Use a service + hook.' },
        { name: 'localStorage', message: 'No tokens or session data in localStorage.' },
        { name: 'sessionStorage', message: 'No tokens or session data in sessionStorage.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'fetch', message: 'Only lib/api-client.ts calls fetch.' },
        { object: 'globalThis', property: 'fetch', message: 'Only lib/api-client.ts calls fetch.' },
        { object: 'window', property: 'localStorage', message: 'No session data in localStorage.' },
      ],
      // No inline styles: design tokens through Tailwind classes only.
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
      'react/forbid-component-props': ['error', { forbid: ['style'] }],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/styles/**'],
    rules: {
      'no-restricted-syntax': ['error', ...NO_RAW_VALUES],
    },
  },
  {
    files: ['src/lib/api-client.ts'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    // Tests may spy on fetch; Next.js and tool configs need default exports.
    files: ['**/*.test.{ts,tsx}', 'tests/**'],
    rules: { 'no-restricted-properties': 'off' },
  },
  {
    files: [
      'src/app/**/{page,layout,error,not-found,loading,template,default,global-error}.tsx',
      'src/middleware.ts',
      '*.config.{ts,mjs,js}',
    ],
    rules: { 'import/no-default-export': 'off' },
  },
  prettier,
];

export default config;
