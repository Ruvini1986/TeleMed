---
name: consultation-notes-validator
description: Verifies consultation note rules (owning doctor, completed only, append-only, never logged). Use after changing notes, roles or logging.
---
1. Run `node --test tests/unit/appointment.test.ts tests/integration/booking.test.ts tests/integration/security.test.ts tests/integration/persistence.test.ts`.
2. Confirm no route or repository method updates or deletes `consultation_notes`.
3. Report failures with their output. Never print real note contents.
