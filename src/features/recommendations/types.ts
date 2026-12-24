import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** GET /recommendations, generated from the backend OpenAPI document (npm run gen:api). */
export type Recommendation = Schemas['Recommendation'];
export type RecommendationsPage = Schemas['RecommendationsPage'];

/** The filters of the query, with the names the API uses. */
export interface RecommendationFilters {
  state?: string;
  min_value?: number;
  max_value?: number;
  closing_within_days?: number;
  /** The saved tenders instead of the feed. Not a filter of the dashboard URL. */
  saved?: true;
}
