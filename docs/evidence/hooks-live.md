# Live hook runs (Claude Code session, 2026-12-24)

Two attempted `Write` calls to `src/api/hook-probe.ts` were blocked; the file was not created. Messages, transcribed from the session:

- `PreToolUse:Write hook error: [node "${CLAUDE_PROJECT_DIR}/scripts/hooks/phi-redaction.ts"]: PHI guard: line 2 of the change logs a sensitive field. Log identifiers and status only (NFR-03).`
- `PreToolUse:Write hook error: [node "${CLAUDE_PROJECT_DIR}/scripts/hooks/slot-atomicity.ts"]: Slot atomicity: a conflicting reservation must fail, not replace or be ignored.`
