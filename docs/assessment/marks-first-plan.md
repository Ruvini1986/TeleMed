# Marks-First Plan

## Category marks
Source: the "supplied project brief" as quoted in `TELEMED_60_MINUTE_ASSESSMENT_PROMPT.md` and `TELEMED_MARKS_FIRST_EXECUTION_PROMPT.md`. Not verified against the official rubric.

| Priority | Category | Marks | Status |
|---:|---|---:|---|
| 1 | Claude Code Specifications | 40 | BLOCKED |
| 2 | Technical Implementation | 26 | BLOCKED |
| 3 | Business Understanding | 20 | BLOCKED |
| 4 | Architectural Discipline | 8 | BLOCKED |
| 5 | CI/CD | 6 | BLOCKED |
| | **Total** | **100** | |

## Individual parameters
All 21 parameters (P-01 to P-21) are **UNVERIFIED**: names, individual marks and evidence rules are unknown. Fill them from the official rubric only.

## Order of work
| Step | Work | Category | Depends on |
|---:|---|---|---|
| 1 | Obtain official sources and map the 21 parameters | All | You |
| 2 | Agents, skills, commands, hooks, plugin and SDK script, each run and logged | Specifications (40) | Course and Harness instructions |
| 3 | Business Case traceability and short specs | Business Understanding (20), Specifications | Business Case |
| 4 | Booking, appointment states, roles, consultation notes, with tests | Technical (26), Architecture (8) | Step 3 |
| 5 | CI pipeline with a real run | CI/CD (6) | Step 4, a remote repository |
| 6 | Evidence index and final PASS/PARTIAL/FAIL/BLOCKED report | All | Steps 1–5 |

Stack: TypeScript on Node 26. Progress against this order is in `PROJECT_STATUS.md`.
