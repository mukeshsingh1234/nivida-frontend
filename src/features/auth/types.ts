/**
 * Auth API shapes from nivida-backend/docs/api-contracts.md (Accounts).
 * The backend does not publish its OpenAPI file yet, so src/lib/api-types.ts is still a
 * placeholder. Replace these with the generated types once `npm run gen:api` can run.
 */

export type UserRole = 'user' | 'admin';

/** POST /auth/otp/request */
export interface OtpRequestInput {
  email: string;
}

export interface OtpRequestResult {
  message: string;
  /** Seconds until the code expires (600). */
  expires_in: number;
}

/** POST /auth/otp/verify */
export interface OtpVerifyInput {
  email: string;
  code: string;
}

export interface OtpVerifyResult {
  user: { id: number; email: string; name: string | null; role: UserRole };
  /** First successful login: the app opens onboarding. */
  is_new: boolean;
}

/** PATCH /me; null clears a field. */
export interface UpdateMeInput {
  name: string | null;
  phone: string | null;
}

/** GET /me */
export interface Me {
  id: number;
  email: string;
  name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
}
