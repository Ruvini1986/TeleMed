import { ensure } from './errors.ts';

export function text(value: unknown, field: string, max = 200): string {
  ensure(typeof value === 'string' && value.trim().length > 0 && value.length <= max, 'INVALID', `${field} is required (max ${max} characters)`);
  return value.trim();
}

export function email(value: unknown): string {
  const address = text(value, 'email').toLowerCase();
  ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address), 'INVALID', 'email is not valid');
  return address;
}

export function password(value: unknown): string {
  ensure(typeof value === 'string' && value.length >= 10 && value.length <= 200, 'INVALID', 'password needs 10 to 200 characters');
  return value;
}

export function dateOfBirth(value: unknown, now: Date): string {
  const date = text(value, 'dateOfBirth', 10);
  const parsed = new Date(`${date}T00:00:00Z`);
  ensure(/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date) && parsed < now,
    'INVALID', 'dateOfBirth must be a past date in YYYY-MM-DD form');
  return date;
}

export function workingHours(start: unknown, end: unknown): { startHour: number; endHour: number } {
  ensure(Number.isInteger(start) && Number.isInteger(end) && (start as number) >= 0 && (end as number) <= 24 && (start as number) < (end as number),
    'INVALID', 'Working hours must be whole hours with start before end');
  return { startHour: start as number, endHour: end as number };
}
