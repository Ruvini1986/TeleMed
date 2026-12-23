import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBookable, slotsInWindow } from '../../src/domain/slots.ts';

const hours = { startHour: 9, endHour: 11 };
const now = new Date('2030-01-01T00:00:00Z');

test('window holds 14 days of 30-minute slots', () => assert.equal(slotsInWindow(hours, now).length, 14 * 4));
test('the last slot is on day 14', () => assert.equal(slotsInWindow(hours, now).at(-1), '2030-01-14T10:30:00.000Z'));
test('past slots today are excluded', () => assert.equal(slotsInWindow(hours, new Date('2030-01-01T09:30:00Z'))[0], '2030-01-01T10:00:00.000Z'));
test('a slot inside hours is bookable', () => assert.ok(isBookable('2030-01-02T09:00:00.000Z', hours, now)));
test('day 15 is not bookable', () => assert.ok(!isBookable('2030-01-15T09:00:00.000Z', hours, now)));
test('off-grid and out-of-hours times are not bookable', () => {
  assert.ok(!isBookable('2030-01-02T09:15:00.000Z', hours, now));
  assert.ok(!isBookable('2030-01-02T11:00:00.000Z', hours, now));
});
