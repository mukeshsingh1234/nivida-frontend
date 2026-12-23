import { expect, test } from './fixtures';
import { runSql, signIn } from './helpers/auth';

/** Phase 6 e2e (frontend-lld.md, section 8): an admin reads the metrics and replays a failed job. */
test('an admin replays a failed job and reads the metrics', async ({
  page,
  request,
  expectNoA11yViolations,
}, testInfo) => {
  test.setTimeout(90_000);
  const run = `${testInfo.project.name}-${Date.now()}`;
  const email = `e2e-ops-${run}@example.com`;
  // An admin before the first sign-in: one code is enough (the backend allows 20 an hour).
  runSql(`INSERT INTO users (email, role) VALUES ('${email}', 'admin')`);
  await signIn(page, request, email);

  // A topic without a consumer: the replayed job waits, so the test can look at it.
  const topic = `e2e.${run}`;
  const id = runSql(
    `INSERT INTO queue_jobs (topic, payload, status, attempts, last_error)
     VALUES ('${topic}', '{"correlation_id":"e2e"}', 'dead', 5, 'made by a test') RETURNING id`,
  );
  await page.goto('/admin/metrics');
  await expect(page.getByText('Not measured')).toBeVisible();
  await expectNoA11yViolations();

  await page.goto('/admin/dlq');
  const row = page.getByRole('row').filter({ hasText: topic });
  await expect(row).toContainText('made by a test');
  await expectNoA11yViolations();
  await row.getByRole('button', { name: /^Replay/ }).click();
  await expect(row).toBeHidden();
  expect(runSql(`DELETE FROM queue_jobs WHERE id = ${id} RETURNING status`)).toBe('pending');
});
