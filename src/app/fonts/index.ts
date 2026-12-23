import localFont from 'next/font/local';

// Families from docs/design-system.md, section 3. The CSS variables are read by src/styles/tokens.css.
// The files are the Google Fonts builds of IBM Plex (OFL.txt), kept here so that a build does not
// depend on Google.

/** Latin; one variable file for the weights 400 to 700. */
export const plexSans = localFont({
  src: './ibm-plex-sans-latin.woff2',
  weight: '400 700',
  display: 'swap',
  variable: '--nv-font-plex-sans',
});

/** Hindi names and places. Not preloaded: the browser fetches it only when a page needs it. */
export const plexDevanagari = localFont({
  src: [
    { path: './ibm-plex-sans-devanagari-400.woff2', weight: '400' },
    { path: './ibm-plex-sans-devanagari-500.woff2', weight: '500' },
    { path: './ibm-plex-sans-devanagari-600.woff2', weight: '600' },
    { path: './ibm-plex-sans-devanagari-700.woff2', weight: '700' },
  ],
  display: 'swap',
  preload: false,
  variable: '--nv-font-plex-devanagari',
});

export const plexMono = localFont({
  src: './ibm-plex-mono-latin-400.woff2',
  weight: '400',
  display: 'swap',
  variable: '--nv-font-plex-mono',
});
