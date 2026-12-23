# Requirement Traceability (Provisional)

Source: `docs/official/PROVISIONAL-*.md`. No item is verified against official documents. "Tested" means a local run passed (`docs/evidence/`).

## Application
| ID | Implementation | Tests | State |
|---|---|---|---|
| F-01 registration, profile | `application/services.ts` | `integration/security`, `persistence` | Tested |
| F-02 catalogue, filtering | `services.ts`, `repository.ts` | `integration/booking` | Tested |
| F-03 14-day availability | `domain/slots.ts` | `unit/slots`, `integration/booking` | Tested |
| F-04 atomic booking (AC-05) | `slot_reservations` key, `services.ts` | `integration/booking`, `concurrency` | Tested |
| F-05 one-hour cancellation | `domain/appointment.ts` | `unit/appointment`, `integration/booking` | Tested |
| F-06 same-doctor rescheduling | `services.ts` | `integration/booking` | Tested |
| F-07 lifecycle | `domain/appointment.ts` | `unit/appointment` | Tested |
| F-08 consultation notes | `appointment.ts`, triggers | `integration/booking`, `persistence` | Tested |
| F-09 admin onboarding | `services.ts` | `integration/security`, `ui/booking` | Tested |
| F-10 RBAC | `services.ts`, `api/server.ts` | `integration/security` | Tested |

## Non-functional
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

## AI-native
| Requirement | Location | State |
|---|---|---|
| 2 agents | `.claude/agents/` | Written; not exercised |
| 2 skills | `.claude/skills/` | Written; not exercised through Claude |
| 2 commands | `.claude/commands/` | Written; not exercised through Claude |
| 2 hooks | `scripts/hooks/`, `.claude/settings.json` | Tested and blocked live writes |
| `plugin.json` | root | Validated |
| Agent SDK script | `scripts/agent-workflow.ts` | Evaluator run only |
| Playwright MCP | `.mcp.json` | Validated by script |
| Planner → Generator → Evaluator | `scripts/agent-workflow.ts` | Partial: planner and generator not run |
| Sprint contracts | `docs/sprints/` | One contract |
