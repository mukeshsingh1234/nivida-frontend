import { DocumentsList } from '@/components/molecules/DocumentsList';
import { TenderDetail, type TenderDetailData } from '@/components/molecules/TenderDetail';
import { VersionTimeline } from '@/components/molecules/VersionTimeline';

import { Section } from './Section';

/** Development-only preview of the Phase 3 molecules, with the example tender of api-contracts.md. */

const NOW = new Date('2026-12-22T06:00:00Z');

const TENDER: TenderDetailData = {
  id: 90412,
  title: 'Construction of RCC road with side drains, Vikasnagar to Kalsi',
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
  documents: [
    { name: 'NIT.pdf', url: 'https://uktenders.gov.in/nit.pdf', protection: 'readable' },
    { name: 'BOQ.xls', url: 'https://uktenders.gov.in/boq.xls', protection: 'protected' },
    { name: 'Drawings.pdf', url: 'https://uktenders.gov.in/dwg.pdf', protection: 'login_required' },
    { name: 'Corrigendum.pdf', url: 'https://uktenders.gov.in/c1.pdf', protection: 'failed' },
  ],
  sources: [{ portal: 'uktenders.gov.in', url: 'https://uktenders.gov.in/t/90412' }],
  amendments: [
    { at: '2026-12-20T09:00:00Z', change: 'BOQ corrected for item 4' },
    { at: '2026-12-28T09:00:00Z', change: 'Closing date moved to 6 Jan' },
  ],
};

export function TenderPreview() {
  return (
    <>
      <Section title="TenderDetail">
        <TenderDetail tender={TENDER} now={NOW} />
      </Section>
      <Section title="DocumentsList and VersionTimeline, empty">
        <DocumentsList documents={[]} />
        <VersionTimeline amendments={[]} />
      </Section>
    </>
  );
}
