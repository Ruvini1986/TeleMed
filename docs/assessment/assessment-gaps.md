# Assessment Gaps

## Still unverified
The documents in `docs/official/` are provisional. They do not replace:
- the official rubric (21 parameters, individual marks, evidence rules);
- Business Case BC-AINE-010 (exact requirements, AC-01–AC-10 wording, NFR wording);
- course instructions (no-hand-coding rule, assessed components, the 10-test-file rule);
- the Claude Code Harness guide and installation source. No course Harness is installed.

So no mark is verified, and all 100 remain BLOCKED.

## Evidence gaps
- CI: `.github/workflows/ci.yml` has never run (no remote repository).
- Tests and code are uncommitted, so "10 test files across history" is not met.
- Agents, skills and commands have not been exercised through Claude Code.
- Planner and Generator have not been run through the SDK script.
- One sprint contract; no screenshots; no self-healing workflow (not in the provisional list).

## Product limits
- Choices marked "assumption" in `docs/specs/SPEC-telemed-core.md` need confirmation.
- Local use only: no HTTPS, no registration rate limit, login throttle resets on restart.
- The UI shows the first 48 open slots.
