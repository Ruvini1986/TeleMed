# Assessment Gaps

Commits: `4847e54` (original files), `36319c7` (implementation), `144dea7` (remediation, 31 files; working tree clean afterwards). All local; nothing pushed.

## Official sources (all missing)
| Source | Leaves unverified |
|---|---|
| Assessment rubric | 21 parameters, marks per parameter, evidence rules |
| Business Case BC-AINE-010 | Requirements, AC-01–AC-10 and NFR wording |
| Course instructions | Assessed components, no-hand-coding rule, self-healing workflow, 10-test-file rule |
| Claude Code Harness guide | Installation and required components; no course Harness is installed |

The documents in `docs/official/` are provisional substitutes. **All 100 marks are BLOCKED.**

## Work not done
- Self-healing workflow: not implemented; its definition is unknown.
- CI: never run.
- Screenshots and browser traces: none.
- Sprint 01 Evaluator not re-run after its fixes.
- `generate-ac-tests` has not generated tests (official AC wording missing).
- 15 test files are committed: 14 in `36319c7` and one more in `144dea7`. Whether this meets a "10 test files across history" rule is unverified.
- Plugin directory publication: the validator reports a short README, no licence, no icon and no install line. Not addressed, because no available source requires publication.
- Open code findings: `docs/evidence/evidence-index.md`.

## Product limits
- Choices marked "assumption" in the spec need confirmation.
- Local use only: no HTTPS; login throttle resets on restart.
