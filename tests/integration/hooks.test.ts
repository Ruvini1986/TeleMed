import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..', '..');
const run = (hook: string, file_path: string, content: string) =>
  spawnSync(process.execPath, [join(root, 'scripts', 'hooks', hook)], { input: JSON.stringify({ tool_input: { file_path, content } }), encoding: 'utf8' });

test('PHI hook blocks logging of health data without echoing it', () => {
  const result = run('phi-redaction.ts', '/p/src/api/x.ts', "console.log(profile.medicalHistory, 'SYNTHETIC')");
  assert.equal(result.status, 2);
  assert.doesNotMatch(result.stderr, /SYNTHETIC/);
});
test('PHI hook blocks a multi-line log call', () => assert.equal(run('phi-redaction.ts', '/p/src/api/x.ts', 'log({\n  id,\n  history: profile.medicalHistory,\n});').status, 2));
test('PHI hook allows safe logging', () => assert.equal(run('phi-redaction.ts', '/p/src/api/x.ts', 'log({ correlationId, status })').status, 0));
test('slot hook blocks replacing a reservation', () => assert.equal(run('slot-atomicity.ts', '/p/src/infrastructure/repository.ts', 'INSERT OR REPLACE INTO slot_reservations').status, 2));
test('slot hook blocks reserving outside the repository', () => assert.equal(run('slot-atomicity.ts', '/p/src/api/x.ts', 'INSERT INTO slot_reservations').status, 2));
test('slot hook blocks editing an applied migration', () => assert.equal(run('slot-atomicity.ts', join(root, 'src/infrastructure/migrations/001_init.sql'), 'x').status, 2));
test('slot hook allows a new migration', () => assert.equal(run('slot-atomicity.ts', join(root, 'src/infrastructure/migrations/999_new.sql'), 'x').status, 0));
test('the loadable plugin manifest matches the root copy', () => {
  const read = (path: string) => readFileSync(join(root, path), 'utf8');
  assert.equal(read('.claude-plugin/plugin.json'), read('plugin.json'));
});
