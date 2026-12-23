/** GET /recommendations, written by hand from nivida-backend/docs/api-contracts.md. */
export interface Recommendation {
  tender_id: number;
  title: string;
  department: string | null;
  state: string | null;
  value: number | null;
  closing_at: string | null;
  /** Only open and amended tenders are returned. */
  status: 'open' | 'amended';
  /** 0 to 1, best first. */
  score: number;
  reasons: string[];
  saved: boolean;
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
}
