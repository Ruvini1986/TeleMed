import { ensure } from './errors.ts';

/** Parses a decimal string such as "1500.50" into integer minor units without floating point. */
export function parseMoney(input: unknown): number {
  const match = typeof input === 'string' ? /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(input) : null;
  ensure(match, 'INVALID', 'Fee must be a decimal string with at most two decimals');
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
}

export function formatMoney(minor: number): string {
  ensure(Number.isSafeInteger(minor) && minor >= 0, 'INVALID', 'Amount must be a non-negative integer');
  const digits = String(minor).padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}
