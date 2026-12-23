# Sprint 01 Contract (written before implementation, 2026-12-24)

Scope: `docs/specs/SPEC-telemed-core.md`.

| # | Done when | Verified by |
|---:|---|---|
| 1 | Specified rules work through the HTTP API | integration tests |
| 2 | Concurrent booking of one slot yields exactly one success | concurrency tests |
| 3 | Cross-patient and wrong-role access is refused | security tests |
| 4 | History cannot be updated or deleted | persistence tests |
| 5 | No health data in logs | security tests |
| 6 | At least 20 unit and 3 architecture tests pass, with coverage report | `npm run test:coverage` |
| 7 | Patient can register and book in a browser | `npm run test:ui` |
| 8 | Both hooks block or redact as designed | hook tests |
| 9 | Playwright MCP drives the running UI | `npm run validate:mcp` |

Results are recorded in `docs/evidence/` only after the command has run.

## Result (after implementation)
Items 1–9 have passing local runs: see `docs/evidence/evidence-index.md`. The contract was written first; only the Evaluator role was run through `scripts/agent-workflow.ts`. Planning and generation happened in an interactive Claude Code session.
