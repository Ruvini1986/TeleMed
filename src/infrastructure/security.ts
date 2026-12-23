import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Actor, Security } from '../application/ports.ts';

const TOKEN_MS = 60 * 60 * 1000;

export function createSecurity(secret: string, now: () => number = Date.now): Security {
  const sign = (payload: string) => createHmac('sha256', secret).update(payload).digest('base64url');
  const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
  return {
    hash(password) {
      const salt = randomBytes(16).toString('hex');
      return `${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
    },
    verify(password, hash) {
      const [salt, key] = hash.split(':');
      return same(scryptSync(password, salt, 32), Buffer.from(key, 'hex'));
    },
    issue({ id, role }: Actor) {
      const payload = Buffer.from(JSON.stringify({ id, role, exp: now() + TOKEN_MS })).toString('base64url');
      return `${payload}.${sign(payload)}`;
    },
    read(token) {
      const [payload, signature, extra] = token.split('.');
      if (!payload || !signature || extra !== undefined || !same(Buffer.from(signature), Buffer.from(sign(payload)))) return undefined;
      const { id, role, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
      return exp > now() ? { id, role } : undefined;
    },
  };
}
