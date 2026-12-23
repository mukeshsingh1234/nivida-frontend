import { expect, test } from './fixtures';
import { otpFromMailpit } from './helpers/auth';

/**
 * First e2e journey (frontend-lld.md, section 8, Phase 1): a signed-out user opens a signed-in
 * page, is sent to /login, signs in with the OTP from Mailpit, comes back as a new user
 * and signs out again.
 * Needs the backend docker stack (backend, postgres, mailpit) running.
 */
test('a signed-out user signs in with an email OTP and signs out', async ({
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

  // Sign out: on a phone the button is in the menu. The session is gone afterwards.
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard$/);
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
