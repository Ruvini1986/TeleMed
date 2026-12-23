import assert from 'node:assert/strict';
import { test } from 'node:test';
import { jsonLogger } from '../../src/infrastructure/logger.ts';

test('sensitive keys are redacted and other fields kept', () => {
  let line = '';
  jsonLogger((text) => { line = text; })({ correlationId: 'c1', medicalHistory: 'SYNTHETIC', password: 'SYNTHETIC' });
  const entry = JSON.parse(line);
  assert.deepEqual([entry.correlationId, entry.medicalHistory, entry.password], ['c1', '[REDACTED]', '[REDACTED]']);
  assert.ok(entry.time);
});
