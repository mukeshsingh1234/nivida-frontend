import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TenderDetail, VERIFY_NOTE, type TenderDetailData } from './TenderDetail';

const NOW = new Date('2026-12-22T06:00:00Z');

/** The example of GET /tenders/{id} in api-contracts.md. */
const tender: TenderDetailData = {
  id: 90412,
  title: 'Construction of RCC road, Vikasnagar to Kalsi',
  nit_number: 'PWD/VKN/2026-27/114',
  department: 'PWD Uttarakhand',
  state: 'UK',
  value: 2450000,
  emd: 49000,
  published_at: '2026-12-17T05:00:00Z',
  closing_at: '2027-01-06T11:00:00Z',
  status: 'open',
  tender_fee: 1000,
  completion_period_days: 180,
  bid_opening_at: '2027-01-07T06:00:00Z',
  summary: 'RCC road with side drains on the Vikasnagar to Kalsi stretch.',
  eligibility: ['Class C or above', '3 similar works in 5 years'],
  notable_points: [
    {
      title: 'Site visit is mandatory',
      detail: 'Bids without a site visit certificate from the AE are rejected.',
      page: 4,
    },
  ],
  other_facts: [{ label: 'Defect liability period', value: '3 years', page: 9 }],
  low_confidence_fields: ['completion_period_days'],
  documents: [{ name: 'NIT.pdf', url: 'https://uktenders.gov.in/nit.pdf', protection: 'readable' }],
  sources: [{ portal: 'uktenders.gov.in', url: 'https://uktenders.gov.in/t/90412' }],
  amendments: [{ at: '2026-12-28T09:00:00Z', change: 'closing date moved to 6 Jan' }],
};

function fact(label: string) {
  const term = screen.getAllByRole('term').find((dt) => dt.textContent?.startsWith(label));
  if (!term) throw new Error(`no fact ${label}`);
  return { term, value: term.nextElementSibling as HTMLElement };
}

describe('TenderDetail', () => {
  it('shows the title, meta line and key facts in Indian formats', () => {
    render(<TenderDetail tender={tender} now={NOW} />);
    expect(screen.getByRole('heading', { level: 1, name: tender.title })).toBeInTheDocument();
    expect(screen.getByText('PWD/VKN/2026-27/114')).toHaveClass('font-mono');
    expect(screen.getByText(/PWD Uttarakhand · UK/)).toBeInTheDocument();
    expect(fact('Value').value).toHaveTextContent('Rs 24.50 lakh');
    expect(fact('EMD').value).toHaveTextContent('Rs 49,000');
    expect(fact('Tender fee').value).toHaveTextContent('Rs 1,000');
    expect(fact('Closes').value).toHaveTextContent('6 Jan 2027, 4:30 pm');
    expect(fact('Closes').value).toHaveTextContent('Closes in 15 days');
    expect(fact('Bid opening').value).toHaveTextContent('7 Jan 2027, 11:30 am');
    expect(fact('Published').value).toHaveTextContent('17 Dec 2026');
    expect(fact('Completion period').value).toHaveTextContent('180 days');
  });

  it('marks low-confidence fields with Verify and explains it once', () => {
    render(
      <TenderDetail
        tender={{ ...tender, low_confidence_fields: ['value', 'summary'] }}
        now={NOW}
      />,
    );
    expect(screen.getByText(VERIFY_NOTE)).toBeInTheDocument();
    expect(within(fact('Value').value).getByText('Verify')).toBeInTheDocument();
    expect(within(fact('EMD').value).queryByText('Verify')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Summary/ })).toHaveTextContent('Verify');
    expect(screen.getAllByText('Verify')).toHaveLength(2);
  });

  it('shows no Verify note when the AI was sure of everything', () => {
    render(<TenderDetail tender={{ ...tender, low_confidence_fields: [] }} now={NOW} />);
    expect(screen.queryByText(VERIFY_NOTE)).not.toBeInTheDocument();
    expect(screen.queryByText('Verify')).not.toBeInTheDocument();
  });

  it('shows the amended state: badge and the change in the timeline', () => {
    render(<TenderDetail tender={tender} now={NOW} />);
    expect(screen.getByText('Amended')).toBeInTheDocument();
    const changes = screen.getByRole('heading', { name: 'Changes' }).parentElement!;
    expect(within(changes).getByText('closing date moved to 6 Jan')).toBeInTheDocument();
  });

  it('shows the locked state when a document is protected or login-only', () => {
    render(
      <TenderDetail
        tender={{
          ...tender,
          documents: [
            {
              name: 'BOQ.pdf',
              url: 'https://uktenders.gov.in/boq.pdf',
              protection: 'login_required',
            },
          ],
        }}
        now={NOW}
      />,
    );
    expect(screen.getByText('Documents locked')).toBeInTheDocument();
    expect(screen.getByText('Login needed')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open BOQ\.pdf on uktenders\.gov\.in/ }),
    ).toBeInTheDocument();
  });

  it('shows no Amended or Documents locked badge for a plain open tender', () => {
    render(<TenderDetail tender={{ ...tender, amendments: [] }} now={NOW} />);
    expect(screen.queryByText('Amended')).not.toBeInTheDocument();
    expect(screen.queryByText('Documents locked')).not.toBeInTheDocument();
    expect(screen.getByText('No changes since it was published.')).toBeInTheDocument();
  });

  it.each([
    ['cancelled', 'Cancelled'],
    ['closed', 'Closed'],
    ['awarded', 'Awarded'],
  ] as const)('shows the %s status as a badge', (status, label) => {
    render(<TenderDetail tender={{ ...tender, status }} now={NOW} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('shows the AI sections with page numbers and the source portals', () => {
    render(<TenderDetail tender={tender} now={NOW} />);
    expect(screen.getByRole('heading', { name: 'Summary' })).toBeInTheDocument();
    expect(screen.getByText('Site visit is mandatory')).toBeInTheDocument();
    expect(screen.getByText('Page 4')).toBeInTheDocument();
    expect(screen.getByText('Class C or above')).toBeInTheDocument();
    expect(screen.getByText('Defect liability period')).toBeInTheDocument();
    expect(screen.getByText('Page 9')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^uktenders\.gov\.in/ })).toHaveAttribute(
      'href',
      'https://uktenders.gov.in/t/90412',
    );
  });

  it('leaves out empty AI sections and shows "Not stated" for missing values', () => {
    render(
      <TenderDetail
        tender={{
          ...tender,
          department: null,
          state: null,
          nit_number: null,
          value: null,
          emd: null,
          tender_fee: null,
          closing_at: null,
          bid_opening_at: null,
          published_at: null,
          completion_period_days: null,
          summary: null,
          eligibility: [],
          notable_points: [{ title: 'No page', detail: 'Detail', page: null }],
          other_facts: [],
          sources: [],
          documents: [],
        }}
        now={NOW}
      />,
    );
    expect(screen.getAllByText('Not stated')).toHaveLength(8);
    expect(screen.queryByRole('heading', { name: 'Eligibility' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'More details' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Published on' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Page/)).not.toBeInTheDocument();
    expect(screen.getByText('No documents were published with this tender.')).toBeInTheDocument();
  });

  it('hides Worth knowing when there are no notable points, and says "1 day"', () => {
    render(
      <TenderDetail
        tender={{ ...tender, notable_points: [], completion_period_days: 1 }}
        now={NOW}
      />,
    );
    expect(screen.queryByRole('heading', { name: 'Worth knowing' })).not.toBeInTheDocument();
    expect(fact('Completion period').value).toHaveTextContent(/^1 dayVerify$/);
  });
});
