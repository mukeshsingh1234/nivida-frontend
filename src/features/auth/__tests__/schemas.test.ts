import { describe, expect, it } from 'vitest';

import { CODE_MESSAGE, codeStepSchema, EMAIL_MESSAGE, emailStepSchema } from '../schemas';

describe('emailStepSchema', () => {
  it('trims and lower-cases the email like the backend', () => {
    expect(emailStepSchema.parse({ email: '  Owner@SharmaBuilders.in ' })).toEqual({
      email: 'owner@sharmabuilders.in',
    });
  });

  it.each(['', 'owner', 'owner@', `${'a'.repeat(250)}@x.in`])('rejects %s', (email) => {
    const result = emailStepSchema.safeParse({ email });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(EMAIL_MESSAGE);
  });
});

describe('codeStepSchema', () => {
  it('accepts 6 digits', () => {
    expect(codeStepSchema.parse({ code: ' 482913 ' })).toEqual({ code: '482913' });
  });

  it.each(['', '12345', '1234567', '12345a'])('rejects %s', (code) => {
    const result = codeStepSchema.safeParse({ code });
    expect(result.error?.issues[0]?.message).toBe(CODE_MESSAGE);
  });
});
