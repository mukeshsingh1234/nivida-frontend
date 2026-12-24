import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Business profile and channel shapes, generated from the backend OpenAPI document (npm run gen:api). */
export type OpportunityType = Schemas['OpportunityType'];
export type BusinessProfileInput = Schemas['BusinessProfileInput'];
export type BusinessProfile = Schemas['BusinessProfile'];
export type ChannelType = Schemas['ChannelType'];
export type Channel = Schemas['Channel'];
export type AddChannelInput = Schemas['AddChannelInput'];
export type AddChannelResult = Schemas['ChannelAdded'];
export type VerifyChannelResult = Schemas['ChannelVerified'];

/** PATCH /me/channels/{id}: the id goes in the path. */
export type SetChannelEnabledInput = Schemas['UpdateChannelInput'] & { id: number };
