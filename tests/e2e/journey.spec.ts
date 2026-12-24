import { expect, test } from './fixtures';
import { alertFromMailpit, otpFromMailpit, runSql, signIn } from './helpers/auth';

/**
 * The journey of a user (frontend-lld.md, section 8, phases 3 to 5) against the real backend:
 * describe the business, get an alert for a new tender, see it ranked, save it, answer from the
 * email link and unsubscribe. The tender is put in the database the way the processor leaves it,
 * because no test may call the AI provider.
 */
function publishTender(title: string): number {
  return Number(
    runSql(`
      WITH src AS (
        INSERT INTO sources (name, type, base_url, schedule, active)
        VALUES ('e2e-journey', 'website', 'https://portal.example', '0 0 1 1 *', false)
        ON CONFLICT (name) DO UPDATE SET active = false RETURNING id
      ), t AS (
        INSERT INTO tenders (source_id, external_id, fingerprint, title, organisation, state,
                             value_inr, closing_at, status)
        SELECT id, '${title}', md5('${title}') || md5('${title}'), '${title}', 'PWD Uttarakhand',
               'UK', 2450000, now() + interval '20 days', 'open' FROM src
        RETURNING id, source_id
      ), ai AS (
        INSERT INTO tender_ai (tender_id, summary, fields_json, schema_version, model)
        SELECT id, 'RCC road with side drains.',
               '{"work":{"category":"Road work","keywords":["road","bridge"]}}', 2, 'e2e' FROM t
      ), seen AS (
        INSERT INTO tender_sources (source_id, external_id, tender_id, url, first_seen_at, last_seen_at)
        SELECT source_id, '${title}', id, 'https://portal.example/t', now(), now() FROM t
      ), job AS (
        INSERT INTO queue_jobs (topic, consumer_group, payload)
        SELECT 'tender.created', 'matcher',
               jsonb_build_object('correlation_id', 'e2e', 'tender_id', id) FROM t
      )
      SELECT id FROM t`),
  );
}

test('describe the business, get an alert, save, answer and unsubscribe', async ({
  page,
  request,
  expectNoA11yViolations,
}, testInfo) => {
  test.setTimeout(120_000);
  const run = `${testInfo.project.name}-${Date.now()}`;
  const email = `e2e-journey-${run}@example.com`;
  const title = `RCC road and bridge work ${run}`;
  await signIn(page, request, email);

  await expect(page).toHaveURL(/\/onboarding/);
  await page
    .getByRole('textbox', { name: 'Your business' })
    .fill('We are a Class A civil contractor in Dehradun doing road and bridge work.');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('checkbox', { name: 'Uttarakhand' }).check();
  await page.getByRole('button', { name: 'Save and continue' }).click();
  const codeSentAfter = Date.now() - 1_000;
  await page.getByRole('textbox', { name: 'Email address' }).fill(email);
  await page.getByRole('button', { name: 'Send code' }).click();
  const code = page.getByRole('textbox', { name: '6-digit code' });
  await expect(code).toBeVisible();
  await code.fill(await otpFromMailpit(request, email, codeSentAfter));
  await page.getByRole('button', { name: 'Verify' }).click();
  await page.getByRole('button', { name: 'Go to dashboard' }).click();

  const id = publishTender(title);
  const alert = await alertFromMailpit(request, email, title);

  await page.goto('/dashboard');
  const card = page.getByRole('article').filter({ hasText: title });
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expectNoA11yViolations();
  await card.getByRole('button', { name: /^Save tender/ }).click();
  await expect(card.getByRole('button', { name: /^Remove from saved/ })).toBeVisible();

  await page.goto('/saved');
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await expectNoA11yViolations();
  await page.getByRole('link', { name: title }).click();
  await expect(page).toHaveURL(`/tenders/${id}`);
  await expect(page.getByText('RCC road with side drains.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Remove from saved/ })).toBeVisible();

  const linkIn = (label: string) =>
    new URL(alert.match(new RegExp(`${label}: (\\S+)`, 'm'))![1]!).pathname;
  await page.goto(linkIn('Not relevant'));
  await expect(page.getByText(title)).toBeVisible();
  await page.getByRole('button', { name: 'Value too low' }).click();
  await expectNoA11yViolations();
  await page.getByRole('button', { name: 'Save my answer' }).click();
  await expect(page.getByText('Thanks, you will see fewer tenders like this.')).toBeVisible();
  await page.getByRole('link', { name: 'Open the tender' }).click();
  await expect(page.getByRole('button', { name: 'Not relevant', pressed: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Value too low', pressed: true })).toBeVisible();

  await page.goto('/settings');
  const timing = page.getByRole('combobox', { name: 'When to send on Email' });
  const saved = page.waitForResponse((res) => res.request().method() === 'PATCH' && res.ok());
  await timing.selectOption('daily');
  await saved;
  await page.reload();
  await expect(timing).toHaveValue('daily');
  await expectNoA11yViolations();

  await page.goto(linkIn('Unsubscribe from Nivida alerts'));
  await page.getByRole('button', { name: 'Stop alerts on this email' }).click();
  await expect(page.getByText(/You won't get Nivida alerts on this email/)).toBeVisible();
  await page.goto('/settings');
  await expect(page.getByRole('switch').first()).not.toBeChecked();
});
