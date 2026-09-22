# Stage 1 Foundation Phase 3 Validation

## Validation: Stage 1 Foundation Phase 3 - FAIL ❌

**Verdict**: FAIL ❌ (environment-blocked)
**Date**: 2026-09-22
**Spec**: `.specs/features/stage-1-foundation/spec.md`
**Diff range**: `21d8237^..e4a8676` plus the uncommitted Phase 3 fix worktree
**Task scope**: T11–T15 and V3-1–V3-3
**Verifier**: independent fresh-eyes pass (author != verifier)

The three verifier fixes are supported by passing isolated unit tests and five killed scratch mutants. The mandatory real PostgreSQL provisioning integration did not execute because Testcontainers has no working container runtime and Docker API access is denied. The Phase 3 result is therefore BLOCKED, not PASS.

## Task Completion

| Task | Status | Evidence |
| --- | --- | --- |
| T11 | ✅ Done | Existing Argon2 adapter unit and real-crypto integration coverage remains present; the full direct unit gate passed. |
| T12 | ✅ Done | Existing repository unit coverage remains present; PostgreSQL execution is reported as blocked below. |
| T13 | ⚠️ Partial | V3-1 and V3-3 are complete; V3-2 has exact unit evidence, but its new PostgreSQL boundary case is unexecuted. |
| T14 | ✅ Done | Existing token adapter unit coverage remains present; the full direct unit gate passed. |
| T15 | ✅ Done | Existing actor and guard unit coverage remains present; HTTP boundary execution is blocked by localhost bind restrictions. |
| V3-1 | ✅ Done | Cleanup rejection is contained and the isolated cleanup-secret regression passes. |
| V3-2 | ⚠️ Partial | Exact 12/128 acceptance and 11/129 rejection pass in the service unit suite; the new real-CLI/PostgreSQL boundary test is blocked. |
| V3-3 | ✅ Done | Five isolated `runProvisionAccount` cases cover success, arguments, dependency failure, duplicate failure, cleanup, output, and exit behavior. |

## Spec-Anchored Acceptance Criteria

| Requirement | Spec-defined outcome | `file:line` + assertion/evidence | Result |
| --- | --- | --- | --- |
| FND-14 | Repeated hashes use different salts and both verify the original password. | Existing crypto integration evidence remains in `apps/backend/test/password-hashing.integration-spec.ts:7-28`; the direct unit gate also passed. | ✅ Unit/source evidence; boundary rerun not required for the fixes |
| FND-15 | Surrounding/uppercase email persists and looks up as trimmed lowercase identity. | Existing repository unit evidence remains in `apps/backend/src/auth/infrastructure/accounts/prisma-account-repository.spec.ts:23-65`; the direct unit gate passed. | ✅ Unit/source evidence; PostgreSQL rerun blocked |
| FND-16 | Valid PARENT/ADMIN input with password length 12–128 creates one hashed account with the requested role. | `apps/backend/src/auth/provisioning/provision-account.service.spec.ts:69-94` — exact 12 and 128 inputs resolve with the requested role/hash and assert the hash/persistence payload. `apps/backend/test/account-provisioning.integration-spec.ts:102-140` adds the real command boundary case, but it could not start. | ✅ Isolated unit evidence; ⚠️ PostgreSQL boundary blocked |
| FND-17 | Existing normalized email exits with code 1 and leaves the existing account unchanged. | `apps/backend/src/auth/provisioning/provision-account.spec.ts:93-112` asserts duplicate exit 1, cleanup, generic output, and password absence; the real duplicate scenario remains at `apps/backend/test/account-provisioning.integration-spec.ts:158-190` but was blocked before setup. | ✅ Isolated unit evidence; ⚠️ PostgreSQL boundary blocked |
| FND-18 | Invalid email, out-of-range password, or unsupported role exits with code 1 without creating an account. | `apps/backend/src/auth/provisioning/provision-account.service.spec.ts:96-127` uses exact 11- and 129-character neighbors and asserts rejection before hashing/persistence; `apps/backend/src/auth/provisioning/provision-account.spec.ts:53-70` asserts invalid-argument exit/output behavior. | ✅ Isolated unit evidence; ⚠️ PostgreSQL boundary blocked |
| FND-19 | Concurrent normalized creation permits exactly one account. | Existing repository and CLI race evidence remains in `apps/backend/test/account-repository.integration-spec.ts:77-103` and `apps/backend/test/account-provisioning.integration-spec.ts:192-216`, but Testcontainers could not start. | ⚠️ Boundary blocked |
| FND-20 | `/api/v1/auth/login` returns HTTP 200 with `accessToken`, `Bearer`, and `3600`. | Phase 3 covers the token foundation only; `apps/backend/test/access-token.integration-spec.ts:38-61` asserts signed claims and the 3600-second expiry boundary. HTTP login remains planned T16. | ⚠️ Planned Phase 4 HTTP slice |
| FND-23 | Protected access rejects missing, malformed, expired, wrong-key, wrong-algorithm, issuer, and audience tokens with `UNAUTHORIZED`. | Existing token and guard evidence remains in `apps/backend/test/access-token.integration-spec.ts:54-110` and `apps/backend/test/authenticated-actor.integration-spec.ts:83-117`; direct unit tests passed, while localhost HTTP binding was blocked. | ✅ Unit/source evidence; ⚠️ HTTP boundary blocked |
| FND-32 | Passwords, hashes, JWTs, connection strings, and provider keys never appear in errors or logs. | `apps/backend/src/auth/provisioning/provision-account.spec.ts:72-91` covers dependency-secret containment; `:114-132` covers cleanup-secret containment, exact generic output, exit 1, and no success output. | ✅ PASS for the fixed CLI boundary |
| FND-36 | Every delivered Phase 3 functionality has passing isolated unit coverage. | `cd apps/backend && ./node_modules/.bin/jest --config jest.unit.config.cjs --runInBand` — 18 suites, 101 tests passed, 0 failed, 0 skipped. Focused provisioning/CLI run: 2 suites, 15 tests passed. | ✅ PASS for isolated unit coverage |

**Status**: Fixed isolated behavior is covered. The overall phase cannot close until the mandatory PostgreSQL provisioning integration executes successfully.

## Required Fix Verification

| Fix | Verification | Result |
| --- | --- | --- |
| V3-1 cleanup containment | Cleanup rejection containing `postgresql://admin:fixture-secret@database/story` resolves to exit 1, emits only `Account provisioning failed.`, emits no success, and leaks no secret. | ✅ Pass |
| V3-2 exact bounds | Unit cases accept exactly 12 and 128 and reject exactly 11 and 129 before hashing/persistence. New real-CLI/PostgreSQL acceptance case is present but did not execute. | ⚠️ Partial, environment-blocked |
| V3-3 command isolation | Isolated cases assert parsed arguments, password forwarding, dependency failure, duplicate failure, cleanup, generic outputs, exit codes, and secret absence. | ✅ Pass |

## Discrimination Sensor

Mutations ran only in a copied repository under `/tmp`; the real tree was neither mutated nor stashed. The scratch directory was removed. The real `git status --porcelain=v1` matched the captured baseline exactly afterward.

| Mutation | Scratch fault | Result |
| --- | --- | --- |
| M1 | Change the lower guard from `< 12` to `< 11`. | ✅ Killed by exact 12-character acceptance. |
| M2 | Change the upper guard from `> 128` to `> 129`. | ✅ Killed by exact 129-character rejection. |
| M3 | Rethrow the cleanup error. | ✅ Killed by cleanup-secret test; the promise rejected instead of resolving to generic exit 1. |
| M4 | Emit success before cleanup. | ✅ Killed by the cleanup test asserting no success output. |
| M5 | Rethrow a caught dependency error. | ✅ Killed by dependency-failure tests asserting generic exit/output and no leaked detail. |

**Sensor depth**: expanded manual sensor for the P0 security boundary. **Result**: ✅ 5/5 killed, 0 survived.

## Gate Check

| Gate | Result |
| --- | --- |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-1-foundation` | PASS, 0 errors/warnings |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_tasks.py stage-1-foundation` | PASS, 0 errors/warnings |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_state.py stage-1-foundation` | FAIL as required for this report: validation verdict is FAIL, so the feature is not complete |
| Direct backend unit Jest gate | PASS, 18 suites / 101 tests, 0 failed, 0 skipped |
| Focused provisioning/CLI Jest gate | PASS, 2 suites / 15 tests, 0 failed, 0 skipped |
| Direct backend `tsc --noEmit`, build, ESLint, and Prettier checks | PASS |
| Direct workspace ESLint, contracts type/build/import checks, and mobile typecheck | PASS |
| Fixture-environment `docker compose config --quiet` | PASS |
| `git diff --check` | PASS |
| `pnpm` package gates | BLOCKED before project execution: Corepack cannot create/download its cache at `/home/alexandreanfilo/.cache/node/corepack/v1`; direct equivalents above passed where available |
| `pnpm --filter @story/backend test:integration` | BLOCKED: 7 suites failed to start Testcontainers or bind localhost; 3 suites / 18 tests passed and 24 tests failed with environment errors |
| New `test/account-provisioning.integration-spec.ts` PostgreSQL boundary case | BLOCKED before any test body: `Could not find a working container runtime strategy` |
| `pnpm --filter @story/backend test:schema` / direct schema Jest | BLOCKED: 12 tests failed before database execution because no container runtime is available |
| `pnpm --filter @story/backend test:image` / direct image Jest | BLOCKED: 4 tests failed because Docker API access is denied at `unix:///var/run/docker.sock` |
| `pnpm --filter @story/backend test:compose` / direct Compose Jest | BLOCKED: 4 tests failed because Docker API access is denied at `unix:///var/run/docker.sock` |
| Native/frontend Playwright gates | Not applicable: no frontend files changed in Phase 3 fixes |

**Boundary blocker**: `docker info` reaches the client but fails with `permission denied while trying to connect to the Docker API at unix:///var/run/docker.sock`. This prevents the required PostgreSQL/Testcontainers execution and Docker/Compose gates.

## Code Quality

- ✅ Fixes are surgical and use English domain vocabulary.
- ✅ Isolated tests assert values, output, exit codes, cleanup, and secret containment rather than only mock calls.
- ✅ The five sensor faults are behavior-level and all were killed.
- ✅ No unrelated source or test files were changed by this verification pass.
- ⚠️ Phase closure remains blocked by the required external PostgreSQL/Docker boundary.

## Baseline Preservation

The verifier captured the pre-sensor porcelain and restored it exactly. Existing modified/untracked files were preserved byte/status-identically except this allowed rewrite of `validation.md`.

## Lessons

No new lesson was recorded. The current result has no surviving mutant, spec-precision gap, or implementation failure; the remaining signal is an external container-runtime blocker. Existing candidate lessons from the prior FAIL remain unchanged.

## Summary

**Overall**: ❌ FAIL/BLOCKED; do not mark Phase 3 complete.
**Spec-anchored check**: fixed criteria have exact isolated evidence; 3 boundary rows remain environment-blocked and FND-20 remains planned T16.
**Gate**: 101 direct unit tests passed; quality checks passed; PostgreSQL/Testcontainers, localhost HTTP, Docker image, and Compose gates did not execute successfully.
**Sensor**: 5 mutations injected, 5 killed, 0 survived.
**Remaining blocker**: execute the PostgreSQL provisioning integration and boundary gates in an environment with a working Docker runtime/socket, then rerun validation.
