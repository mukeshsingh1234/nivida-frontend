import { execFileSync } from 'node:child_process';

import { expect, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Helpers for e2e tests that need a signed-in user. They run against the backend docker stack
 * (frontend-lld.md, section 7): the OTP is read from Mailpit, and an admin is made with SQL
 * through docker compose, because the backend sets admins by hand for now (frontend-lld.md, section 8).
 */
const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8025';
const BACKEND_DIR = process.env.BACKEND_DIR ?? '../nivida-backend';

/** Waits for an email to `to` in which `find` finds something, newest first. */
async function waitForMail(
  request: APIRequestContext,
  to: string,
  after: number,
  find: (text: string) => string | undefined,
  missing: string,
): Promise<string> {
  let found: string | undefined;
  await expect
    .poll(
      async () => {
        const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `to:"${to}"`, limit: 5 },
        });
        const { messages } = (await search.json()) as {
          messages: { ID: string; Created: string }[];
        };
        for (const { ID } of messages.filter(({ Created }) => Date.parse(Created) >= after)) {
          const message = await request.get(`${MAILPIT_URL}/api/v1/message/${ID}`);
          found = find(((await message.json()) as { Text: string }).Text);
          if (found) break;
        }
        return found;
      },
      { message: missing, timeout: 30_000 },
    )
    .toBeTruthy();
  return found!;
}

/** The text of the alert email about a tender. */
export function alertFromMailpit(request: APIRequestContext, to: string, title: string) {
  return waitForMail(
    request,
    to,
    0,
    (text) => (text.includes(title) ? text : undefined),
    `no alert about ${title} for ${to} in Mailpit`,
  );
}

/** Waits for the newest email to `to` in Mailpit and returns the 6-digit code in it. */
export async function otpFromMailpit(
  request: APIRequestContext,
  to: string,
  after = 0,
): Promise<string> {
  return waitForMail(
    request,
    to,
    after,
    (text) => text.match(/\b\d{6}\b/)?.[0],
    `no OTP email for ${to} in Mailpit`,
  );
}

/** Signs in on /login with an email OTP. Leaves the page wherever the app sends it next. */
export async function signIn(
  page: Page,
  request: APIRequestContext,
  email: string,
  path = '/login',
) {
  await page.goto(path);
  const sentAfter = Date.now() - 1_000;
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('button', { name: 'Send code' }).click();
  const codeField = page.getByRole('textbox', { name: '6-digit code' });
  await expect(codeField).toBeVisible();
  await codeField.fill(await otpFromMailpit(request, email, sentAfter));
  await page.getByRole('button', { name: 'Sign in' }).click();
  // The dev server compiles a page on its first visit, which can take longer than 5 seconds.
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

/** Runs SQL in the backend database (docker compose postgres). Only for values made by a test. */
export function runSql(sql: string): string {
  return execFileSync(
    'docker',
    [
      ...['compose', 'exec', '-T', 'postgres', 'psql', '-U', 'nivida'],
      ...['-d', process.env.BACKEND_DB ?? 'nivida', '-v', 'ON_ERROR_STOP=1', '-qtAc', sql],
    ],
    { cwd: BACKEND_DIR, stdio: 'pipe', encoding: 'utf8' },
  ).trim();
}

/** Gives an existing user the admin role in the backend database. */
export function makeAdmin(email: string): void {
  if (!/^[\w.+-]+@[\w.-]+$/.test(email)) throw new Error(`Unexpected email: ${email}`);
  runSql(`UPDATE users SET role = 'admin' WHERE email = '${email}'`);
}
