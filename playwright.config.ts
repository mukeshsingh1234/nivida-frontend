import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against the real backend docker stack (frontend-lld.md, section 7).
 * Start the backend first; Playwright starts the web app unless PLAYWRIGHT_BASE_URL points
 * to one that is already running.
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['html', { open: 'never' }], ['list']] : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // Most users arrive from WhatsApp on phones: run the journeys on a mobile viewport too.
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: 'npm run dev',
        // Ready check: /login always answers 200 (there is no landing page at / yet).
        url: `${baseURL}/login`,
        reuseExistingServer: !isCI,
        timeout: 120_000,
      },
});
