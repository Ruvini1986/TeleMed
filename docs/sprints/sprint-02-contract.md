# Sprint 02 Contract: missing role tests (written before implementation)

Only `tests/integration/security.test.ts` may change. No file under `src/` may change.

| # | Done when | Verified by |
|---:|---|---|
| 1 | A test shows a doctor cannot book or cancel an appointment (403) | `npm test` |
| 2 | A test shows a patient cannot add a consultation note to their own appointment (403) | `npm test` |

## Result
Planner, Generator and Evaluator ran through `scripts/agent-workflow.ts --apply` in a scratch clone (`docs/evidence/sprint-02-*.md`). The generated test change was reviewed and copied here; `npm test` results are in `docs/evidence/tests-and-coverage.txt`. No file under `src/` changed.
