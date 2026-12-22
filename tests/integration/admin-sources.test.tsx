import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import SourcesPage from '@/app/(admin)/admin/sources/page';
import { QueryProvider } from '@/lib/QueryProvider';

import { apiUrl } from '../mocks/api';
import { adminFixtures, errorBody, errors } from '../mocks/fixtures';
import { server } from '../mocks/server';

function renderPage() {
  render(
    <QueryProvider>
      <SourcesPage />
    </QueryProvider>,
  );
  return userEvent.setup();
}

async function openForm(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByRole('link', { name: 'uktenders' });
  await user.click(screen.getByRole('button', { name: 'Add source' }));
  return screen.getByRole('region', { name: 'Add a source' });
}

async function fillForm(user: ReturnType<typeof userEvent.setup>, settings = '') {
  await user.type(screen.getByRole('textbox', { name: 'Name' }), 'cppp');
  await user.type(screen.getByRole('textbox', { name: 'Base URL' }), 'https://eprocure.gov.in');
  await user.type(screen.getByRole('textbox', { name: 'Schedule' }), '30 */3 * * *');
  if (settings) {
    await user.click(screen.getByRole('textbox', { name: 'Settings' }));
    await user.paste(settings);
  }
}

describe('Admin sources page', () => {
  it('shows skeletons, then the sources with their health', async () => {
    renderPage();
    expect(screen.getByRole('table', { name: 'Portal sources' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    const link = await screen.findByRole('link', { name: 'uktenders' });
    expect(link).toHaveAttribute('href', '/admin/sources/3/runs');
    expect(screen.getByRole('heading', { level: 1, name: 'Sources' })).toBeInTheDocument();
    expect(screen.getByText('41 found, 6 new')).toBeInTheDocument();
  });

  it('explains an empty list and opens the form from it', async () => {
    server.use(http.get(apiUrl('/admin/sources'), () => HttpResponse.json({ items: [] })));
    const user = renderPage();
    expect(await screen.findByRole('heading', { name: 'No sources yet' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add a source' }));
    expect(screen.getByRole('region', { name: 'Add a source' })).toBeInTheDocument();
    // The empty state no longer offers the same action while the form is open.
    expect(screen.queryByRole('button', { name: 'Add a source' })).toBeNull();
  });

  it('shows a load error with Try again', async () => {
    let calls = 0;
    server.use(
      http.get(apiUrl('/admin/sources'), () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(errors.forbidden, { status: 403 })
          : HttpResponse.json({ items: [adminFixtures.uktenders] });
      }),
    );
    const user = renderPage();
    expect(await screen.findByText("You don't have access to this page.")).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'uktenders' })).toBeInTheDocument();
  });

  it('adds a source and shows a toast', async () => {
    let body: unknown;
    server.use(
      http.post(apiUrl('/admin/sources'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          { ...adminFixtures.uktenders, id: 9, name: 'cppp' },
          { status: 201 },
        );
      }),
    );
    const user = renderPage();
    await openForm(user);
    await fillForm(user, '{ "list_selector": "table.list tr" }');
    await user.click(screen.getByRole('button', { name: 'Add source' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Source added: cppp.');
    expect(screen.queryByRole('region', { name: 'Add a source' })).toBeNull();
    expect(body).toEqual({
      name: 'cppp',
      type: 'website',
      base_url: 'https://eprocure.gov.in',
      schedule: '30 */3 * * *',
      settings: { list_selector: 'table.list tr' },
    });
  });

  it('changes the settings help with the type', async () => {
    const user = renderPage();
    await openForm(user);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Type' }), 'api_json');
    expect(screen.getByRole('textbox', { name: 'Settings' })).toHaveAccessibleDescription(
      /JSON paths of the field map/,
    );
  });

  it('checks the form before sending it', async () => {
    let posted = false;
    server.use(
      http.post(apiUrl('/admin/sources'), () => {
        posted = true;
        return HttpResponse.json(adminFixtures.uktenders, { status: 201 });
      }),
    );
    const user = renderPage();
    await openForm(user);
    await user.type(screen.getByRole('textbox', { name: 'Schedule' }), 'every hour');
    await user.click(screen.getByRole('textbox', { name: 'Settings' }));
    await user.paste('[1]');
    await user.click(screen.getByRole('button', { name: 'Add source' }));

    expect(await screen.findByText('Enter a source name.')).toBeInTheDocument();
    expect(screen.getByText('base_url must be an http or https URL.')).toBeInTheDocument();
    expect(screen.getByText('schedule must be a valid cron expression.')).toBeInTheDocument();
    expect(
      screen.getByText('Settings must be a JSON object, for example { "pages": 3 }.'),
    ).toBeInTheDocument();
    expect(posted).toBe(false);
  });

  it('shows SOURCE_NAME_TAKEN under Name and a 422 under its field', async () => {
    server.use(
      http.post(apiUrl('/admin/sources'), () =>
        HttpResponse.json(errors.sourceNameTaken, { status: 409 }),
      ),
    );
    const user = renderPage();
    await openForm(user);
    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Add source' }));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAccessibleDescription(
        'A source with this name already exists.',
      ),
    );

    server.use(
      http.post(apiUrl('/admin/sources'), () =>
        HttpResponse.json(
          errorBody('VALIDATION_ERROR', 'Some fields are not valid.', [
            { field: 'schedule', message: 'schedule must be a valid cron expression.' },
          ]),
          { status: 422 },
        ),
      ),
    );
    await user.click(screen.getByRole('button', { name: 'Add source' }));
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Schedule' })).toHaveAccessibleDescription(
        'schedule must be a valid cron expression.',
      ),
    );
  });

  it('shows other backend errors above the form, and Cancel clears them', async () => {
    server.use(
      http.post(apiUrl('/admin/sources'), () =>
        HttpResponse.json(errors.internal, { status: 500 }),
      ),
    );
    const user = renderPage();
    const form = await openForm(user);
    await fillForm(user);
    await user.click(within(form).getByRole('button', { name: 'Add source' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent(
      'Something went wrong on our side. Please try again in a few minutes.',
    );
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Add source' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('');
  });

  it('pauses a source and says so', async () => {
    let body: unknown;
    // The backend keeps the new status, so the reloaded list shows it too.
    let status = 'active';
    server.use(
      http.get(apiUrl('/admin/sources'), () =>
        HttpResponse.json({ items: [{ ...adminFixtures.uktenders, status }] }),
      ),
      http.patch(apiUrl('/admin/sources/3'), async ({ request }) => {
        body = await request.json();
        status = 'paused';
        return HttpResponse.json({ ...adminFixtures.uktenders, status, next_run_at: null });
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Pause uktenders' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Paused uktenders.');
    expect(body).toEqual({ status: 'paused' });
    expect(screen.getByRole('button', { name: 'Resume uktenders' })).toBeInTheDocument();
  });

  it('resumes a paused source', async () => {
    server.use(
      http.get(apiUrl('/admin/sources'), () =>
        HttpResponse.json({ items: [{ ...adminFixtures.uktenders, status: 'paused' }] }),
      ),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Resume uktenders' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Resumed uktenders.');
  });

  it('shows a failed pause in a toast with Retry', async () => {
    let calls = 0;
    server.use(
      http.patch(apiUrl('/admin/sources/3'), () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(errors.internal, { status: 500 })
          : HttpResponse.json({ ...adminFixtures.uktenders, status: 'paused' });
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Pause uktenders' }));
    const toast = await screen.findByRole('alert');
    expect(toast).toHaveTextContent('Something went wrong on our side.');
    await user.click(within(toast).getByRole('button', { name: 'Retry' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Paused uktenders.');
    expect(calls).toBe(2);
  });
});
