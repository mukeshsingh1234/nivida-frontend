import { z } from 'zod';

/**
 * Mirrors createSourceSchema in the backend, with the same messages. The backend also parses
 * the cron with cron-parser; here only its shape (5 fields) is checked, and the backend's 422
 * is shown under the field for anything finer.
 */
export const SCHEDULE_MESSAGE = 'schedule must be a valid cron expression.';
export const SETTINGS_MESSAGE = 'Settings must be a JSON object, for example { "pages": 3 }.';

const CRON_FIELD = /^[\d*,/-]+$/;

export function looksLikeCron(schedule: string): boolean {
  const fields = schedule.trim().split(/\s+/);
  return fields.length === 5 && fields.every((field) => CRON_FIELD.test(field));
}

/** The settings box as an object: empty means {}; anything but a JSON object is an error. */
export function parseSettings(text: string): Record<string, unknown> | undefined {
  if (!text.trim()) return {};
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === 'object' && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : undefined;
  } catch {
    return undefined;
  }
}

export const sourceFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a source name.')
    .max(120, 'Name can be at most 120 characters.'),
  type: z.enum(['website', 'api_json'], { error: 'type must be website or api_json.' }),
  base_url: z
    .url({ protocol: /^https?$/, error: 'base_url must be an http or https URL.' })
    .max(500, 'base_url can be at most 500 characters.'),
  schedule: z.string().trim().max(50, SCHEDULE_MESSAGE).refine(looksLikeCron, SCHEDULE_MESSAGE),
  settings: z
    .string()
    .refine((text) => parseSettings(text) !== undefined, SETTINGS_MESSAGE)
    .transform((text) => parseSettings(text) ?? {}),
});

/** What the form holds (settings as text) and what it sends (settings as an object). */
export type SourceFormValues = z.input<typeof sourceFormSchema>;
export type SourceFormOutput = z.output<typeof sourceFormSchema>;

export const SOURCE_FORM_DEFAULTS: SourceFormValues = {
  name: '',
  type: 'website',
  base_url: '',
  schedule: '',
  settings: '',
};
