import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const MIGRATIONS = join(import.meta.dirname, 'migrations');

/** Applies new migrations in order and refuses to start if an applied one was edited or removed. */
export function migrate(db: DatabaseSync, dir = MIGRATIONS): void {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, checksum TEXT NOT NULL)');
  db.exec('BEGIN IMMEDIATE');
  try {
    const applied = new Map(db.prepare('SELECT name, checksum FROM schema_migrations').all().map((r) => [r.name as string, r.checksum as string]));
    for (const name of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = readFileSync(join(dir, name), 'utf8').replaceAll('\r\n', '\n');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const previous = applied.get(name);
      applied.delete(name);
      if (previous === checksum) continue;
      if (previous) throw new Error(`Applied migration ${name} was modified`);
      db.exec(sql);
      db.prepare('INSERT INTO schema_migrations (name, checksum) VALUES (?, ?)').run(name, checksum);
    }
    if (applied.size) throw new Error(`Applied migrations are missing: ${[...applied.keys()].join(', ')}`);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON');
  migrate(db);
  return db;
}
