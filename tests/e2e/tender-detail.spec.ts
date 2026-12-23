import { expect, test } from './fixtures';
import { signIn } from './helpers/auth';

/**
 * Phase 3 e2e (frontend-lld.md, section 8): a signed-in user opens a processed tender.
 * The backend processor and GET /tenders/{id} do not exist yet, so this test is skipped until
 * E2E_TENDER_ID names a processed tender in the backend database.
 */
const TENDER_ID = process.env.E2E_TENDER_ID;

test.skip(!TENDER_ID, 'E2E_TENDER_ID is not set: needs a processed tender from the backend');

test('a signed-in user opens a processed tender', async ({
  page,
  request,
  expectNoA11yViolations,
}, testInfo) => {
  test.setTimeout(90_000);
  await signIn(page, request, `e2e-tender-${testInfo.project.name}-${Date.now()}@example.com`);

  await page.goto(`/tenders/${TENDER_ID}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole('heading', { name: 'Summary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Documents' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Changes' })).toBeVisible();
  await expect(page.getByText('Closes', { exact: true })).toBeVisible();
  await expectNoA11yViolations();
});

test('an unknown tender shows "Tender not found"', async ({ page, request }, testInfo) => {
  await signIn(page, request, `e2e-tender404-${testInfo.project.name}-${Date.now()}@example.com`);
  await page.goto('/tenders/999999999');
  await expect(page.getByRole('heading', { name: 'Tender not found' })).toBeVisible({
    timeout: 30_000,
  });
});
