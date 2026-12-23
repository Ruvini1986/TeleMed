import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, test } from 'node:test';
import { MIGRATIONS, migrate } from '../../src/infrastructure/database.ts';
import { startApp } from './helpers.ts';

const dir = mkdtempSync(join(tmpdir(), 'telemed-'));
after(() => rmSync(dir, { recursive: true, force: true }));

test('NFR-02/08: history rows cannot be updated or deleted', async () => {
  const app = await startApp();
  const doctor = await app.doctor('d@example.test');
  const token = await app.patient('p@example.test');
  const { id } = (await app.call('POST', '/api/appointments', token, { doctorId: doctor.id, slotStart: '2030-01-02T09:00:00.000Z' })).body;
  app.db.prepare('INSERT INTO consultation_notes VALUES (?, ?, ?, ?)').run('n1', id, 'synthetic', 'now');
  for (const table of ['profile_versions', 'appointment_events', 'consultation_notes']) {
    assert.throws(() => app.db.exec(`UPDATE ${table} SET rowid = rowid`), /append-only/, table);
    assert.throws(() => app.db.exec(`DELETE FROM ${table}`), /append-only/, table);
    assert.throws(() => app.db.exec(`INSERT OR REPLACE INTO ${table} SELECT * FROM ${table} LIMIT 1`), /append-only/, table);
  }
  await app.close();
});

test('profile changes add versions', async () => {
  const app = await startApp();
  const token = await app.patient('p@example.test');
  await app.call('PUT', '/api/profile', token, { name: 'Renamed', dateOfBirth: '1990-05-05' });
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM profile_versions').get()?.n, 2);
  assert.equal((await app.call('GET', '/api/profile', token)).body.name, 'Renamed');
  await app.close();
});

test('NFR-05: an edited or removed migration is refused', () => {
  const migrations = mkdtempSync(join(dir, 'migrations-'));
  const file = join(migrations, '001_init.sql');
  copyFileSync(join(MIGRATIONS, '001_init.sql'), file);
  const db = new DatabaseSync(':memory:');
  migrate(db, migrations);
  assert.doesNotThrow(() => migrate(db, migrations));
  writeFileSync(file, 'CREATE TABLE changed (id TEXT);');
  assert.throws(() => migrate(db, migrations), /was modified/);
  rmSync(file);
  assert.throws(() => migrate(db, migrations), /missing/);
  db.close();
});
