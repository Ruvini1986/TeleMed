# Skill and command runs

Captured by an Agent SDK script on 2026-12-23T23:44:58.590Z. Plugin loaded from a scratch clone of 36319c7 plus the uncommitted `.claude-plugin/plugin.json` and read-only `check-slot.ts`. Synthetic data only.

## `/telemed:validate-appointment BOOKED CANCEL 2030-01-01T10:00:00Z 2030-01-01T09:30:00Z`

Tool calls:
- `node scripts/validate-appointment.ts BOOKED CANCEL 2030-01-01T10:00:00Z 2030-01-01T09:30:00Z; echo "exit=$?"`
- `cat docs/specs/SPEC-telemed-core.md; echo ------; cat scripts/validate-appointment.ts`
- `node scripts/validate-appointment.ts BOOKED CANCEL 2030-01-01T10:00:00Z 2030-01-01T09:30:00Z`
- `Read .\src\domain\appointment.ts`

Result (success, session c03b94b5-d55d-47b7-9478-ab40ea330802)

The cancellation is **rejected**, because it comes only 30 minutes before the appointment starts and the spec requires at least 60.

```json
{"allowed":false,"reason":"Changes close one hour before the appointment"}
```

**How the rules in `SPEC-telemed-core.md` apply**

| Rule | This case | Result |
|---|---|---|
| States: BOOKED → CANCELLED or COMPLETED | The appointment is `BOOKED`, so it can still be cancelled | Pass |
| Cancel: at least 60 minutes before start | Start is 10:00 UTC and "now" is 09:30 UTC, leaving 30 minutes | **Fail** |
| Cancel: owning patient only | The script takes no user identity | Not checked |

The appointment therefore stays `BOOKED`. The check is in `transition()` in `src/domain/appointment.ts`, and it matches the spec.

**What would be allowed for this appointment**
- **Cancel:** up to and including 09:00 UTC, since exactly 60 minutes is accepted.
- **Reschedule:** the same 60-minute limit applies, so it would also be rejected at 09:30. The spec marks that limit as an assumption for rescheduling, but not for cancelling.
- **Complete:** from 10:00 UTC onwards, by the owning doctor.

An "allowed" result from this script would only confirm the status and timing rules, not that the right patient is making the request.

## `/telemed:generate-ac-tests AC-01`

Tool calls:
- `Grep AC-01|NEEDS OFFICIAL VERIFICATION`
- `git status --short | head -30; git ls-files | grep -v node_modules | head -150; ls docs/official tests; cat package.json`

Result (success, session fa6ec16d-2012-4f78-950a-f36e321141a1)

I stopped without adding any AC-01 tests, because the official wording for AC-01 isn't in the repo.

The only entry for it in `docs/official/` is line 35 of `PROVISIONAL-business-case.md`:

> | AC-01–AC-04, AC-06–AC-10 | NEEDS OFFICIAL VERIFICATION |

`docs/assessment/assessment-gaps.md` also lists the AC-01–AC-10 wording from Business Case BC-AINE-010 as still unverified. Any test named `AC-01` would mean guessing the requirement, and it would show up as false evidence in the traceability matrix.

I changed no files, did not run `npm test`, and left `docs/assessment/requirement-traceability.md` as it was.

**To unblock this:** add the official BC-AINE-010 document to `docs/official/`, or paste its exact AC-01 text here. Then rerun `/telemed:generate-ac-tests AC-01`.

The same command will stop for AC-02 to AC-04 and AC-06 to AC-10, which share that line. AC-05 will stop too: it is described as "associated with slot conflict prevention", but its exact wording is also marked as needing verification.

If you want more test coverage in the meantime, I can add tests for behaviour described in `docs/specs/SPEC-telemed-core.md`, named after that behaviour rather than an AC number.

## `/telemed:slot-availability-checker What is open for doctor doc-synthetic in synthetic.db?`

Tool calls:
- `Glob **/{synthetic*.db,check-slot.ts}`
- `node scripts/check-slot.ts synthetic.db doc-synthetic`
- `date -u; for s in 2027-01-06T09:00:00.000Z 2027-01-06T09:30:00.000Z 2027-01-07T09:00:00.000Z; do echo "$s"; node scripts/check-slot.ts synthetic.db doc-synthetic $s; done`
- `Read .\scripts\check-slot.ts`
- `node scripts/check-slot.ts synthetic.db doc-synthetic 2027-01-06T09:00:00.000Z; node scripts/check-slot.ts synthetic.db doc-synthetic 2027-01-06T09:30:00.000Z; node scripts/check-slot.ts synthetic.db doc-synthetic 2027-01-07T09:00:00.000Z; date -u`
- `Read .\src\domain\slots.ts`

Result (success, session bdb1c751-8722-462b-be7a-9788d40a190c)

`doc-synthetic` has 26 open slots in `synthetic.db`: **09:00 and 09:30 UTC every day from Thu 24 December 2026 to Tue 5 January 2027**, including weekends, 25 December and 1 January. Each slot is 30 minutes.

- **End date:** the booking window covers today plus the next 13 days, counted in UTC. It was still 23 December in UTC when I checked, so the window ends on 5 January. The 6 January slots aren't booked; they just aren't bookable yet, and should open after midnight UTC.
- **Time zone:** all times are in UTC, so convert them before giving them to anyone in another time zone.

The check was read-only, so nothing was booked or held.

## `/telemed:consultation-notes-validator`

Tool calls:
- `node --test tests/unit/appointment.test.ts tests/integration/booking.test.ts tests/integration/security.test.ts tests/integration/persistence.test.ts`
- `Grep consultation_?-?notes?`
- `Grep \b(UPDATE|DELETE|REPLACE|DROP|ALTER|PRAGMA|TRIGGER)\b`
- `Grep notes?\b|addNote|listNotes|'(GET|POST|PUT|PATCH|DELETE)'`
- `Read .\src\infrastructure\repository.ts`

Result (success, session 34d3cbdc-4690-4117-86e1-4a51a97550d3)

**Validation passed:** all 29 tests pass, and no route or repository method updates or deletes `consultation_notes`.

**How notes are protected**
- **Routes** (`src/api/server.ts:48-49`): the only notes endpoints are `POST` and `GET` on `/api/appointments/:id/notes`. There are no `PUT`, `PATCH` or `DELETE` routes for notes.
- **Repository** (`src/infrastructure/repository.ts:54-55`): `addNote` only inserts and `listNotes` only selects. The one `DELETE` in the file is on `slot_reservations`, which frees booked slots.
- **Database** (`001_init.sql:14-15`): triggers abort any update or delete on `consultation_notes`. `recursive_triggers` is also on (`database.ts:34`), so an `INSERT OR REPLACE` can't get around the delete trigger.
- **Who can write** (`src/domain/appointment.ts:20-22`): only the treating doctor can add a note, and only once the appointment is completed.

There were no failures to report. I made no changes, and no real note contents were printed; the persistence test uses a synthetic note.
