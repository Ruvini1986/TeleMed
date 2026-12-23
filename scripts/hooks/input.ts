import { readFileSync } from 'node:fs';

/** Reads a Claude Code PreToolUse payload for Write or Edit. */
export function readEdit(): { path: string; text: string } {
  const { tool_input: input = {} } = JSON.parse(readFileSync(0, 'utf8'));
  return { path: String(input.file_path ?? '').replaceAll('\\', '/'), text: String(input.content ?? input.new_string ?? '') };
}

/** Exit code 2 blocks the tool call and returns the reason to Claude. */
export function block(reason: string): never {
  process.stderr.write(`${reason}\n`);
  process.exit(2);
}
