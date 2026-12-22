import { describe, expect, it } from 'vitest';

import {
  looksLikeCron,
  parseSettings,
  SCHEDULE_MESSAGE,
  SETTINGS_MESSAGE,
  sourceFormSchema,
} from '../schemas';

const valid = {
  name: ' cppp ',
  type: 'website',
  base_url: 'https://eprocure.gov.in',
  schedule: ' 30 */3 * * * ',
  settings: '{ "list_selector": "table.list tr" }',
};

function firstError(values: Record<string, unknown>) {
  return sourceFormSchema.safeParse({ ...valid, ...values }).error?.issues[0]?.message;
}

describe('sourceFormSchema', () => {
  it('trims and turns settings into an object', () => {
    expect(sourceFormSchema.parse(valid)).toEqual({
      name: 'cppp',
      type: 'website',
      base_url: 'https://eprocure.gov.in',
      schedule: '30 */3 * * *',
      settings: { list_selector: 'table.list tr' },
    });
  });

  it('sends {} for empty settings', () => {
    expect(sourceFormSchema.parse({ ...valid, settings: '  ' }).settings).toEqual({});
  });

  it.each([
    [{ name: ' ' }, 'Enter a source name.'],
    [{ name: 'a'.repeat(121) }, 'Name can be at most 120 characters.'],
    [{ type: 'rss' }, 'type must be website or api_json.'],
    [{ base_url: 'ftp://x.in' }, 'base_url must be an http or https URL.'],
    [{ base_url: 'not a url' }, 'base_url must be an http or https URL.'],
    [{ schedule: '* * *' }, SCHEDULE_MESSAGE],
    [{ settings: '[1, 2]' }, SETTINGS_MESSAGE],
    [{ settings: '{ pages: 3 }' }, SETTINGS_MESSAGE],
  ])('rejects %o', (values, message) => {
    expect(firstError(values)).toBe(message);
  });
});

describe('looksLikeCron', () => {
  it.each(['0 */2 * * *', '30 6,18 * * 1-5', '*/15 * * * *'])('accepts %s', (cron) => {
    expect(looksLikeCron(cron)).toBe(true);
  });

  it.each(['', '0 */2 * *', '0 */2 * * * *', 'every hour * * * *'])('rejects %s', (cron) => {
    expect(looksLikeCron(cron)).toBe(false);
  });
});

describe('parseSettings', () => {
  it('returns undefined for JSON that is not an object', () => {
    expect(parseSettings('null')).toBeUndefined();
    expect(parseSettings('3')).toBeUndefined();
  });
});
