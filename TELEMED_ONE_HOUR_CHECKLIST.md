# TeleMed — One-Hour Assessment Checklist

Use this as a quick companion to `TELEMED_60_MINUTE_ASSESSMENT_PROMPT.md`.

## Before starting
- [ ] Open the correct TeleMed repository in Claude Code.
- [ ] Confirm the working directory and current branch.
- [ ] Check `git status`; preserve all existing/uncommitted changes.
- [ ] Do not authorize commits, pushes, merges, deployments or shared-environment changes.

## Timebox
- [ ] 0–5 min: inspect repo, stack, existing app, Harness, tests, CI and Git state.
- [ ] 5–12 min: locate official Business Case, rubric, course instructions and Harness guide.
- [ ] 12–25 min: focus on verified Claude Code/Harness criteria (40-mark category).
- [ ] 25–40 min: verify Business Case requirements and essential working flows (20-mark category).
- [ ] 40–50 min: architecture, focused tests, security and CI/CD.
- [ ] 50–60 min: evidence index, coverage matrix, status and final gap report.

## Evidence to capture (only if genuinely available)
- [ ] Official rubric with all 21 parameters and marks.
- [ ] Business Case requirements and acceptance criteria.
- [ ] Existing/working Claude agents, skills, commands and hooks.
- [ ] Harness configuration and actual execution evidence.
- [ ] Application workflow evidence.
- [ ] Test command output and actual pass/fail counts.
- [ ] Architecture test output.
- [ ] CI pipeline result.
- [ ] Browser screenshots or Playwright output, if actually captured.

## Status labels
- `PASS` — requirement verified with genuine evidence.
- `PARTIAL` — some implementation/evidence exists, but a gap remains.
- `FAIL` — checked and does not meet the requirement.
- `BLOCKED` — cannot verify because a required source, dependency or environment is unavailable.

## Keep scope under control
- [ ] Do not rebuild features that already work.
- [ ] Do not create empty placeholder files to meet component counts.
- [ ] Do not add dependencies without a clear rubric-backed reason.
- [ ] Do not run external/shared-environment tests.
- [ ] Do not fabricate screenshots, test results, coverage, CI or Harness evidence.
- [ ] Stop after 60 minutes and list the remaining highest-value work.

## Submission readiness
- [ ] `PROJECT_STATUS.md` updated.
- [ ] Assessment coverage matrix updated against the official rubric.
- [ ] Requirement traceability updated from official source wording.
- [ ] Evidence index points to genuine evidence.
- [ ] Final report lists PASS/PARTIAL/FAIL/BLOCKED honestly.
- [ ] Exact manual steps and commands are documented.
