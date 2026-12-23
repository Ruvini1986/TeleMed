import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startApp } from './helpers.ts';

test('NFR-07: health returns 200 within one second of startup', async () => {
  const started = performance.now();
  const app = await startApp();
  const response = await app.call('GET', '/health');
  assert.equal(response.status, 200);
  assert.ok(performance.now() - started < 1000);
  await app.close();
});
