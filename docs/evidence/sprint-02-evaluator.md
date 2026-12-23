<!-- Run by scripts/agent-workflow.ts in a scratch clone of 36319c7; copied unchanged. -->
# evaluator output

- Contract: docs/sprints/sprint-02-contract.md
- Run: 2026-12-23T23:46:47.340Z
- Session: 63c4b9cb-a71b-4e10-9434-007a624a14a5
- Turns: 17

**Both contract items pass by code reading.** I didn't run anything, so `npm test`, the stated verification for both, still needs a run.

| # | Verdict | Evidence |
|---:|---|---|
| 1 | **PASS** | `security.test.ts:50-53` asserts 403 for a doctor booking and cancelling. The cancel targets that doctor's own appointment, and `services.ts:135` and `:151` reject on role. |
| 2 | **PASS** | `security.test.ts:55-57` asserts 403 for Alice adding a note to the appointment she books at line 21. `services.ts:163` rejects on role. |

**Limits on these tests**
- **Role guard for notes:** test 2 would still pass if `services.ts:163` were deleted, because `canWriteNote` (`appointment.ts:21`) also returns 403. It proves the behaviour, but not that particular guard.
- **Setup:** line 21 never checks that the booking succeeded. Both tests would still get 403 with `id` undefined.
- **Change restriction:** I couldn't check that only `security.test.ts` changed and nothing under `src/` did. That needs `git status` or a diff against the pre-sprint commit.

**Defects and weaknesses in `src/`**
1. **Account lockout by anyone** (`application/services.ts:85-92`): throttling is keyed only on email, so five bad passwords lock the real user out for 15 minutes, repeatably. The in-memory map also has no size limit and resets on restart.
2. **Slot hoarding** (`application/services.ts:134-146`): there is no booking limit per patient and no overlap check. One self-registered account can reserve every slot of every doctor.
3. **Empty signing secret accepted** (`main.ts:8`): `??` lets `TOKEN_SECRET=""` through, so anyone could forge a token, including an admin one. Short secrets aren't rejected either.
4. **Medical history silently erased** (`application/services.ts:19`, reached from `:109`): `null`, `false` or `0` for `medicalHistory` is saved as `""` instead of being rejected. Earlier versions remain stored, but the current profile loses the history.
5. **Email enumeration** (`application/services.ts:25`): registration answers "already registered" with no rate limit. This undoes the protection the decoy hash gives login (`:65-66`).
