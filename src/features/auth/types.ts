import type { components } from '@/lib/api-types';

type Schemas = components['schemas'];

/** Auth API shapes, generated from the backend OpenAPI document (npm run gen:api). */
export type UserRole = Schemas['UserRole'];
export type OtpRequestInput = Schemas['OtpRequestInput'];
export type OtpRequestResult = Schemas['OtpRequestResult'];
export type OtpVerifyInput = Schemas['OtpVerifyInput'];
export type OtpVerifyResult = Schemas['OtpVerifyResult'];
export type UpdateMeInput = Schemas['UpdateMeInput'];
export type Me = Schemas['Me'];
