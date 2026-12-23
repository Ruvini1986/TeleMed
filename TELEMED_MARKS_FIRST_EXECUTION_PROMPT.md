# TeleMed Capstone — Minimum-Scope, Marks-First Assessment Prompt

## Mission

Prepare the existing TeleMed capstone for the official assessment with the **smallest amount of work that can genuinely earn the available marks**.

The goal is NOT to build a large, production-grade telemedicine platform. Do NOT expand the project unnecessarily. Do NOT add features, modules, infrastructure, dependencies or lengthy documentation unless the official assessment rubric explicitly awards marks for them.

Work from the existing project. Preserve working code. Implement only verified assessment requirements and produce genuine evidence.

**Time budget: approximately 60 minutes.** Spend the time on the highest-value marks first. If the official assessment requires more time, complete the highest-priority subset and clearly list the remaining work. Never pretend all requirements are complete.

## Rules that must be followed

1. The official assessment rubric and official Business Case are the source of truth.
2. Find the actual official rubric, Business Case BC-AINE-010 and course/Claude Code instructions in the project and supplied materials.
3. Extract the exact assessment criteria, all 21 parameters, marks, required artifacts and evidence rules. Do not invent missing criteria or marks.
4. If the rubric or Business Case is unavailable, mark affected items `BLOCKED — official source unavailable`. Do not guess.
5. Inspect the existing repository before changing files. Preserve existing work and uncommitted changes.
6. Reuse existing working code, Harness components, agents, skills, commands, hooks, tests and documentation.
7. No unnecessary redesign, rewrite, refactor, modules, UI polish, microservices, infrastructure or dependencies.
8. No empty placeholder files or meaningless tests created just to increase file/test counts.
9. Do not fabricate screenshots, test results, coverage, CI results, Harness runs, Git history, pull requests or assessment evidence.
10. Use synthetic test data only. Do not expose passwords, tokens, medical history or consultation note contents.
11. Do not deploy or modify Azure, shared services, external environments or other developers' work.
12. Git safety: inspect branch and status first. Never commit, push, merge, rebase, reset, clean, delete branches or change remotes. Do not overwrite uncommitted changes.
13. Minimize tokens: targeted searches, short file reads, focused tests, no huge directory dumps, no repeated reading of unchanged files, concise updates.
14. Do not ask for approval after each phase. Ask only if an essential decision cannot safely be made.
15. Do not claim a Distinction or a score unless every relevant criterion is supported by genuine evidence.

## Marks-first strategy

Known category totals in the supplied project brief (verify against the actual official rubric):

| Category | Marks | Strategy |
|---|---:|---|
| Claude Code Specifications | 40 | Highest priority |
| Business Understanding | 20 | Highest priority |
| Architectural Discipline | 8 | Do only required architecture evidence |
| Technical Implementation | 26 | Focus on rubric-required working flows |
| CI/CD | 6 | Implement/verify only what rubric requires |
| Total | 100 | |

These are category totals only. Obtain the exact 21 parameters and individual marks from the official rubric. Do not assume the summary is the official detailed rubric.

For each criterion calculate:
- marks available;
- whether existing work already satisfies it;
- smallest missing action;
- evidence required;
- time/effort estimate;
- status: `PASS`, `PARTIAL`, `FAIL` or `BLOCKED`.

Prioritize by **marks gained per unit of effort**, while respecting dependencies and mandatory criteria. Do not spend time polishing a low-mark feature while a high-mark, easy-to-prove criterion is missing.

## Execution — strict 60-minute timebox

### 0–7 minutes: Inspect and identify marks

- Confirm repository path, current branch and Git status.
- Identify uncommitted changes; preserve them.
- Inspect only top-level structure and key project/config files.
- Locate official rubric, Business Case and course instructions.
- Inspect existing app, tests, CI, `.claude/`, Harness and MCP setup.
- Produce a compact list: criterion, marks, existing evidence, gap, priority.

Do not start implementing before identifying the highest-value rubric gaps.

### 7–15 minutes: Build the minimum assessment map

Create or update one concise file:

`docs/assessment/marks-first-plan.md`

Include:
- all official criteria and individual marks;
- existing evidence;
- exact missing item;
- minimum action;
- evidence needed;
- priority by marks/effort;
- PASS/PARTIAL/FAIL/BLOCKED.

If official criteria are missing, record the missing source and do not fabricate the matrix.

### 15–35 minutes: Complete highest-value criteria only

Prioritize Claude Code Specifications (known category: 40 marks) and Business Understanding (known category: 20 marks), subject to the actual rubric.

For Claude Code/Harness:
- Inspect the installed course Harness and official course instructions first.
- Verify which agents, skills, commands, hooks, plugin/configuration, SDK integration and workflows are actually assessed.
- Reuse existing components.
- Create or fix only missing components explicitly required by the rubric.
- Ensure each created component performs a meaningful task; no empty placeholders.
- Run the smallest relevant validation and record actual results.
- Do not invent Harness commands or installation steps.

The supplied brief mentions booking-agent, appointment-state-validator-agent, slot-availability-checker, consultation-notes-validator, `/validate-appointment`, `/generate-ac-tests`, PHI-redaction and slot-atomicity hooks, plugin/configuration, Agent SDK scripts, sprint/evaluator/self-healing workflows. Treat these as candidates to verify—not automatic instructions to build all of them. Only do items that the official assessment/course materials require.

For Business Understanding:
- Use the actual Business Case wording.
- Extract only required business goals, actors, business rules, acceptance criteria and constraints.
- Map them to existing implementation and tests.
- Create only concise missing traceability evidence.
- Do not build every possible TeleMed feature merely because it appears in a broad project prompt.

### 35–48 minutes: Technical and architecture marks

Inspect the rubric and current application. Implement only the smallest changes needed for criteria with worthwhile marks.

Potential business rules from the supplied brief (verify against official sources):
- authentication and role-based authorization;
- patient privacy / no cross-patient access;
- doctor and slot availability;
- prevention of duplicate/concurrent slot bookings;
- appointment cancellation/rescheduling rules;
- valid appointment state transitions;
- doctor ownership and immutability of consultation notes;
- sensitive health data redaction.

Do not implement a feature if it is not required by the rubric or Business Case. Prefer a focused fix and a focused test over a broad rewrite. Respect existing architecture; do not introduce a new architecture merely for appearance.

### 48–55 minutes: Tests and CI/CD marks

- Run only focused tests relevant to changed criteria.
- Check existing CI configuration and actual pipeline evidence.
- Add or correct CI configuration only if explicitly required and feasible.
- Run a full suite only if time permits and it is safe.
- Never connect tests to shared/external services.
- Record exact commands, actual pass/fail results and any environmental limitations.
- Do not claim CI passed without a real successful run.

### 55–60 minutes: Evidence and final score-gap report

Update only the minimal useful Markdown artifacts:
- `PROJECT_STATUS.md` (if present; otherwise create a concise one).
- `docs/assessment/marks-first-plan.md`.
- `docs/assessment/final-assessment-report.md`.
- `docs/evidence/evidence-index.md` only if evidence needs an index.

Do not create duplicate docs if equivalent files already exist.

For every official criterion:
- show its marks;
- status;
- exact evidence path or test output;
- remaining gap;
- next smallest action.

Provide:
- marks covered by verified PASS criteria;
- marks partially covered;
- blocked/unverified marks;
- no speculative predicted score;
- exact evidence to submit;
- next 3 highest-value tasks if the hour is insufficient.

## Scope control — what NOT to do

Unless the official rubric explicitly requires it, do NOT:
- rebuild the application from scratch;
- implement every screen or every feature in the original broad prompt;
- split into microservices;
- add payment processing, video calling, notifications or integrations;
- add complex deployment/cloud infrastructure;
- redesign the UI;
- add dependencies for convenience;
- create extensive architecture/requirements documents;
- create extra agents, skills, hooks or tests beyond assessed requirements;
- create fake sprint history or PRs;
- spend time on cosmetic improvements instead of marks.

## Final quality gate

Before finishing:
- Confirm no existing/uncommitted work was lost.
- Confirm every claimed PASS has real evidence.
- Confirm no official criterion was invented.
- Confirm test outcomes are exact and truthful.
- Confirm all remaining gaps are visible.
- Stop at the time limit; do not expand scope.

## Start instruction

Start now. Inspect the repository and official assessment sources. Identify the easiest/highest-value marks first. Then perform only the minimum changes needed to satisfy those criteria and generate the evidence. Do not turn this into a large product-development project.
