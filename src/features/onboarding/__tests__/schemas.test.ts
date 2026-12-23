import { describe, expect, it } from 'vitest';

import { normalizeMobile } from '@/lib/mobile';

import {
  AMOUNT_MESSAGE,
  businessProfileSchema,
  channelSchema,
  EMAIL_MESSAGE,
  parseAmount,
  RANGE_MESSAGE,
  WHATSAPP_MESSAGE,
} from '../schemas';

const valid = {
  description: 'We are a Class A civil contractor in Dehradun doing road and building work.',
  states: ['UK'],
  types: ['tender' as const],
  min_value: '10,00,000',
  max_value: '',
};
const messages = (input: unknown) =>
  businessProfileSchema.safeParse(input).error?.issues.map((i) => [i.path[0], i.message]) ?? [];

describe('parseAmount', () => {
  it('reads whole rupees with or without commas', () => {
    expect(parseAmount('10,00,000')).toBe(1_000_000);
    expect(parseAmount(' ')).toBeUndefined();
    expect(parseAmount('5 crore')).toBeNaN();
    expect(parseAmount('-5')).toBeNaN();
    expect(parseAmount('9'.repeat(20))).toBeNaN();
  });
});

describe('businessProfileSchema', () => {
  it('gives the body the API takes', () => {
    expect(businessProfileSchema.parse(valid)).toEqual({
      ...valid,
      min_value: 1_000_000,
      max_value: undefined,
    });
  });

  it('checks the paragraph, the groups, the amounts and the range', () => {
    expect(messages({ ...valid, description: 'Too short' })).toEqual([
      ['description', 'Write at least 50 characters about your business.'],
    ]);
    expect(messages({ ...valid, description: 'x'.repeat(1001) })).toHaveLength(1);
    expect(messages({ ...valid, states: [], types: [] })).toEqual([
      ['states', 'Pick at least one state.'],
      ['types', 'Pick at least one type.'],
    ]);
    expect(messages({ ...valid, max_value: '5 crore' })).toEqual([['max_value', AMOUNT_MESSAGE]]);
    expect(messages({ ...valid, max_value: '500' })).toEqual([['min_value', RANGE_MESSAGE]]);
  });
});

describe('channelSchema', () => {
  it('sends a mobile number as +91 and an email in lower case', () => {
    for (const text of ['9876543210', '919876543210', '+91 98765 43210']) {
      expect(normalizeMobile(text)).toBe('+919876543210');
    }
    expect(channelSchema.parse({ type: 'email', address: ' Owner@Sharma.in ' })).toEqual({
      type: 'email',
      address: 'owner@sharma.in',
    });
  });

  it('refuses an address that does not fit the type', () => {
    const message = (type: string, address: string) =>
      channelSchema.safeParse({ type, address }).error?.issues[0]?.message;
    expect(message('whatsapp', '12345')).toBe(WHATSAPP_MESSAGE);
    expect(message('email', '9876543210')).toBe(EMAIL_MESSAGE);
  });
});
