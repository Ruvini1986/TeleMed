import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startApp } from './helpers.ts';

let app: Awaited<ReturnType<typeof startApp>>;
let doctor: { id: string; token: string };
let alice: string;
let bob: string;
const first = '2030-01-02T09:00:00.000Z';
const second = '2030-01-02T09:30:00.000Z';
const slots = async () => (await app.call('GET', `/api/doctors/${doctor.id}/slots`, alice)).body as string[];

before(async () => {
  app = await startApp();
  doctor = await app.doctor('heart@example.test');
  await app.doctor('skin@example.test', 'Dermatology');
  alice = await app.patient('alice@example.test');
  bob = await app.patient('bob@example.test');
});
after(() => app.close());

test('catalogue filters by specialty and name', async () => {
  const bySpecialty = await app.call('GET', '/api/doctors?specialty=dermatology', alice);
  assert.deepEqual(bySpecialty.body.map((d: any) => d.name), ['Dr skin']);
  const byName = await app.call('GET', '/api/doctors?name=HEA', alice);
  assert.deepEqual(byName.body.map((d: any) => [d.name, d.fee]), [['Dr heart', '2500.00']]);
});

test('AC-05: a taken slot cannot be booked again', async () => {
  const booked = await app.call('POST', '/api/appointments', alice, { doctorId: doctor.id, slotStart: first });
  assert.equal(booked.status, 201);
  const conflict = await app.call('POST', '/api/appointments', bob, { doctorId: doctor.id, slotStart: first });
  assert.equal(conflict.status, 409);
  assert.ok(!(await slots()).includes(first));
  assert.equal((await app.call('GET', '/api/appointments', bob)).body.length, 0, 'failed booking leaves nothing behind');
});

test('rescheduling moves the reservation with the same doctor', async () => {
  const [appointment] = (await app.call('GET', '/api/appointments', alice)).body;
  const moved = await app.call('POST', `/api/appointments/${appointment.id}/reschedule`, alice, { slotStart: second });
  assert.equal(moved.body.slotStart, second);
  assert.equal(moved.body.doctorId, doctor.id);
  const open = await slots();
  assert.ok(open.includes(first) && !open.includes(second));
});

test('a failed reschedule keeps the original slot', async () => {
  const other = await app.call('POST', '/api/appointments', bob, { doctorId: doctor.id, slotStart: first });
  const failed = await app.call('POST', `/api/appointments/${other.body.id}/reschedule`, bob, { slotStart: second });
  assert.equal(failed.status, 409);
  assert.ok(!(await slots()).includes(first));
});

test('cancelling frees the slot and closes the appointment', async () => {
  const [appointment] = (await app.call('GET', '/api/appointments', bob)).body;
  assert.equal((await app.call('POST', `/api/appointments/${appointment.id}/cancel`, bob)).body.status, 'CANCELLED');
  assert.ok((await slots()).includes(first));
  assert.equal((await app.call('POST', `/api/appointments/${appointment.id}/cancel`, bob)).status, 409);
});

test('timing rules and the 14-day window hold at the HTTP boundary', async () => {
  const path = `/api/appointments/${(await app.call('GET', '/api/appointments', alice)).body[0].id}`;
  assert.equal((await app.call('POST', '/api/appointments', bob, { doctorId: doctor.id, slotStart: '2030-01-15T09:00:00.000Z' })).status, 400);
  assert.equal((await app.call('POST', `${path}/complete`, doctor.token)).status, 409);
  const earlier = app.clock.now;
  app.clock.now = new Date(Date.parse(second) - 59 * 60_000);
  const late = await app.login('alice@example.test');
  assert.equal((await app.call('POST', `${path}/cancel`, late)).status, 409);
  assert.equal((await app.call('POST', `${path}/reschedule`, late, { slotStart: first })).status, 409);
  app.clock.now = earlier;
});

test('completion then append-only notes, readable by patient and doctor', async () => {
  const [appointment] = (await app.call('GET', '/api/appointments', alice)).body;
  const path = `/api/appointments/${appointment.id}`;
  assert.equal((await app.call('POST', `${path}/notes`, doctor.token, { body: 'too early' })).status, 409);
  app.clock.now = new Date(second);
  const doctorNow = await app.login('heart@example.test');
  assert.equal((await app.call('POST', `${path}/complete`, doctorNow)).body.status, 'COMPLETED');
  for (const body of ['SYNTHETIC-NOTE-one', 'SYNTHETIC-NOTE-two']) {
    assert.equal((await app.call('POST', `${path}/notes`, doctorNow, { body })).status, 201);
  }
  const notes = await app.call('GET', `${path}/notes`, await app.login('alice@example.test'));
  assert.deepEqual(notes.body.map((n: any) => n.body), ['SYNTHETIC-NOTE-one', 'SYNTHETIC-NOTE-two']);
  assert.ok(!app.logs.join('\n').includes('SYNTHETIC'), 'NFR-03: no health data in logs');
});
