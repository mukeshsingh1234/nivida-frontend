import { z } from 'zod';

import { normalizeMobile } from '@/lib/mobile';

/** Mirrors otpRequestSchema and otpVerifySchema in the backend, with the same messages. */
export const EMAIL_MESSAGE = 'Enter a valid email address.';
export const CODE_MESSAGE = 'The code must be 6 digits.';

const email = z.string().trim().toLowerCase().pipe(z.email(EMAIL_MESSAGE).max(254, EMAIL_MESSAGE));

export const emailStepSchema = z.object({ email });

export const codeStepSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, CODE_MESSAGE),
});

export type EmailStepValues = z.infer<typeof emailStepSchema>;
export type CodeStepValues = z.infer<typeof codeStepSchema>;

export const MOBILE_MESSAGE = 'Enter a 10-digit mobile number.';

/** PATCH /me: an empty box clears the field. */
export const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .max(100, 'Name can be at most 100 characters.')
    .transform((text) => text || null),
  phone: z
    .string()
    .trim()
    .refine((text) => !text || normalizeMobile(text), MOBILE_MESSAGE)
    .transform((text) => normalizeMobile(text) ?? null),
});

export type AccountValues = z.input<typeof accountSchema>;
export type AccountOutput = z.output<typeof accountSchema>;
