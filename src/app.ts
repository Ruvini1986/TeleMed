import { createApi } from './api/server.ts';
import { createServices } from './application/services.ts';
import { openDatabase } from './infrastructure/database.ts';
import { jsonLogger, type Log } from './infrastructure/logger.ts';
import { sqliteRepository } from './infrastructure/repository.ts';
import { createSecurity } from './infrastructure/security.ts';

export function buildApp(options: { database: string; secret: string; log?: Log; clock?: () => Date }) {
  const db = openDatabase(options.database);
  const services = createServices(sqliteRepository(db), createSecurity(options.secret), options.clock);
  const server = createApi(services, options.log ?? jsonLogger());
  server.on('close', () => db.close());
  return { server, services, db };
}
