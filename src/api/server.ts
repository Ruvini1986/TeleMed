import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage } from 'node:http';
import { join } from 'node:path';
import type { Actor } from '../application/ports.ts';
import type { Input, Services } from '../application/services.ts';
import { DomainError, ensure, type ErrorCode } from '../domain/errors.ts';

const STATUS: Record<ErrorCode, number> = { INVALID: 400, UNAUTHENTICATED: 401, FORBIDDEN: 403, NOT_FOUND: 404, CONFLICT: 409, THROTTLED: 429 };
const PUBLIC = join(import.meta.dirname, '..', '..', 'public');
const ASSETS: Record<string, [string, string]> = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'] };

interface Request { actor: Actor; id: string; body: Input; query: URLSearchParams }
type Route = [method: string, pattern: string, open: boolean, handle: (r: Request) => unknown, status?: number];

async function readBody(request: IncomingMessage): Promise<Input> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    ensure(size <= 16_384, 'INVALID', 'Request body is too large');
    chunks.push(chunk);
  }
  // Decode once so multi-byte characters split across chunks survive.
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new DomainError('INVALID', 'Body must be JSON'); }
  ensure(parsed && typeof parsed === 'object' && !Array.isArray(parsed), 'INVALID', 'Body must be a JSON object');
  return parsed as Input;
}

export function createApi(services: Services, log: (entry: Record<string, string | number>) => void) {
  const routes: Route[] = [
    ['GET', '/health', true, () => ({ status: 'ok' })],
    ['POST', '/api/register', true, (r) => services.register(r.body), 201],
    ['POST', '/api/login', true, (r) => services.login(r.body)],
    ['GET', '/api/profile', false, (r) => services.getProfile(r.actor)],
    ['PUT', '/api/profile', false, (r) => services.updateProfile(r.actor, r.body)],
    ['POST', '/api/doctors', false, (r) => services.onboardDoctor(r.actor, r.body), 201],
    ['GET', '/api/doctors', false, (r) => services.listDoctors({ specialty: r.query.get('specialty') ?? '', name: r.query.get('name') ?? '' })],
    ['GET', '/api/doctors/:id/slots', false, (r) => services.availability(r.id)],
    ['POST', '/api/appointments', false, (r) => services.book(r.actor, r.body), 201],
    ['GET', '/api/appointments', false, (r) => services.listAppointments(r.actor)],
    ['POST', '/api/appointments/:id/cancel', false, (r) => services.cancel(r.actor, r.id)],
    ['POST', '/api/appointments/:id/reschedule', false, (r) => services.reschedule(r.actor, r.id, r.body)],
    ['POST', '/api/appointments/:id/complete', false, (r) => services.complete(r.actor, r.id)],
    ['POST', '/api/appointments/:id/notes', false, (r) => services.addNote(r.actor, r.id, r.body), 201],
    ['GET', '/api/appointments/:id/notes', false, (r) => services.listNotes(r.actor, r.id)],
  ];
  const compiled = routes.map((route) => ({ route, regex: new RegExp(`^${route[1].replace(':id', '([\\w-]+)')}$`) }));

  return createServer(async (request, response) => {
    const started = performance.now();
    const given = request.headers['x-correlation-id'];
    const correlationId = typeof given === 'string' && /^[\w-]{1,64}$/.test(given) ? given : randomUUID();
    let logged = 'unmatched';

    const send = (status: number, body: string, type = 'application/json') => {
      response.writeHead(status, {
        'content-type': `${type}; charset=utf-8`, 'x-correlation-id': correlationId,
        'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self'", 'cache-control': 'no-store',
      });
      response.end(body);
      // Only the route pattern is logged: never the URL, headers or bodies (NFR-03).
      log({ correlationId, method: request.method ?? '', route: logged, status, ms: Math.round(performance.now() - started) });
    };

    try {
      const url = new URL(request.url ?? '/', 'http://localhost');
      const asset = request.method === 'GET' ? ASSETS[url.pathname] : undefined;
      if (asset) {
        logged = url.pathname;
        return send(200, readFileSync(join(PUBLIC, asset[0]), 'utf8'), asset[1]);
      }
      const match = compiled.find(({ route, regex }) => route[0] === request.method && regex.test(url.pathname));
      ensure(match, 'NOT_FOUND', 'Not found');
      const [, pattern, open, handle, status = 200] = match.route;
      logged = pattern;
      const token = /^Bearer (.+)$/.exec(request.headers.authorization ?? '')?.[1] ?? '';
      const actor = open ? undefined as unknown as Actor : services.authenticate(token);
      const body = request.method === 'GET' ? {} : await readBody(request);
      send(status, JSON.stringify(handle({ actor, body, id: match.regex.exec(url.pathname)?.[1] ?? '', query: url.searchParams })));
    } catch (error) {
      if (error instanceof DomainError) return send(STATUS[error.code], JSON.stringify({ error: error.message }));
      log({ correlationId, level: 'error', errorType: error instanceof Error ? error.name : 'unknown' });
      send(500, JSON.stringify({ error: 'Unexpected error' }));
    }
  });
}
