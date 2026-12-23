<!-- Run by scripts/agent-workflow.ts in a scratch clone of 36319c7; copied unchanged. -->
# planner output

- Contract: docs/sprints/sprint-02-contract.md
- Run: 2026-12-23T23:46:02.775Z
- Session: 719651af-b8f8-4f8a-8316-639c386714d4
- Turns: 9

**Both contract items are unmet.** The only 403 assertions I found are in `tests/integration/security.test.ts` (lines 39–41): patient onboarding a doctor, doctor reading a profile, and patient completing an appointment.

The contract doesn't actually name a spec. I used `docs/specs/SPEC-telemed-core.md`, the only one in `docs/specs/`. Its relevant rules are that cancelling belongs to the owning patient (line 18) and notes to the owning doctor (line 20).

## Plan
Only `tests/integration/security.test.ts` changes. Add two tests using the existing `doctor`, `alice` and `id` fixtures.

**1. A doctor cannot book or cancel**
- `POST /api/appointments` with `doctor.token` and `{ doctorId: doctor.id, slotStart: '2030-01-02T09:30:00.000Z' }` should return 403. The slot is valid and free, so invalid input can't cause the refusal.
- `POST /api/appointments/${id}/cancel` with `doctor.token` should return 403. Use the treating doctor, so ownership can't be what blocks the request.

**2. A patient cannot add a note to their own appointment**
- `POST /api/appointments/${id}/notes` with `alice` and `{ body: 'x' }` should return 403.

**Verify:** run `npm test`. From reading `services.ts`, both tests should pass without source changes, but I haven't run anything.

**Limit of item 2:** it shows the refusal the contract asks for, but it can't tell which check produced it. If `require(actor, 'DOCTOR')` in `addNote` were removed, `canWriteNote` would still return 403 because Alice isn't the treating doctor. Asserting the error message as well would pin it to the role check, if the response includes it and you want that stricter test.

No files were edited.
