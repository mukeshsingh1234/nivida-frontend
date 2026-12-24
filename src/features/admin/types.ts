import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Admin API shapes, generated from the backend OpenAPI document (npm run gen:api). */
export type SourceStatus = Source['status'];
export type RunStatus = Schemas['RunStatus'];
export type Source = Schemas['Source'];
export type SourceList = Schemas['SourceList'];
export type CreateSourceInput = Schemas['CreateSourceInput'];
export type SourceType = CreateSourceInput['type'];
export type Run = Schemas['Run'];
export type RunsPage = Schemas['RunsPage'];
export type FailedJob = Schemas['FailedJob'];
export type ReplayResult = Schemas['ReplayResult'];
export type AdminMetrics = Schemas['AdminMetrics'];
