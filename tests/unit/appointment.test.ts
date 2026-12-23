import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canWriteNote, transition } from '../../src/domain/appointment.ts';

const slot = '2030-01-10T10:00:00.000Z';
const at = (minutesBefore: number) => new Date(Date.parse(slot) - minutesBefore * 60_000);

test('cancel is allowed exactly one hour before', () => assert.equal(transition('BOOKED', 'CANCEL', slot, at(60)), 'CANCELLED'));
test('cancel is refused inside one hour', () => assert.throws(() => transition('BOOKED', 'CANCEL', slot, at(59)), /one hour/));
test('reschedule keeps the appointment booked', () => assert.equal(transition('BOOKED', 'RESCHEDULE', slot, at(120)), 'BOOKED'));
test('reschedule is refused inside one hour', () => assert.throws(() => transition('BOOKED', 'RESCHEDULE', slot, at(10)), /one hour/));
test('completion is allowed once started', () => assert.equal(transition('BOOKED', 'COMPLETE', slot, at(0)), 'COMPLETED'));
test('completion is refused before the start', () => assert.throws(() => transition('BOOKED', 'COMPLETE', slot, at(1)), /before it starts/));
test('cancelled and completed appointments are final', () => {
  for (const status of ['CANCELLED', 'COMPLETED'] as const) {
    for (const action of ['CANCEL', 'RESCHEDULE', 'COMPLETE'] as const) {
      assert.throws(() => transition(status, action, slot, at(120)), /cannot change/);
    }
  }
});
test('the treating doctor can write a note after completion', () => assert.doesNotThrow(() => canWriteNote('COMPLETED', 'd1', 'd1')));
test('another doctor cannot write a note', () => assert.throws(() => canWriteNote('COMPLETED', 'd1', 'd2'), { code: 'FORBIDDEN' }));
test('notes are refused before completion', () => assert.throws(() => canWriteNote('BOOKED', 'd1', 'd1'), { code: 'CONFLICT' }));
