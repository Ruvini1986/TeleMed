# Evidence Index

Application code: commit `36319c7`. Remediation: commit `144dea7` (31 files; working tree clean afterwards). Local runs on 2026-12-24, Windows 11, Node 26.

**Reading the captured files:** several say "uncommitted changes". That was true when they were captured, before `144dea7`, and they are kept unedited. The code, tests and configuration they ran against were then committed in `144dea7`.

## Automated runs
| File | Result |
|---|---|
| `typecheck.txt` | exit 0 |
| `tests-and-coverage.txt` | 71/71; 99.42% lines, 95.98% branches (`src/` only) |
| `architecture.txt` | 5/5 |
| `ui.txt` | 1/1 browser test (Edge) |
| `playwright-mcp.txt` | Project script drove a patient registration through the MCP server |
| `plugin-validate.txt` | Both manifests validate (exit 0) with warnings; see below |
| `audit.txt` | 0 vulnerabilities |
| `health.txt` | `/health` returned 200 (run before commit `36319c7`, not repeated) |

## Plugin validation detail
Both `.claude-plugin/plugin.json` and `plugin.json` pass manifest validation. The saved output also reports:

| Level | Report |
|---|---|
| Warning | No author (both manifests) |
| Warning | `CLAUDE.md` at the plugin root is not loaded as plugin context |
| Note | Network hosts not declared |
| Directory problem | README too short (36 words; 40 required) |
| Directory problem | No licence |
| Directory warning | No icon |
| Advice | No marketplace install line in the README |

The directory items do not change the validation result, but they may matter if the plugin has to be published to a plugin directory: the validator says the directory refuses a submission for the two problems. **The plugin is not claimed to be publishable.** No licence, icon, author or install line has been added, because the official requirements are unavailable and these are the owner's decisions.

## Claude component runs
| File | Shows |
|---|---|
| `agent-runs.md` | Both agents (summaries) |
| `skills-and-commands.md` | Both skills and both commands, captured by script. `generate-ac-tests` only on its refusal path |
| `plugin-load.md` | Plugin loading and one plugin hook |
| `hooks-live.md` | Both project hooks blocking writes (transcribed; before `36319c7`) |
| `workflow-evaluator.md` | Sprint 01 Evaluator, run before the sprint 01 fixes |
| `sprint-02-planner.md`, `sprint-02-generator.md`, `sprint-02-evaluator.md` | Full Planner → Generator → Evaluator run on two missing tests |

## Sprint 01 Evaluator findings
| Finding | State |
|---|---|
| `INSERT OR REPLACE` bypass, split request bodies, history blanked on omitted field, multi-line log calls, timing HTTP tests, shallow MCP check | Fixed |
| No login throttling | Added; see lockout below |
| Doctor book/cancel and patient note untested | Closed in sprint 02 |
| Sprint 01 not re-evaluated after fixes | Open |

## Outstanding (none fixed)
| Source | Finding |
|---|---|
| Sprint 02 Evaluator | `TOKEN_SECRET=""` or a short secret is accepted (`src/main.ts`), allowing forged tokens |
| Sprint 02 Evaluator | No booking limit per patient: one account can reserve every slot |
| Sprint 02 Evaluator | Anyone can lock an account with five bad passwords; the throttle map is unbounded |
| Sprint 02 Evaluator | `medicalHistory: null/false/0` saves an empty history |
| Sprint 02 Evaluator | Registration reveals whether an email exists |
| Sprint 02 Evaluator | The patient-note test cannot isolate the role guard; a setup booking is unchecked |
| Sprint 01 | `scrypt` blocks the event loop; hooks ignore shell writes and fail open; worker concurrency test bypasses `book` |
| booking-agent | UI shows 48 slots; lock contention gives 500; reschedule test gaps |
| state-validator | `validate-appointment.ts` does not validate `nowISO` |

## Missing evidence
- **CI:** never run (no remote).
- **Screenshots and browser traces:** none captured.
- **Playwright MCP through Claude Code's own client:** not done.
- **Role/security tests:** none for admin attempting patient or doctor actions over HTTP, or for expired tokens over HTTP.
- **Official sources:** rubric, Business Case, course instructions, Harness guide.
