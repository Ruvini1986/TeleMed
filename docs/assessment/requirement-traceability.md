# Requirement Traceability (Provisional)

No item is verified against official documents. "Tested" means a local run passed; see `docs/evidence/`. Baseline `36319c7`.

Sources: **P60** = `TELEMED_60_MINUTE_ASSESSMENT_PROMPT.md`, **MF** = `TELEMED_MARKS_FIRST_EXECUTION_PROMPT.md`, **SUP** = supervisor's summary of the capstone guide (2026-12-24; not a repository file).

## Claude Code candidates (C)
| ID | Candidate | Source | Location | State |
|---|---|---|---|---|
| C-01 | Booking agent | P60, MF | `.claude/agents/booking-agent.md` | Run |
| C-02 | Appointment-state-validator agent | P60, MF | `.claude/agents/` | Run |
| C-03 | Slot-availability-checker skill | P60, MF | `.claude/skills/` | Run |
| C-04 | Consultation-notes-validator skill | P60, MF | `.claude/skills/` | Run |
| C-05 | `/validate-appointment` | P60, MF | `.claude/commands/` | Run |
| C-06 | `/generate-ac-tests` | P60, MF | `.claude/commands/` | Refusal path only |
| C-07 | PHI-redaction hook | P60, MF | `scripts/hooks/phi-redaction.ts` | Blocks (does not redact); tested |
| C-08 | Slot-atomicity hook | P60, MF | `scripts/hooks/slot-atomicity.ts` | Tested |
| C-09 | Root `plugin.json`, configuration, scripts | P60, MF | root, `.claude-plugin/`, `scripts/` | Load tested |
| C-10 | Agent SDK integration | P60, MF | `scripts/agent-workflow.ts` | Run |
| C-11 | Sprint contracts, evaluator, self-healing | P60, MF | `docs/sprints/` | Contracts and evaluator run; **self-healing not implemented** |

## Functional requirements (F)
F-IDs are this project's numbering from the provisional business case. "Candidate" is the earlier ID taken from P60/MF.

| ID | Requirement | Candidate (source) | Implementation | Tests | State |
|---|---|---|---|---|---|
| F-01 | Registration, profile | CF-01 (P60, MF) | `application/services.ts` | `integration/security`, `persistence` | Tested |
| F-02 | Catalogue, filtering | CF-02 (P60, MF) | `services.ts`, `repository.ts` | `integration/booking` | Tested |
| F-03 | 14-day availability | CF-02 (P60, MF) | `domain/slots.ts` | `unit/slots`, `integration/booking` | Tested; UI shows 48 slots |
| F-04 | Atomic booking (AC-05) | CF-03 (P60, MF) | `slot_reservations` key | `integration/booking`, `concurrency` | Tested |
| F-05 | One-hour cancellation | CF-04 (P60, MF) | `domain/appointment.ts` | `unit/appointment`, `integration/booking` | Tested |
| F-06 | Same-doctor rescheduling | CF-04 (P60, MF) | `services.ts` | `integration/booking` | Tested |
| F-07 | Lifecycle | CF-05 (P60, MF) | `domain/appointment.ts` | `unit/appointment` | Tested |
| F-08 | Consultation notes | CF-06 (P60, MF) | `appointment.ts`, triggers | `integration/booking`, `persistence` | Tested |
| F-09 | Admin onboarding | CF-07 (P60) | `services.ts` | `integration/security`, `ui/booking` | Tested |
| F-10 | RBAC | CF-01, CF-08 (P60, MF) | `services.ts`, `api/server.ts` | `integration/security` | Tested |

## Non-functional (wording from SUP; P60 names the IDs without wording)
| ID | Implementation | Tests |
|---|---|---|
| NFR-01 | `domain/money.ts` | `unit/money` |
| NFR-02 | append-only triggers | `integration/persistence` |
| NFR-03 | `api/server.ts`, `logger.ts`, PHI hook | `integration/security`, `booking`, `unit/logger` |
| NFR-04 | `api/server.ts`, `services.ts` | `integration/security` |
| NFR-05 | `infrastructure/database.ts`, slot hook | `integration/persistence`, `hooks` |
| NFR-06 | `api/server.ts`, `logger.ts` | `integration/security` |
| NFR-07 | `/health` | `integration/health` |
| NFR-08 | layers, reservation key, triggers | `architecture/layers`, `concurrency`, `persistence` |

## Engineering candidates (Q)
| ID | Candidate | Source | State |
|---|---|---|---|
| Q-01 | Layer boundaries, rules outside controllers | P60 | Tested |
| Q-02 | Executable architecture rules | P60 | 5 tests |
| Q-03 | Business-rule and authorization tests | P60 | Tested; gaps in evidence index |
| Q-04 | CI that reports real results | P60, MF | Written, never run |

## Other AI-native items (SUP)
| Item | State |
|---|---|
| Playwright MCP configured and validated | Validated by project script |
| Planner → Generator → Evaluator | Run once (sprint 02) |
