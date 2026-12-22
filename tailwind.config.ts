import type { Config } from 'tailwindcss';

/**
 * Tailwind reads every value from the design tokens in src/styles/tokens.css.
 * The default scales are replaced, not extended, so only token classes exist
 * (bg-primary-600, text-ink, text-body, p-4, rounded-md, shadow-sm, shadow-focus).
 */

const color = (name: string) => `var(--nv-${name})`;

const typeStyle = (name: string): [string, { lineHeight: string; fontWeight: string }] => [
  `var(--nv-text-${name}-size)`,
  {
    lineHeight: `var(--nv-text-${name}-line)`,
    fontWeight: `var(--nv-text-${name}-weight)`,
  },
];

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      primary: {
        50: color('primary-50'),
        100: color('primary-100'),
        300: color('primary-300'),
        500: color('primary-500'),
        600: color('primary-600'),
        700: color('primary-700'),
        DEFAULT: color('primary-500'),
      },
      'on-primary': color('on-primary'),
      ink: {
        DEFAULT: color('ink'),
        muted: color('ink-muted'),
        subtle: color('ink-subtle'),
      },
      border: {
        DEFAULT: color('border'),
        strong: color('border-strong'),
      },
      surface: {
        DEFAULT: color('surface'),
        muted: color('surface-muted'),
      },
      canvas: color('canvas'),
      success: { DEFAULT: color('success'), bg: color('success-bg') },
      warning: { DEFAULT: color('warning'), bg: color('warning-bg') },
      danger: { DEFAULT: color('danger'), bg: color('danger-bg') },
      locked: { DEFAULT: color('locked'), bg: color('locked-bg') },
    },
    fontFamily: {
      sans: 'var(--nv-font-sans)',
      mono: 'var(--nv-font-mono)',
    },
    fontSize: {
      display: typeStyle('display'),
      h1: typeStyle('h1'),
      h2: typeStyle('h2'),
      h3: typeStyle('h3'),
      body: typeStyle('body'),
      'body-sm': typeStyle('body-sm'),
      label: typeStyle('label'),
      caption: typeStyle('caption'),
      mono: typeStyle('mono'),
      wordmark: typeStyle('wordmark'),
    },
    spacing: {
      0: '0',
      px: '1px',
      1: 'var(--nv-space-1)',
      2: 'var(--nv-space-2)',
      3: 'var(--nv-space-3)',
      4: 'var(--nv-space-4)',
      5: 'var(--nv-space-5)',
      6: 'var(--nv-space-6)',
      8: 'var(--nv-space-8)',
      10: 'var(--nv-space-10)',
    },
    borderRadius: {
      none: '0',
      sm: 'var(--nv-radius-sm)',
      md: 'var(--nv-radius-md)',
      lg: 'var(--nv-radius-lg)',
      full: 'var(--nv-radius-full)',
    },
    boxShadow: {
      none: 'none',
      sm: 'var(--nv-shadow-sm)',
      md: 'var(--nv-shadow-md)',
      focus: 'var(--nv-focus-ring)',
    },
    extend: {
      width: {
        checkbox: 'var(--nv-size-checkbox)',
      },
      height: {
        checkbox: 'var(--nv-size-checkbox)',
        header: 'var(--nv-size-header-height)',
      },
      borderWidth: {
        header: 'var(--nv-size-header-border)',
      },
      maxWidth: {
        content: 'var(--nv-size-content)',
        'content-wide': 'var(--nv-size-content-wide)',
      },
      minHeight: {
        textarea: 'var(--nv-size-textarea-min)',
      },
      transitionDuration: {
        fast: 'var(--nv-duration-fast)',
      },
      animation: {
        // Spinner when the user prefers reduced motion (design-system.md, Spinner).
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
