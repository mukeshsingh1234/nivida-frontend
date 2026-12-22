import { execFileSync } from 'node:child_process';

import { expect, type APIRequestContext, type Page } from '@playwright/test';

/**
 * Helpers for e2e tests that need a signed-in user. They run against the backend docker stack
 * (frontend-lld.md, section 7): the OTP is read from Mailpit, and an admin is made with SQL
 * through docker compose, because the backend sets admins by hand for now (frontend-lld.md, section 8).
 */
const MAILPIT_URL = process.env.MAILPIT_URL ?? 'http://localhost:8025';
const BACKEND_DIR = process.env.BACKEND_DIR ?? '../nivida-backend';

/** Waits for the newest email to `to` in Mailpit and returns the 6-digit code in it. */
export async function otpFromMailpit(
  request: APIRequestContext,
  to: string,
  after = 0,
): Promise<string> {
  let code: string | undefined;
  await expect
    .poll(
      async () => {
        const search = await request.get(`${MAILPIT_URL}/api/v1/search`, {
          params: { query: `to:"${to}"`, limit: 1 },
        });
        const { messages } = (await search.json()) as {
          messages: { ID: string; Created: string }[];
        };
        const latest = messages[0];
        if (!latest || Date.parse(latest.Created) < after) return undefined;
        const message = await request.get(`${MAILPIT_URL}/api/v1/message/${latest.ID}`);
        const { Text } = (await message.json()) as { Text: string };
        code = Text.match(/\b\d{6}\b/)?.[0];
        return code;
      },
      { message: `no OTP email for ${to} in Mailpit`, timeout: 15_000 },
    )
    .toMatch(/^\d{6}$/);
  return code!;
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

/** Gives an existing user the admin role in the backend database (docker compose postgres). */
export function makeAdmin(email: string): void {
  if (!/^[\w.+-]+@[\w.-]+$/.test(email)) throw new Error(`Unexpected email: ${email}`);
  execFileSync(
    'docker',
    [
      'compose',
      'exec',
      '-T',
      'postgres',
      'psql',
      '-U',
      'nivida',
      '-d',
      'nivida',
      '-v',
      'ON_ERROR_STOP=1',
      '-c',
      `UPDATE users SET role = 'admin' WHERE email = '${email}'`,
    ],
    { cwd: BACKEND_DIR, stdio: 'pipe' },
  );
}
