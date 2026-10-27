export function text(value: unknown, name: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) throw new Error(`${name} is required (maximum ${max} characters)`);
  return value.trim();
}
export function email(value: unknown): string {
  const address = text(value, 'Email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error('Enter a valid email address');
  return address;
}
export async function formBody(request: Request): Promise<Record<string, unknown>> {
  if (Number(request.headers.get('content-length') || 0) > 32768) throw new Error('Submission is too large');
  const raw = await request.text();
  if (raw.length > 32768) throw new Error('Submission is too large');
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid submission');
  return value as Record<string, unknown>;
}
