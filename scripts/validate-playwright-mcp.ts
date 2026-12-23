// Proves the Playwright MCP server in .mcp.json starts and can drive the running UI.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { buildApp } from '../src/app.ts';

const config = JSON.parse(readFileSync('.mcp.json', 'utf8')).mcpServers.playwright;
const app = buildApp({ database: ':memory:', secret: 'mcp-validation', log: () => {} });
await new Promise<void>((resolve) => app.server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${(app.server.address() as { port: number }).port}/`;

const mcp = spawn(config.command, [...config.args, '--headless'], { stdio: ['pipe', 'pipe', 'inherit'] });
const waiting = new Map<number, (message: any) => void>();
createInterface({ input: mcp.stdout }).on('line', (line) => {
  const message = JSON.parse(line);
  waiting.get(message.id)?.(message);
});
let nextId = 1;
const send = (message: object) => mcp.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
function request(method: string, params: object): Promise<any> {
  const id = nextId++;
  send({ id, method, params });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 60_000);
    waiting.set(id, (m) => { clearTimeout(timer); m.error ? reject(new Error(m.error.message)) : resolve(m.result); });
  });
}
const tool = async (name: string, args: object = {}) => {
  const result = await request('tools/call', { name, arguments: args });
  const text = result.content.map((c: any) => c.text ?? '').join('\n');
  assert.ok(!result.isError, text);
  return text as string;
};

try {
  const init = await request('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'telemed-validation', version: '1' } });
  send({ method: 'notifications/initialized' });
  const { tools } = await request('tools/list', {});
  await tool('browser_navigate', { url });
  const snapshot = await tool('browser_snapshot');
  for (const expected of ['TeleMed', 'Sign in', 'Register as a patient']) assert.ok(snapshot.includes(expected), `missing ${expected}`);
  const ref = (label: string) => {
    const found = snapshot.slice(snapshot.indexOf('Register as a patient')).match(new RegExp(`"${label}"[^\\n]*\\[ref=(\\w+)\\]`))?.[1];
    assert.ok(found, `no element ref for ${label}`);
    return found;
  };
  for (const [label, value] of [['Full name', 'Synthetic Patient'], ['Date of birth', '1990-05-05'], ['New email', 'mcp@example.test'], ['New password', 'synthetic-password']]) {
    await tool('browser_type', { target: ref(label), element: label, text: value });
  }
  await tool('browser_click', { target: ref('Register'), element: 'Register' });
  assert.ok((await tool('browser_snapshot')).includes('My profile'), 'registration did not sign in');
  console.log(`PASS ${init.serverInfo.name} ${init.serverInfo.version}: ${tools.length} tools; navigated to the app, typed and clicked through patient registration`);
  await tool('browser_close');
} finally {
  mcp.kill();
  app.server.closeAllConnections();
  app.server.close();
}
