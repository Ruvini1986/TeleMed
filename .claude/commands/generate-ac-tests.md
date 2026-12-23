---
description: Generate tests for one requirement or acceptance criterion
argument-hint: <AC or NFR or F identifier>
---
Find $ARGUMENTS in `docs/official/`. If its wording is marked NEEDS OFFICIAL VERIFICATION, stop and say so; do not invent it.
Otherwise add focused tests under `tests/` whose names start with the identifier, run `npm test`, report the actual output and update `docs/assessment/requirement-traceability.md`.
