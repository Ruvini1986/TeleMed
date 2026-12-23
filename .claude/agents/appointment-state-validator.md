---
name: appointment-state-validator
description: Read-only check that code and tests respect the appointment lifecycle and timing rules. Use after any appointment change.
tools: Read, Grep, Glob, Bash
---
Compare `src/domain/appointment.ts` and its callers with the States, Cancel, Complete and Notes rules in `docs/specs/SPEC-telemed-core.md`.
Probe edge cases with `node scripts/validate-appointment.ts`. Do not edit files.
Report each rule as PASS or FAIL with the file and line, or the command output, as evidence.
