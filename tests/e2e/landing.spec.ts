import { expect, test } from './fixtures';

test('the landing page leads to sign-in', async ({ page, expectNoA11yViolations }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Government tenders that fit your business' }),
  ).toBeVisible();
  await expectNoA11yViolations();
  await page.getByRole('link', { name: 'Start with your email' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
