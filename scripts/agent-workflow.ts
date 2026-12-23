// Planner → Generator → Evaluator, one Claude Agent SDK session each.
// Usage: node scripts/agent-workflow.ts <sprint-contract> [--apply | --evaluate-only]
import { writeFileSync } from 'node:fs';
import { query } from '@anthropic-ai/claude-agent-sdk';

const contract = process.argv[2];
if (!contract) throw new Error('Usage: agent-workflow.ts <sprint-contract> [--apply | --evaluate-only]');
const apply = process.argv.includes('--apply');
const READ = ['Read', 'Grep', 'Glob'];

async function session(role: string, prompt: string, tools: string[]) {
  for await (const message of query({ prompt, options: { tools, allowedTools: tools, maxTurns: 40, permissionMode: 'default' } })) {
    if (message.type !== 'result') continue;
    if (message.subtype !== 'success' || message.is_error) throw new Error(`${role} failed: ${message.subtype}`);
    const header = `# ${role} output\n\n- Contract: ${contract}\n- Run: ${new Date().toISOString()}\n- Session: ${message.session_id}\n- Turns: ${message.num_turns}\n\n`;
    writeFileSync(`docs/evidence/workflow-${role}.md`, header + message.result + '\n');
    return message.result;
  }
  throw new Error(`${role} returned no result`);
}

if (!process.argv.includes('--evaluate-only')) {
  const plan = await session('planner', `Read ${contract} and the spec it names. Produce a short plan for unmet items. Do not edit.`, READ);
  if (apply) await session('generator', `Implement this plan, following CLAUDE.md:\n${plan}`, [...READ, 'Edit', 'Write']);
}
await session('evaluator',
  `You are a sceptical evaluator. Judge each numbered item of ${contract} as PASS, PARTIAL or FAIL by reading the code and tests (you cannot run them; say so where a run is needed). Then list up to five concrete defects or security weaknesses in src/ with file and line. Be concise. Do not edit.`, READ);
