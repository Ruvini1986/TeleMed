# evaluator output

- Contract: docs/sprints/sprint-01-contract.md
- Run: 2026-12-23T23:30:44.531Z
- Session: 085df9f3-9f9f-4159-b094-43efd4e3df37
- Turns: 43

**Nothing here has been run.** PASS means the code and tests look adequate on reading, and a run is still needed to confirm it. `docs/evidence/` is empty, so under CLAUDE.md's evidence rule none of the nine is verified yet.

| # | Criterion | Verdict | Reason |
|---:|---|---|---|
| 1 | Rules work through the HTTP API | **PARTIAL** | Main flows are tested. The 60-minute cancel and reschedule limit, completion before start and the 14-day window have unit tests only, not HTTP tests. |
| 2 | Concurrent booking has one success | **PASS** (needs run) | The HTTP test is in one process with synchronous SQLite, so it proves little alone. The worker test uses separate connections, but calls `reserveSlot` rather than `book`. |
| 3 | Cross-patient and wrong-role access refused | **PASS** (needs run) | Ownership and role checks are on the server and the main cases are tested. A doctor trying to book or cancel, and a patient trying to add a note, are untested. |
| 4 | History cannot be updated or deleted | **PARTIAL** | Plain `UPDATE` and `DELETE` are blocked, but `INSERT OR REPLACE` gets round the triggers (defect 1). |
| 5 | No health data in logs | **PASS** (needs run) | Only route patterns, status, timing and error names are logged, and tests check for leaked values. |
| 6 | At least 20 unit and 3 architecture tests, with coverage | **PARTIAL** | By count there are about 31 unit and 5 architecture tests. Whether they pass and meet the 90% line and 85% branch thresholds needs `npm run test:coverage`. |
| 7 | Patient can register and book in a browser | **PASS** (needs run) | The UI and `booking.spec.ts` selectors match. It needs Edge, or `BROWSER_CHANNEL` set to another browser. |
| 8 | Both hooks block or redact as designed | **PARTIAL** | The tested cases look right. The PHI hook checks one line at a time, so a multi-line `log({ … medicalHistory })` passes. Both fail open on bad input and ignore shell-based writes. The tests don't exercise the Claude Code wiring. |
| 9 | Playwright MCP drives the running UI | **PARTIAL** | The script only navigates and takes a snapshot, with no clicking or typing. It needs `npm run validate:mcp`. |

## Defects in `src/`

1. **Append-only protection can be bypassed**: `infrastructure/database.ts:34` and `migrations/001_init.sql:10-15`. SQLite's `REPLACE` doesn't fire delete triggers unless `PRAGMA recursive_triggers = ON`, so a note, event or profile version can be silently overwritten. Set the pragma and add a test; the applied migration doesn't need editing.

2. **Login has no throttling and blocks the server**: `api/server.ts:33` and `infrastructure/security.ts:12,16`. Password guessing is unlimited, and each attempt on a known email runs `scryptSync` on the event loop, so a flood stalls every request.

3. **Request text can be corrupted**: `api/server.ts:18-20`. `raw += chunk` decodes each chunk separately, so a multi-byte character split across chunks is damaged, possibly permanently in a note. The 16,384 limit also counts characters, not bytes. Collect the buffers and decode once.

4. **A profile update can blank medical history**: `application/services.ts:17` and `89-92`. A `PUT` without `medicalHistory` saves `''` as the current value. Older versions remain, but the API doesn't expose them.

5. **Registered emails can be discovered**: `application/services.ts:23` says an email is already registered. At `:77`, an unknown email also skips `scrypt`, so login timing reveals which accounts exist.
