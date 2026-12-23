/** GET /recommendations, written by hand from nivida-backend/docs/api-contracts.md. */
export interface Recommendation {
  tender_id: number;
  title: string;
  department: string | null;
  state: string | null;
  value: number | null;
  closing_at: string | null;
  /** Open or amended in the feed; a saved tender can have any status. */
  status: 'received' | 'open' | 'amended' | 'closed' | 'cancelled' | 'awarded' | 'failed';
  /** 0 to 1, best first. */
  score: number;
  reasons: string[];
  /** A document of the tender can only be opened on the portal. */
  documents_locked: boolean;
  saved: boolean;
  /** The user's latest answer, or null. */
  feedback: {
    relevant: boolean;
    reason: 'wrong_area' | 'wrong_work' | 'too_big' | 'too_small' | 'other' | null;
  } | null;
}

export interface RecommendationsPage {
  items: Recommendation[];
  next_cursor: string | null;
}

/** The filters of the query, with the names the API uses. */
export interface RecommendationFilters {
  state?: string;
  min_value?: number;
  max_value?: number;
  closing_within_days?: number;
  /** The saved tenders instead of the feed. Not a filter of the dashboard URL. */
  saved?: true;
}
