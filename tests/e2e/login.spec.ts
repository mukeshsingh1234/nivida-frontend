import type { APIRequestContext } from '@playwright/test';

import { expect, test } from './fixtures';

/**
 * First e2e journey (frontend-lld.md, section 8, Phase 1): a signed-out user opens a signed-in
 * page, is sent to /login, signs in with the OTP from Mailpit and comes back as a new user.
 * Needs the backend docker stack (backend, postgres, mailpit) running.
 */
const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8025';

/** Waits for the newest email to `to` in Mailpit and returns the 6-digit code in it. */
async function otpFromMailpit(request: APIRequestContext, to: string): Promise<string> {
  let code: string | undefined;
  await expect
    .poll(
      async () => {
        const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `to:"${to}"`, limit: 1 },
        });
        const { messages } = (await search.json()) as { messages: { ID: string }[] };
        const id = messages[0]?.ID;
        if (!id) return undefined;
        const message = await request.get(`${MAILPIT_URL}/api/v1/message/${id}`);
        const { Text } = (await message.json()) as { Text: string };
        code = Text.match(/\b\d{6}\b/)?.[0];
        return code;
      },
      { message: `no OTP email for ${to} in Mailpit`, timeout: 15_000 },
    )
    .toMatch(/^\d{6}$/);
  return code!;
}

test('a signed-out user signs in with an email OTP', async ({
  page,
  request,
  context,
  expectNoA11yViolations,
}, testInfo) => {
  const email = `e2e-${testInfo.project.name}-${Date.now()}@example.com`;

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
  await expectNoA11yViolations();

  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('button', { name: 'Send code' }).click();

  const codeField = page.getByRole('textbox', { name: '6-digit code' });
  await expect(codeField).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(
    'If this email can sign in, we have sent a 6-digit code.',
  );
  await expectNoA11yViolations();

  await codeField.fill(await otpFromMailpit(request, email));
  await page.getByRole('button', { name: 'Sign in' }).click();

  // A first sign-in creates the user (is_new), so the app opens onboarding.
  await expect(page).toHaveURL(/\/onboarding$/);
  const cookies = await context.cookies();
  expect(cookies.find((cookie) => cookie.name === 'nv_session')?.httpOnly).toBe(true);
});

test('a wrong code is shown under the code field', async ({ page }, testInfo) => {
  await page.goto('/login');
  await page
    .getByRole('textbox', { name: 'Email' })
    .fill(`e2e-wrong-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.getByRole('button', { name: 'Send code' }).click();
  await page.getByRole('textbox', { name: '6-digit code' }).fill('000000');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page.getByText('The code is wrong or has expired. Request a new one.'),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});
