import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatMoney, parseMoney } from '../../src/domain/money.ts';

test('parses into integer minor units', () => assert.equal(parseMoney('1500.50'), 150050));
test('values that drift in floating point stay exact', () => assert.equal(parseMoney('0.10') + parseMoney('0.20'), parseMoney('0.30')));
test('rejects numbers, negatives and extra decimals', () => {
  for (const bad of [10.5, '-1', '1.234', 'abc', '']) assert.throws(() => parseMoney(bad), { code: 'INVALID' });
});
test('formats with two decimals', () => assert.deepEqual([formatMoney(5), formatMoney(150050)], ['0.05', '1500.50']));
