import { buildApp } from '../../src/app.ts';

export const PASSWORD = 'synthetic-password';
export const HISTORY = 'SYNTHETIC-HISTORY-penicillin';

/** Starts the real app on a free port with an in-memory database, a movable clock and captured logs. */
export async function startApp(database = ':memory:') {
  const clock = { now: new Date('2030-01-01T00:00:00Z') };
  const logs: string[] = [];
  const app = buildApp({ database, secret: 'test-secret', clock: () => clock.now, log: (entry) => logs.push(JSON.stringify(entry)) });
  app.services.seedAdmin({ email: 'admin@example.test', password: PASSWORD });
  await new Promise<void>((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const { port } = app.server.address() as { port: number };

  async function call(method: string, path: string, token?: string, body?: unknown) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, {
      method,
      headers: token ? { authorization: `Bearer ${token}` } : {},
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() as any, headers: response.headers };
  }

  const patient = async (email: string) => (await call('POST', '/api/register', undefined,
    { email, password: PASSWORD, name: 'Synthetic Patient', dateOfBirth: '1990-05-05', medicalHistory: HISTORY })).body.token as string;
  const login = async (email: string) => (await call('POST', '/api/login', undefined, { email, password: PASSWORD })).body.token as string;

  async function doctor(email: string, specialty = 'Cardiology') {
    const created = await call('POST', '/api/doctors', await login('admin@example.test'),
      { email, password: PASSWORD, name: `Dr ${email.split('@')[0]}`, specialty, fee: '2500.00', startHour: 9, endHour: 12 });
    return { id: created.body.id as string, token: await login(email) };
  }

  const close = () => new Promise((resolve) => { app.server.closeAllConnections(); app.server.close(resolve); });
  return { ...app, port, clock, logs, call, patient, login, doctor, close };
}
