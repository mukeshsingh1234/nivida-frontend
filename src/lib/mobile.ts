/** An Indian mobile number as the API takes it, "+919876543210", or undefined. */
export function normalizeMobile(text: string): string | undefined {
  const match = /^(?:\+?91)?([6-9]\d{9})$/.exec(text.replace(/[\s-]/g, ''));
  return match ? `+91${match[1]}` : undefined;
}
