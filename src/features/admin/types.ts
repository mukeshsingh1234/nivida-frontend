/**
 * Admin API shapes from nivida-backend/docs/api-contracts.md (Admin).
 * src/lib/api-types.ts is still a placeholder until the backend publishes its OpenAPI file;
 * replace these with the generated types once `npm run gen:api` can run.
 */

export type SourceType = 'website' | 'api_json';
export type SourceStatus = 'active' | 'paused';
export type RunStatus = 'ok' | 'failed' | 'blocked' | 'layout_changed';

/** GET /admin/sources item, and the body of POST and PATCH responses. */
export interface Source {
  id: number;
  name: string;
  type: SourceType;
  base_url: string;
  schedule: string;
  settings: Record<string, unknown>;
  status: SourceStatus;
  /** null while paused. */
  next_run_at: string | null;
  /** null before the first successful run. */
  last_success_at: string | null;
  /** null before the first run. */
  last_run: { status: RunStatus; found: number; new: number } | null;
}

export interface SourceList {
  items: Source[];
}

/** POST /admin/sources */
export interface CreateSourceInput {
  name: string;
  type: SourceType;
  base_url: string;
  schedule: string;
  settings: Record<string, unknown>;
}

/** GET /admin/sources/{id}/runs item. */
export interface Run {
  id: number;
  started_at: string;
  finished_at: string;
  status: RunStatus;
  detail: string | null;
  found: number;
  new: number;
  error: string | null;
}

export interface RunsPage {
  items: Run[];
  next_cursor: string | null;
}

/** GET /admin/dlq item: a job that failed every try. */
export interface FailedJob {
  id: number;
  topic: string;
  attempts: number;
  last_error: string | null;
  failed_at: string;
}

/** POST /admin/dlq/{id}/replay */
export interface ReplayResult {
  id: number;
  status: 'pending';
}

/** GET /admin/metrics */
export interface AdminMetrics {
  users: number;
  alerts_sent_24h: number;
  /** 0 to 1. */
  alert_failure_rate_24h: number;
  queue_pending: number;
  dead_jobs: number;
  /** Names of sources. */
  sources_failing: string[];
  /** null until the backend stores the cost per day. */
  ai_cost_today_rupees: number | null;
}
