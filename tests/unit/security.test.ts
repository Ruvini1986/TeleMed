import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSecurity } from '../../src/infrastructure/security.ts';

let time = 0;
const security = createSecurity('test-secret', () => time);
const actor = { id: 'u1', role: 'PATIENT' as const };

test('passwords are salted and verified', () => {
  const hash = security.hash('synthetic-password');
  assert.notEqual(hash, security.hash('synthetic-password'));
  assert.ok(security.verify('synthetic-password', hash));
  assert.ok(!security.verify('wrong-password', hash));
});
test('a valid token yields the actor', () => assert.deepEqual(security.read(security.issue(actor)), actor));
test('a tampered role is rejected', () => {
  const [, signature] = security.issue(actor).split('.');
  const forged = Buffer.from(JSON.stringify({ id: 'u1', role: 'ADMIN', exp: 1e15 })).toString('base64url');
  assert.equal(security.read(`${forged}.${signature}`), undefined);
});
test('tokens expire after one hour', () => {
  const token = security.issue(actor);
  time += 60 * 60 * 1000;
  assert.equal(security.read(token), undefined);
});
test('a token signed with another secret is rejected', () => assert.equal(security.read(createSecurity('other', () => time).issue(actor)), undefined));
