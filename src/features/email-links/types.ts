import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Shapes of the signed links in alert emails, generated from the backend OpenAPI document (npm run gen:api). */
export type FeedbackLinkInfo = Schemas['FeedbackLinkInfo'];
export type FeedbackLinkReason = Schemas['FeedbackReason'];
export type FeedbackLinkResult = Schemas['FeedbackLinkResult'];
export type UnsubscribeInfo = Schemas['UnsubscribeInfo'];
export type UnsubscribeScope = NonNullable<Schemas['UnsubscribeInput']['scope']>;
