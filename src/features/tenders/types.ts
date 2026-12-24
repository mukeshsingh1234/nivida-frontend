import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Tender shapes, generated from the backend OpenAPI document (npm run gen:api). */
export type TenderStatus = Schemas['TenderStatus'];
export type DocumentProtection = Schemas['DocumentProtection'];
export type Tender = Schemas['Tender'];
