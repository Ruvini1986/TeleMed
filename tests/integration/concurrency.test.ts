import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { Worker } from 'node:worker_threads';
import { startApp } from './helpers.ts';

const dir = mkdtempSync(join(tmpdir(), 'telemed-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const slot = '2030-01-02T09:00:00.000Z';

test('AC-05: simultaneous HTTP bookings give exactly one success', async () => {
  const app = await startApp();
  const doctor = await app.doctor('d@example.test');
  const patients = await Promise.all(Array.from({ length: 8 }, (_, i) => app.patient(`p${i}@example.test`)));
  const results = await Promise.all(patients.map((token) => app.call('POST', '/api/appointments', token, { doctorId: doctor.id, slotStart: slot })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, ...Array(7).fill(409)]);
  await app.close();
});

test('NFR-08: separate database connections on parallel threads cannot double book', async () => {
  const database = join(dir, 'race.db');
  const app = await startApp(database);
  const doctor = await app.doctor('d@example.test');
  const ids = Array.from({ length: 6 }, (_, i) => `appointment-${i}`);
  const patientId = app.db.prepare("SELECT id FROM users WHERE role = 'ADMIN'").get()!.id as string;
  for (const id of ids) app.db.prepare('INSERT INTO appointments VALUES (?, ?, ?, 0)').run(id, patientId, doctor.id);

  const gate = new SharedArrayBuffer(4);
  const workers = ids.map((appointmentId) => new Worker(new URL('./concurrency.worker.ts', import.meta.url),
    { workerData: { database, doctorId: doctor.id, slot, appointmentId, gate } }));
  const next = (w: Worker) => new Promise<string>((resolve, reject) => { w.once('message', resolve); w.once('error', reject); });
  await Promise.all(workers.map(next));
  const outcomes = workers.map(next);
  Atomics.store(new Int32Array(gate), 0, 1);
  Atomics.notify(new Int32Array(gate), 0);
  assert.deepEqual((await Promise.all(outcomes)).sort(), [...Array(5).fill('CONFLICT'), 'reserved']);
  await Promise.all(workers.map((w) => w.terminate()));
  await app.close();
});
