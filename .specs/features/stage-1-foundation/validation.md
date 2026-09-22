# Stage 1 Foundation Phase 3 Validation

## Validation: Stage 1 Foundation Phase 3 - PASS ✅

**Verdict**: PASS ✅
**Date**: 2026-09-22
**Spec**: `.specs/features/stage-1-foundation/spec.md`
**Diff range**: `21d8237^..a797f85`
**Task scope**: T11–T15 and V3-1–V3-3
**Verifier**: independent sub-agent (author != verifier)

Phase 3 meets its account, token, authenticated-actor, and quality outcomes. All required local, PostgreSQL, crypto, HTTP, schema, image, and Compose gates passed. The P0 discrimination sensor killed five of five behavior-level mutations in an isolated worktree.

## Task Completion

| Task | Status | Evidence |
| --- | --- | --- |
| T11 | ✅ Done | Argon2id unit and real-crypto tests pass. |
| T12 | ✅ Done | Repository unit and PostgreSQL concurrency tests pass. |
| T13 | ✅ Done | Provisioning unit and real CLI/PostgreSQL tests pass. |
| T14 | ✅ Done | Token unit and real signed-token tests pass. |
| T15 | ✅ Done | Actor/guard unit and HTTP integration tests pass. |
| V3-1 | ✅ Done | Cleanup rejection is contained behind the generic CLI result. |
| V3-2 | ✅ Done | Exact 12/128 acceptance and 11/129 rejection pass at unit and PostgreSQL boundaries. |
| V3-3 | ✅ Done | The custom command boundary has isolated success and failure coverage. |

## Spec-Anchored Acceptance Criteria

| Requirement | Spec-defined outcome | `file:line` + assertion | Result |
| --- | --- | --- | --- |
| FND-14 | Repeated Argon2id hashes differ and both verify the original password. | `apps/backend/test/password-hashing.integration-spec.ts:11-19` — `expect(firstHash).not.toBe(secondHash)` and `expect(...verify...).resolves.toBe(true)`. | ✅ PASS |
| FND-15 | Account identity is the trimmed lowercase email. | `apps/backend/src/auth/infrastructure/accounts/prisma-account-repository.spec.ts:35` — `expect(create).toHaveBeenCalledWith(...)` asserts `parent@example.com`; `apps/backend/test/account-repository.integration-spec.ts:56-65` asserts the normalized persisted/read result. | ✅ PASS |
| FND-16 | Valid 12–128 character passwords create hashed PARENT/ADMIN accounts. | `apps/backend/test/account-provisioning.integration-spec.ts:121-140` — both boundary commands exit 0 and the exact persisted roles and Argon2id hashes are asserted. | ✅ PASS |
| FND-17 | Duplicate normalized provisioning exits 1 and preserves the existing account. | `apps/backend/test/account-provisioning.integration-spec.ts:181-187` — exit 1, unchanged hash/role, and row count 1. | ✅ PASS |
| FND-18 | Invalid email, role, or password range exits 1 without persistence. | `apps/backend/src/auth/provisioning/provision-account.service.spec.ts:118-127` — invalid cases reject before hash/create; `apps/backend/test/account-provisioning.integration-spec.ts:152-155` asserts exit 1 and row count 0. | ✅ PASS |
| FND-19 | Concurrent normalized provisioning creates exactly one account. | `apps/backend/test/account-provisioning.integration-spec.ts:197-209` — exit codes `[0, 1]`, stable output, and row count 1; repository concurrency is also asserted at `apps/backend/test/account-repository.integration-spec.ts:89-102`. | ✅ PASS |
| FND-20 | Token foundation uses a 3600-second access-token lifetime; the HTTP login outcome remains T16. | `apps/backend/test/access-token.integration-spec.ts:42-57` — issued claims and pre-expiry acceptance are exact; T16 remains Phase 4. | ✅ PASS for Phase 3 scope |
| FND-23 | Invalid security claims and protected requests without a valid current account are unauthorized. | `apps/backend/test/access-token.integration-spec.ts:54-110` exercises expiry, signature, algorithm, issuer, and audience; `apps/backend/test/authenticated-actor.integration-spec.ts:83-117` asserts exact 401 `UNAUTHORIZED` bodies. | ✅ PASS |
| FND-32 | Provisioning errors and cleanup failures do not expose credentials or dependency details. | `apps/backend/src/auth/provisioning/provision-account.spec.ts:85-90` and `:119-130` assert exit 1, exact generic output, and secret absence. | ✅ PASS for Phase 3 scope |
| FND-36 | Every Phase 3 backend behavior has isolated unit tests and applicable boundary tests. | Unit gate: 18 suites/101 tests; integration gate: 10 suites/42 tests; assertions above map each delivered outcome. | ✅ PASS for Phase 3 scope |

**Status**: ✅ All Phase 3 acceptance outcomes match the specification. Cross-phase HTTP login work remains correctly assigned to T16.

## Edge Cases

- [x] Malformed hashes fail safely.
- [x] Email normalization and concurrent uniqueness are enforced by the real database.
- [x] Passwords exactly 12 and 128 characters are accepted; 11 and 129 are rejected.
- [x] Duplicate provisioning preserves the original role and hash.
- [x] Invalid/missing/expired/wrong-claim tokens return the stable unauthorized outcome.
- [x] A valid token for a deleted account is rejected.
- [x] Provisioning dependency and cleanup errors do not leak secrets.

## Discrimination Sensor

Mutations ran only in `/tmp/stage1-phase3-final-verifier`, a detached temporary worktree. No stash was used. The scratch worktree was removed, and the real-tree porcelain remained exactly the pre-sensor baseline: only the preexisting `.specs/STATE.md` modification.

| Mutation | Scratch fault | Discriminating assertion | Result |
| --- | --- | --- | --- |
| M1 | Replace Argon2id type `2` with type `1`. | `argon2-password-hasher.spec.ts:23` requires the Argon2id option. | ✅ Killed |
| M2 | Persist the raw email instead of the normalized email. | `prisma-account-repository.spec.ts:35` requires trimmed lowercase persistence. | ✅ Killed |
| M3 | Verify JWTs with HS384 instead of HS256. | `jwt-access-token.spec.ts:63` requires the exact HS256 allowlist. | ✅ Killed |
| M4 | Return an actor when the token account is absent. | `authenticated-actor.service.spec.ts:63` requires the exact unauthorized rejection. | ✅ Killed |
| M5 | Rethrow a provisioning cleanup error. | `provision-account.spec.ts:119` requires resolution to generic exit 1 without leakage. | ✅ Killed |

**Sensor depth**: P0-full manual sensor across hashing, persistence, tokens, actor resolution, and CLI cleanup.
**Result**: ✅ 5/5 killed, 0 survived.

## Gate Check

| Gate | Result |
| --- | --- |
| `pnpm lint` | PASS, 3/3 packages |
| `pnpm typecheck` | PASS, 3/3 packages; contracts import-policy test 1/1 |
| `pnpm build` | PASS, 3/3 packages |
| `pnpm format:check` | PASS |
| `pnpm --filter @story/backend test:unit` | PASS, 18 suites / 101 tests |
| `pnpm --filter @story/backend test:integration` | PASS, 10 suites / 42 tests |
| `pnpm --filter @story/backend test:schema` | PASS, 1 suite / 12 tests |
| `pnpm --filter @story/backend test:image` | PASS, 1 suite / 4 tests |
| `docker compose config --quiet` | PASS with isolated fixture environment |
| `pnpm --filter @story/backend test:compose` | PASS, 1 suite / 4 tests |
| `git diff --check` | PASS |
| Frontend Playwright | Not applicable: Phase 3 changes no frontend code or flow. |

- **Backend test total after Phase 3 fixes**: 163 passed, 0 failed, 0 skipped.
- **Backend test total before Phase 3**: 100 passed.
- **Delta**: +63 passing tests.

## Code Quality

| Principle | Status |
| --- | --- |
| Minimum code and no scope creep | ✅ |
| Surgical changes and established project patterns | ✅ |
| English-only technical vocabulary | ✅ |
| Auth owns its repository and exports explicit capabilities | ✅ |
| Stable API/CLI failures do not leak secrets | ✅ |
| Tests assert observable outcomes rather than construction | ✅ |
| Spec-anchored outcome check | ✅ |
| Per-layer unit and real-boundary coverage | ✅ |
| Every in-scope test maps to an AC or task done-when criterion | ✅ |
| Documented guidelines followed: `AGENTS.md`, `ROADMAP.md`, and `tasks.md` | ✅ |

## Requirement Traceability Update

| Requirement | Previous status | New status |
| --- | --- | --- |
| FND-14 | Implemented | Verified |
| FND-15 | Implemented | Verified |
| FND-16 | Implemented | Verified |
| FND-17 | Implemented | Verified |
| FND-18 | Implemented | Verified |
| FND-19 | Implemented | Verified |
| FND-23 | Implemented | Verified |

FND-20, FND-32, and FND-36 remain cross-phase requirements. Their Phase 3 slices pass, while their final status remains Implementing until the mapped Phase 4 tasks are complete.

## Baseline Preservation

The verifier changed only this report plus the strictly necessary Phase 3 status and traceability lines in `spec.md` and `tasks.md`. The preexisting `.specs/STATE.md` modification was preserved. The sensor left no scratch worktree or real-tree mutation.

## Lessons

No new lesson was recorded. This pass found no surviving mutant, uncovered criterion, spec-precision gap, failed acceptance outcome, or specification deviation.

## Summary

**Overall**: ✅ Ready for Phase 4.
**Spec-anchored check**: 10/10 Phase 3 criterion slices matched their specified outcomes; 0 precision gaps.
**Gate**: 163 backend tests passed, 0 failed, 0 skipped; all static and runtime gates passed.
**Sensor**: 5 mutations injected, 5 killed, 0 survived.
**Next step**: Commit this PASS report and traceability update, then begin T16 in Phase 4.
