/**
 * Business profile and channel shapes, written by hand from nivida-backend/docs/api-contracts.md
 * (Accounts) until lib/api-types.ts is generated from the backend OpenAPI file.
 */

export type OpportunityType = 'tender' | 'grant' | 'auction' | 'rfp';

/** PUT /me/business_profile */
export interface BusinessProfileInput {
  description: string;
  states: string[];
  min_value?: number;
  max_value?: number;
  types: OpportunityType[];
}

export interface BusinessProfile {
  description: string;
  states: string[];
  min_value: number | null;
  max_value: number | null;
  types: OpportunityType[];
  updated_at: string;
}

export type ChannelType = 'whatsapp' | 'email';

/** One item of GET /me/channels */
export interface Channel {
  id: number;
  type: ChannelType;
  address: string;
  verified: boolean;
  enabled: boolean;
}

/** POST /me/channels */
export interface AddChannelInput {
  type: ChannelType;
  address: string;
}

export interface AddChannelResult {
  id: number;
  type: ChannelType;
  verified: boolean;
  enabled: boolean;
}

/** PATCH /me/channels/{id} */
export interface SetChannelEnabledInput {
  id: number;
  enabled: boolean;
}

/** POST /me/channels/{id}/verify */
export interface VerifyChannelResult {
  id: number;
  verified: boolean;
  enabled: boolean;
}
