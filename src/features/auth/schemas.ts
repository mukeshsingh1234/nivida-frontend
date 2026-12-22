import { z } from 'zod';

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
