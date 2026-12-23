import assert from 'node:assert/strict';
import { request } from 'node:http';
import { after, before, test } from 'node:test';
import { HISTORY, PASSWORD, startApp } from './helpers.ts';

let app: Awaited<ReturnType<typeof startApp>>;
let doctor: { id: string; token: string };
let otherDoctor: { id: string; token: string };
let alice: string;
let mallory: string;
let admin: string;
let id: string;

before(async () => {
  app = await startApp();
  doctor = await app.doctor('one@example.test');
  otherDoctor = await app.doctor('two@example.test');
  alice = await app.patient('alice@example.test');
  mallory = await app.patient('mallory@example.test');
  admin = await app.login('admin@example.test');
  id = (await app.call('POST', '/api/appointments', alice, { doctorId: doctor.id, slotStart: '2030-01-02T09:00:00.000Z' })).body.id;
});
after(() => app.close());

test('protected routes need a valid token', async () => {
  for (const token of [undefined, 'forged.token']) assert.equal((await app.call('GET', '/api/appointments', token)).status, 401);
});

test('a patient cannot see or change another patient\'s appointment', async () => {
  assert.equal((await app.call('GET', '/api/appointments', mallory)).body.length, 0);
  for (const [method, action] of [['POST', 'cancel'], ['POST', 'reschedule'], ['GET', 'notes']]) {
    const response = await app.call(method, `/api/appointments/${id}/${action}`, mallory, method === 'POST' ? { slotStart: '2030-01-03T09:00:00.000Z' } : undefined);
    assert.equal(response.status, 404, action);
  }
});

test('roles are enforced', async () => {
  const onboard = { email: 'x@example.test', password: PASSWORD, name: 'X', specialty: 'S', fee: '1', startHour: 9, endHour: 10 };
  assert.equal((await app.call('POST', '/api/doctors', alice, onboard)).status, 403);
  assert.equal((await app.call('GET', '/api/profile', doctor.token)).status, 403);
  assert.equal((await app.call('POST', `/api/appointments/${id}/complete`, alice)).status, 403);
  assert.equal((await app.call('GET', `/api/appointments/${id}/notes`, admin)).status, 404);
});

test('another doctor cannot complete or annotate the appointment', async () => {
  assert.equal((await app.call('POST', `/api/appointments/${id}/complete`, otherDoctor.token)).status, 404);
  assert.equal((await app.call('POST', `/api/appointments/${id}/notes`, otherDoctor.token, { body: 'x' })).status, 404);
});

test('a doctor cannot book or cancel', async () => {
  assert.equal((await app.call('POST', '/api/appointments', doctor.token, { doctorId: doctor.id, slotStart: '2030-01-02T09:30:00.000Z' })).status, 403);
  assert.equal((await app.call('POST', `/api/appointments/${id}/cancel`, doctor.token)).status, 403);
});

test('a patient cannot add a note to their own appointment', async () => {
  assert.equal((await app.call('POST', `/api/appointments/${id}/notes`, alice, { body: 'x' })).status, 403);
});

test('registration cannot choose a role', async () => {
  const response = await app.call('POST', '/api/register', undefined, { email: 'evil@example.test', password: PASSWORD, name: 'E', dateOfBirth: '1990-01-01', role: 'ADMIN' });
  assert.equal(response.body.role, 'PATIENT');
});

test('bad input is rejected without leaking internals', async () => {
  const broken = await fetch(`http://127.0.0.1:${app.port}/api/login`, { method: 'POST', body: '{oops' });
  assert.equal(broken.status, 400);
  assert.equal((await app.call('POST', '/api/login', undefined, { email: 'alice@example.test', password: 'wrong-password' })).status, 401);
  assert.equal((await app.call('GET', '/../package.json')).status, 404);
});

test('repeated failed logins are throttled', async () => {
  const attempt = (password: string) => app.call('POST', '/api/login', undefined, { email: 'mallory@example.test', password });
  for (let i = 0; i < 5; i++) assert.equal((await attempt('wrong-password')).status, 401);
  assert.equal((await attempt(PASSWORD)).status, 429);
  app.clock.now = new Date(app.clock.now.getTime() + 15 * 60_000);
  assert.equal((await attempt(PASSWORD)).status, 200);
});

test('multi-byte text survives a split request body, and omitted history is kept', async () => {
  const body = Buffer.from(JSON.stringify({ name: 'Zoë', dateOfBirth: '1990-05-05' }));
  const split = body.indexOf('ë') + 1;
  const status = await new Promise((resolve, reject) => {
    const req = request({ port: app.port, host: '127.0.0.1', method: 'PUT', path: '/api/profile', headers: { authorization: `Bearer ${alice}` } },
      (res) => { res.resume(); resolve(res.statusCode); });
    req.on('error', reject);
    req.write(body.subarray(0, split));
    setTimeout(() => req.end(body.subarray(split)), 50);
  });
  assert.equal(status, 200);
  const profile = (await app.call('GET', '/api/profile', alice)).body;
  assert.deepEqual([profile.name, profile.medicalHistory], ['Zoë', HISTORY]);
});

test('NFR-03/06: logs are JSON with correlation IDs and no secrets or health data', async () => {
  const response = await app.call('GET', '/api/profile', alice);
  assert.equal(response.body.medicalHistory, HISTORY);
  const correlationId = response.headers.get('x-correlation-id');
  const all = app.logs.join('\n');
  assert.ok(app.logs.map((l) => JSON.parse(l)).some((entry) => entry.correlationId === correlationId));
  for (const secret of [HISTORY, PASSWORD, alice, 'alice@example.test', id]) assert.ok(!all.includes(secret));
});
