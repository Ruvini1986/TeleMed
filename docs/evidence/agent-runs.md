# Project agent runs (2026-12-24)

Both agents in `.claude/agents/` were run as subagents of the authoring Claude Code session, on review-only tasks. Code: `36319c7` plus the uncommitted `check-slot.ts` change and test. These are **summaries of their reports**, not raw logs.

## appointment-state-validator
- States, Cancel (with reschedule limit), Complete and Notes rules: all PASS, probed with `validate-appointment.ts` and an in-memory app.
- `node --test tests/unit/appointment.test.ts`: 10/10.
- Observation: `scripts/validate-appointment.ts` does not validate `nowISO`; a bad value is refused with a misleading reason.

## booking-agent
- No defect in booking, cancel or reschedule rules.
- `npm run typecheck`: exit 0. `npm test`: 68/68.
- Findings (from reading, not reproduced): the UI shows only the first 48 slots; a write lock held over 5 s returns 500, not 409.
- Test gaps: no concurrent reschedule test; no test of rescheduling to the same slot or outside the window.
