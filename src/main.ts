import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { buildApp } from './app.ts';

mkdirSync('data', { recursive: true });
const { server, services } = buildApp({
  database: process.env.DATABASE_PATH ?? 'data/telemed.db',
  secret: process.env.TOKEN_SECRET ?? randomBytes(32).toString('hex'),
});

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) services.seedAdmin({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });

const port = Number(process.env.PORT ?? 3000);
server.listen(port, '127.0.0.1', () => process.stdout.write(`${JSON.stringify({ event: 'listening', port })}\n`));
