import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as check from '../../src/domain/validation.ts';

const now = new Date('2030-01-01T00:00:00Z');

test('email is normalised', () => assert.equal(check.email(' Ada@Example.TEST '), 'ada@example.test'));
test('malformed email is rejected', () => assert.throws(() => check.email('nope'), { code: 'INVALID' }));
test('short password is rejected', () => assert.throws(() => check.password('short'), { code: 'INVALID' }));
test('impossible and future birth dates are rejected', () => {
  for (const bad of ['2001-02-30', '2031-01-01', '01/02/2000']) assert.throws(() => check.dateOfBirth(bad, now), { code: 'INVALID' });
});
test('working hours must be ordered whole hours', () => {
  assert.deepEqual(check.workingHours(9, 17), { startHour: 9, endHour: 17 });
  assert.throws(() => check.workingHours(17, 9), { code: 'INVALID' });
  assert.throws(() => check.workingHours('9', 17), { code: 'INVALID' });
});
