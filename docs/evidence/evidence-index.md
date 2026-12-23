# Evidence Index

Local runs on 2026-12-24 (Windows 11, Node 26). Each `.txt` starts with its command and ends with the exit code.

| File | Shows |
|---|---|
| `typecheck.txt` | TypeScript check |
| `tests-and-coverage.txt` | 65/65 tests; 99.42% lines, 95.98% branches of `src/` |
| `architecture.txt` | 5/5 architecture tests |
| `ui.txt` | 1/1 browser test (Edge) |
| `playwright-mcp.txt` | MCP server drove a patient registration |
| `plugin-validate.txt` | `plugin.json` passes validation, with one warning (no author) |
| `health.txt` | Started server answers `/health` with 200 |
| `audit.txt` | `npm audit` output |
| `workflow-evaluator.md` | Agent SDK Evaluator run, **before** the fixes below |
| `hooks-live.md` | Both hooks blocking writes in a Claude Code session |

## Response to the evaluator
| Finding | Action |
|---|---|
| `INSERT OR REPLACE` bypassed append-only triggers | Fixed, tested |
| No login throttling; login timing revealed accounts | Fixed (in memory), tested. `scrypt` still runs synchronously |
| Split multi-byte request bodies were corrupted | Fixed, tested |
| Profile update could blank medical history | Fixed, tested |
| PHI hook missed multi-line log calls | Fixed, tested |
| Timing limits lacked HTTP tests; MCP check only navigated | Fixed |
| Registration says an email is already registered | Accepted |
| Hooks ignore shell writes and fail open on bad input | Open |
| Worker concurrency test calls the repository, not `book` | Open |

The evaluator was not re-run after the fixes.
