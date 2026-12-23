import { z } from 'zod';

import { normalizeMobile } from '@/lib/mobile';

import type { BusinessProfile } from './types';

/** Mirrors the rules and messages of api-contracts.md (business profile and channels). */
export const AMOUNT_MESSAGE = 'Enter a number, for example 50000000.';
export const RANGE_MESSAGE = "Minimum value can't be more than maximum value.";
export const WHATSAPP_MESSAGE = 'Enter a valid WhatsApp number.';
export const EMAIL_MESSAGE = 'Enter a valid email address.';

/** "10,00,000" as 1000000; undefined for an empty box, NaN for anything but whole rupees. */
export function parseAmount(text: string): number | undefined {
  const digits = text.replace(/[,\s]/g, '');
  if (!digits) return undefined;
  const value = /^\d+$/.test(digits) ? Number(digits) : Number.NaN;
  return Number.isSafeInteger(value) ? value : Number.NaN;
}

const amount = z
  .string()
  .refine((text) => !Number.isNaN(parseAmount(text)), AMOUNT_MESSAGE)
  .transform(parseAmount);

export const businessProfileSchema = z
  .object({
    description: z
      .string()
      .trim()
      .min(50, 'Write at least 50 characters about your business.')
      .max(1000, 'Use at most 1000 characters.'),
    states: z.array(z.string()).min(1, 'Pick at least one state.'),
    types: z.array(z.enum(['tender', 'grant', 'auction', 'rfp'])).min(1, 'Pick at least one type.'),
    min_value: amount,
    max_value: amount,
  })
  .refine(
    ({ min_value, max_value }) =>
      // NaN (not a number) already has its own message, so only a real min > max fails here.
      !(min_value !== undefined && max_value !== undefined && min_value > max_value),
    { path: ['min_value'], message: RANGE_MESSAGE },
  );

export type BusinessProfileValues = z.input<typeof businessProfileSchema>;
export type BusinessProfileOutput = z.output<typeof businessProfileSchema>;

export const BUSINESS_PROFILE_DEFAULTS: BusinessProfileValues = {
  description: '',
  states: [],
  types: ['tender'],
  min_value: '',
  max_value: '',
};

/** A saved profile as the text and lists of the form. */
export const toProfileValues = (profile: BusinessProfile): BusinessProfileValues => ({
  description: profile.description,
  states: profile.states,
  types: profile.types,
  min_value: profile.min_value?.toString() ?? '',
  max_value: profile.max_value?.toString() ?? '',
});

export const channelSchema = z
  .object({ type: z.enum(['whatsapp', 'email']), address: z.string().trim() })
  .transform(({ type, address }, ctx) => {
    if (type === 'whatsapp') {
      const mobile = normalizeMobile(address);
      if (mobile) return { type, address: mobile };
      ctx.addIssue({ code: 'custom', path: ['address'], message: WHATSAPP_MESSAGE });
      return z.NEVER;
    }
    const email = z.email().max(254).safeParse(address.toLowerCase());
    if (email.success) return { type, address: email.data };
    ctx.addIssue({ code: 'custom', path: ['address'], message: EMAIL_MESSAGE });
    return z.NEVER;
  });

export type ChannelValues = z.input<typeof channelSchema>;
export type ChannelOutput = z.output<typeof channelSchema>;
