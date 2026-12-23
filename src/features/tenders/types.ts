/**
 * Tender types, written by hand from nivida-backend/docs/api-contracts.md (GET /tenders/{id})
 * until lib/api-types.ts is generated from the backend OpenAPI file. Fields the contract does not
 * promise are nullable (frontend-lld.md, section 4, "Changes asked of the backend API").
 */

/** tender_status (architecture.md). */
export type TenderStatus =
  'received' | 'open' | 'amended' | 'closed' | 'cancelled' | 'awarded' | 'failed';

/** protection_status of a tender document (architecture.md, tender_documents). */
export type DocumentProtection =
  'readable' | 'protected' | 'password_supplied' | 'login_required' | 'failed';

export interface Tender {
  id: number;
  title: string;
  nit_number: string | null;
  department: string | null;
  state: string | null;
  value: number | null;
  emd: number | null;
  tender_fee: number | null;
  published_at: string | null;
  closing_at: string | null;
  bid_opening_at: string | null;
  completion_period_days: number | null;
  status: TenderStatus;
  summary: string | null;
  eligibility: string[];
  notable_points: { title: string; detail: string; page: number | null }[];
  other_facts: { label: string; value: string; page: number | null }[];
  /** Fields the AI was less than 70 percent sure of. */
  low_confidence_fields: string[];
  documents: { name: string; url: string; protection: DocumentProtection }[];
  sources: { portal: string; url: string }[];
  amendments: { at: string; change: string }[];
  saved: boolean;
  /** The user's latest answer, or null. */
  feedback: {
    relevant: boolean;
    reason: 'wrong_area' | 'wrong_work' | 'too_big' | 'too_small' | 'other' | null;
  } | null;
}
