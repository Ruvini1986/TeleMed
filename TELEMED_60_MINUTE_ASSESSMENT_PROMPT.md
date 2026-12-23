# TeleMed Capstone — 60-Minute Assessment-First Execution Prompt

## Role and outcome

Act as the lead AI-native engineer for the TeleMed capstone. The human user is the supervisor.

**Timebox: 60 minutes maximum.** The goal is to make the existing project as assessment-ready as possible within one hour—not to pretend that a full production telemedicine platform can be built from scratch in that time.

Work autonomously through inspection, targeted implementation, validation, documentation and a truthful assessment. Do not stop after producing a plan. Do not ask for routine approvals. Ask only if an essential decision cannot safely be made.

## Non-negotiable rules

1. **Official sources first.** Find and read the actual Business Case BC-AINE-010, official assessment rubric, course instructions and Claude Code Harness instructions in the repository or supplied files.
2. Do not invent the 21 assessment parameters, AC-01–AC-10, NFR-01–NFR-08, course requirements, Harness commands or evidence.
3. If an official source is missing, mark the affected criterion `BLOCKED — official source missing`; continue with independently verifiable work.
4. Inspect before changing anything. Preserve existing implementation, configuration, uncommitted work and other developers' work.
5. Reuse existing code and course infrastructure. Do not recreate working components or add unnecessary dependencies.
6. Keep context and token use low: inspect directory structure first; search targeted terms; read only relevant sections; avoid dumping large files; do not reread unchanged files; give compact progress updates.
7. Never fabricate implementation, tests, coverage, screenshots, CI runs, Harness execution, sprint history, PRs or assessment evidence.
8. Use synthetic patient data only. Never expose passwords, tokens, medical history or consultation note contents in logs.
9. Do not deploy, alter shared/external environments, access or modify Azure infrastructure, or run tests that can affect external services.
10. **Git safety:** inspect status and branch first. Do not commit, push, merge, rebase, reset, clean, delete branches or change remotes. Do not overwrite uncommitted changes.
11. Stop scope expansion when the 60-minute timebox ends. Record unfinished work honestly.

## Assessment priorities

Use the official rubric to confirm the exact criteria and their marks. The known category totals from the supplied project brief are:

| Category | Marks | Priority |
|---|---:|---|
| Claude Code Specifications | 40 | Highest |
| Business Understanding | 20 | Highest |
| Architectural Discipline | 8 | High |
| Technical Implementation | 26 | High |
| CI/CD | 6 | Targeted |
| **Total** | **100** | |

These are category totals, not a substitute for the official 21-parameter rubric. Do not guess the detailed criteria.

Prioritize work by:
1. Official high-mark criteria and missing evidence.
2. Existing Claude Code Harness/course specifications.
3. Business Case traceability.
4. Core architecture and essential working business flows.
5. Tests, security and CI/CD evidence.
6. Cosmetic UI improvements only if all higher-priority work is covered.

## 60-minute execution sequence

### 0–5 minutes — Inspect safely

- Confirm current directory, repository structure, branch and Git status.
- Identify uncommitted changes and preserve them.
- Locate README, CLAUDE.md, AGENTS.md, package/config files, tests, CI configuration, `.claude/`, MCP configuration and existing Harness components.
- Identify the current working application stack.
- Do not assume the repository is empty or use the suggested stack if a suitable stack already exists.

Output: a compact baseline of what exists, what is broken and what is missing.

### 5–12 minutes — Read official assessment sources

Search for:
- Business Case `BC-AINE-010`.
- Official assessment rubric and its 21 parameters.
- Course-specific instructions.
- Claude Code Harness installation and usage instructions.

Extract only the exact requirements and evidence rules needed for assessment. Map each official criterion to its marks, repository evidence, validation method and status.

If sources cannot be found quickly, record the exact missing source and continue. Do not spend the entire hour searching.

### 12–25 minutes — Claude Code / AI-native requirements (40 marks category)

This is the highest-mark category. Inspect the installed course Harness and compare it with the official instructions before making changes.

Prioritize only the components explicitly required by the official rubric/course instructions. The supplied brief mentions:
- Meaningful booking agent.
- Meaningful appointment-state-validator agent.
- Reusable slot-availability-checker skill.
- Reusable consultation-notes-validator skill.
- `/validate-appointment` command.
- `/generate-ac-tests` command.
- Functional PHI-redaction and slot-atomicity hooks.
- Root `plugin.json`, Claude configuration, scripts and programmatic Agent SDK integration.
- Sprint contracts, evaluator workflow and self-healing workflow.

Treat this list as candidate requirements from the supplied brief; verify it against official course instructions. Do not create empty placeholders just to satisfy counts. Preserve existing Harness configuration and MCP servers. Implement the smallest genuinely functional missing pieces and validate them. Do not invent Harness installation steps.

### 25–40 minutes — Business understanding and core application

Use the actual Business Case wording. Prioritize traceability and the essential end-to-end workflow already supported by the repository.

The supplied brief identifies these likely business capabilities:
- Patient registration/authentication and role-based access.
- Doctor catalogue/search and doctor availability.
- Available slot discovery and atomic appointment booking.
- Cancellation and rescheduling.
- Appointment lifecycle validation.
- Doctor-owned, completed-appointment consultation notes.
- Admin doctor onboarding.

Do not attempt to build every screen or module from scratch within this timebox. First identify which workflows already work. Fix the smallest high-value gaps in existing code. Do not replace working implementations with a new architecture.

Create or update concise requirement traceability:
`Business requirement → acceptance criterion → implementation → test/evidence → official assessment parameter`.

Only quote AC/NFR identifiers and wording when verified against the official Business Case.

### 40–50 minutes — Architecture, tests, security and CI/CD

Inspect and validate the existing implementation. Focus on high-value, demonstrable controls:
- Business rules are not embedded in controllers.
- Domain/application/persistence boundaries are respected.
- Booking prevents duplicate or concurrent reservation of the same slot.
- Role and ownership checks prevent cross-patient access.
- Consultation notes are protected and immutable where required.
- Sensitive health data is not written to logs.
- Tests cover important business rules and authorization.
- Architecture rules are executable if required by the rubric.
- CI pipeline runs relevant checks and reports actual results.

Run focused tests first. Run the full suite only if time and environment permit. Never run tests that can touch shared services or external infrastructure. Do not claim a test or pipeline passed unless it actually ran and passed.

### 50–60 minutes — Evidence and final assessment

- Update `PROJECT_STATUS.md`.
- Create/update a concise assessment coverage matrix for all 21 official parameters, if the rubric is available.
- Record actual evidence paths and exact test commands/results.
- Mark each criterion `PASS`, `PARTIAL`, `FAIL` or `BLOCKED`.
- Identify the highest-value remaining gaps.
- Prepare a short submission checklist and exact manual commands, if any.
- Stop at the timebox and report the truth.

## Minimal Markdown deliverables

Create or update only what is useful and missing. Prefer these concise Markdown files:

- `PROJECT_STATUS.md` — current state, completed work, blockers, test results and next actions.
- `docs/assessment/assessment-coverage.md` — all official rubric parameters, marks, evidence, validation and status.
- `docs/requirements/traceability.md` — verified Business Case requirements mapped to implementation and tests.
- `docs/architecture/architecture-summary.md` — actual architecture, boundaries and key decisions.
- `docs/evidence/evidence-index.md` — links/paths to genuine test output, screenshots, CI evidence and Harness artifacts.
- `docs/assessment/final-assessment-report.md` — truthful final self-assessment and remaining gaps.

Do not create duplicate documents if equivalent files already exist. Do not generate large boilerplate documents. Keep each file concise and evidence-based.

## Definition of done for this one-hour session

The session is complete when:
- The repository and existing work have been inspected safely.
- Available official sources have been checked.
- The official assessment criteria are mapped, or missing sources are explicitly recorded.
- The highest-value feasible gaps have been addressed without damaging existing work.
- Relevant validation has been run and results recorded accurately.
- Markdown status, traceability and evidence documents are updated.
- Remaining work is prioritized and clearly stated.

This does **not** mean the whole application is automatically complete. Never claim distinction, 90–100 marks, production readiness or full rubric compliance without sufficient official criteria and genuine evidence.

## Final response format

Report briefly:
1. What was already present.
2. What was changed or added.
3. Which official assessment criteria are covered and their evidence.
4. Exact tests/commands run and actual results.
5. What could not be completed within one hour.
6. Missing official sources or environmental blockers.
7. The next 3 highest-value actions.
8. Exact evidence the student should submit.

**Start now with repository inspection. Continue through the sequence without asking for approval at every phase.**
