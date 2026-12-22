import { expect, test } from './fixtures';
import { makeAdmin, signIn } from './helpers/auth';

/**
 * Phase 2 e2e (frontend-lld.md, section 8): an admin adds a source and sees it in the list,
 * pauses it, and opens its runs page; a normal user is kept out of /admin.
 * The source never fetches anything: its URL is on the reserved .invalid domain and its
 * schedule runs once a year, so the backend scheduler does not touch a real portal.
 */
test('an admin adds a source, pauses it and opens its runs', async ({
  page,
  request,
  expectNoA11yViolations,
}, testInfo) => {
  // Two sign-ins and the dev server compiling three pages on their first visit.
  test.setTimeout(120_000);
  const stamp = `${testInfo.project.name}-${Date.now()}`;
  const email = `e2e-admin-${stamp}@example.com`;
  const sourceName = `e2e-${stamp}`;

  // First sign-in creates the user; the role is in the session token, so sign in again as admin.
  await signIn(page, request, email);
  makeAdmin(email);
  await page.context().clearCookies();
  await signIn(page, request, email, '/login?next=%2Fadmin%2Fsources');

  await expect(page).toHaveURL(/\/admin\/sources$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Sources' })).toBeVisible();
  // On a phone the links are in the menu.
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await expect(page.getByRole('link', { name: 'Admin' })).toHaveAttribute('aria-current', 'page');
  if (await page.getByRole('button', { name: 'Close menu' }).isVisible())
    await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Add source' }).click();
  const form = page.getByRole('region', { name: 'Add a source' });
  await form.getByRole('textbox', { name: 'Name' }).fill(sourceName);
  await form.getByRole('textbox', { name: 'Base URL' }).fill('https://e2e-portal.invalid');
  await form.getByRole('textbox', { name: 'Schedule' }).fill('0 0 1 1 *');
  await form
    .getByRole('textbox', { name: 'Settings' })
    .fill('{ "list_selector": "table tr", "pages": 1 }');
  await expectNoA11yViolations();
  await form.getByRole('button', { name: 'Add source' }).click();

  await expect(
    page.getByRole('status').filter({ hasText: `Source added: ${sourceName}.` }),
  ).toBeVisible();
  const row = page.getByRole('row').filter({ has: page.getByRole('link', { name: sourceName }) });
  await expect(row.getByText('Active')).toBeVisible();
  await expect(row.getByText('Never run')).toBeVisible();
  await expectNoA11yViolations();

  // The same name again is refused under the Name field.
  await page.getByRole('button', { name: 'Add source' }).click();
  await form.getByRole('textbox', { name: 'Name' }).fill(sourceName);
  await form.getByRole('textbox', { name: 'Base URL' }).fill('https://e2e-portal.invalid');
  await form.getByRole('textbox', { name: 'Schedule' }).fill('0 0 1 1 *');
  await form.getByRole('button', { name: 'Add source' }).click();
  await expect(form.getByText('A source with this name already exists.')).toBeVisible();
  await form.getByRole('button', { name: 'Cancel' }).click();

  await row.getByRole('button', { name: `Pause ${sourceName}` }).click();
  await expect(page.getByRole('status').filter({ hasText: `Paused ${sourceName}.` })).toBeVisible();
  await expect(row.getByRole('button', { name: `Resume ${sourceName}` })).toBeVisible();

  await row.getByRole('link', { name: sourceName }).click();
  await expect(page).toHaveURL(/\/admin\/sources\/\d+\/runs$/, { timeout: 30_000 });
  await expect(
    page.getByRole('heading', { level: 1, name: `Runs of ${sourceName}` }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No runs yet' })).toBeVisible();
  await expectNoA11yViolations();
});

test('a normal user on /admin is sent to the dashboard', async ({ page, request }, testInfo) => {
  await signIn(page, request, `e2e-user-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.goto('/admin/sources');
  await expect(page).toHaveURL(/\/dashboard$/);
});
