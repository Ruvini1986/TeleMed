import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { openDatabase } from '../../src/infrastructure/database.ts';

const dir = mkdtempSync(join(tmpdir(), 'telemed-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const script = join(import.meta.dirname, '..', '..', 'scripts', 'check-slot.ts');
const run = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
const digest = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex');

test('a missing path is refused and no database is created', () => {
  const missing = join(dir, 'missing.db');
  assert.equal(run(missing, 'd1').status, 1);
  assert.ok(!existsSync(missing));
});

test('a file that is not a TeleMed database is left untouched', () => {
  const other = join(dir, 'notes.txt');
  writeFileSync(other, 'not a database');
  const result = run(other, 'd1');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Not a TeleMed database/);
  assert.equal(readFileSync(other, 'utf8'), 'not a database');
});

test('open slots are listed from a synthetic database without changing it', () => {
  const file = join(dir, 'synthetic.db');
  const db = openDatabase(file);
  db.exec("INSERT INTO users VALUES ('d1', 'd1@example.test', 'DOCTOR', 'x'); INSERT INTO doctors VALUES ('d1', 'Dr Synthetic', 'Cardiology', 0, 0, 24)");
  db.close();
  const before = digest(file);
  const result = run(file, 'd1');
  assert.equal(result.status, 0, result.stderr);
  assert.ok(JSON.parse(result.stdout).open.length > 600);
  assert.equal(digest(file), before);
});
