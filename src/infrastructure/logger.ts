export type Log = (entry: Record<string, string | number>) => void;

const SENSITIVE = /password|token|authorization|medical|history|note|body|email/i;

/** Structured JSON logger; values under sensitive keys are redacted as a second line of defence (NFR-03). */
export const jsonLogger = (write: (line: string) => void = (line) => process.stdout.write(line)): Log =>
  (entry) => write(`${JSON.stringify({ time: new Date().toISOString(), ...entry }, (key, value) => SENSITIVE.test(key) ? '[REDACTED]' : value)}\n`);
