import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Business profile and channel shapes, generated from the backend OpenAPI document (npm run gen:api). */
export type OpportunityType = Schemas['OpportunityType'];
export type BusinessProfileInput = Schemas['BusinessProfileInput'];
export type BusinessProfile = Schemas['BusinessProfile'];
export type ChannelType = Schemas['ChannelType'];
export type Channel = Schemas['Channel'];
/** The answer of a change: a channel without its address. */
export type ChannelState = Schemas['ChannelState'];
export type AddChannelInput = Schemas['AddChannelInput'];
export type AddChannelResult = Schemas['ChannelAdded'];
export type VerifyChannelResult = Schemas['ChannelVerified'];

export type AlertTiming = Schemas['AlertTiming'];

/** PATCH /me/channels/{id}: on or off, and when alerts come. The id goes in the path. */
export type ChannelChange = Schemas['UpdateChannelInput'];
export type UpdateChannelInput = ChannelChange & { id: number };
