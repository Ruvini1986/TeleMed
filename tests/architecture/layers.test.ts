import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const src = join(import.meta.dirname, '..', '..', 'src');
const files = (layer: string) => readdirSync(join(src, layer)).filter((f) => f.endsWith('.ts'))
  .map((name) => ({ name: `${layer}/${name}`, code: readFileSync(join(src, layer, name), 'utf8') }));
const imports = (code: string) => [...code.matchAll(/(?:from|import\()\s*'([^']+)'/g)].map((m) => m[1]);

function allowOnly(layer: string, allowed: RegExp) {
  for (const file of files(layer)) for (const target of imports(file.code)) assert.match(target, allowed, `${file.name} imports ${target}`);
}

test('domain depends only on itself', () => allowOnly('domain', /^\.\//));
test('application depends only on domain and itself', () => allowOnly('application', /^(\.\/|\.\.\/domain\/|node:crypto$)/));
test('api does not reach into infrastructure or the database', () => allowOnly('api', /^(\.\.\/(domain|application)\/|node:(crypto|fs|http|path)$)/));
test('infrastructure does not depend on api', () => allowOnly('infrastructure', /^(\.\/|\.\.\/(domain|application)\/|node:)/));
test('SQL appears only in infrastructure', () => {
  for (const file of ['domain', 'application', 'api'].flatMap(files)) assert.doesNotMatch(file.code, /\b(SELECT \w|INSERT INTO|DELETE FROM|UPDATE \w+ SET)/, file.name);
});
