# Stage 1 Foundation Phase 2 Validation

**Verdict**: FAIL
**Date**: 2026-09-21
**Spec**: `.specs/features/stage-1-foundation/spec.md`
**Diff range**: `380e139^..aaa757e` (six implementation commits)
**Task scope**: T6–T10 and T23 only
**Verifier**: independent sub-agent (author != verifier)

The existing suites pass, but storage can read and delete outside objects through a symbolic-link root. Two behavior mutations survive. Nest lifecycle integration and mandatory isolated adapter unit coverage are incomplete. Phase 2 must not be marked independently verified. The prior Phase 1 PASS is preserved verbatim in `validation-phase-1.md`; Phase 3/4 remain pending.

## Task Completion

| Task | Verdict | Evidence and outstanding work |
| --- | --- | --- |
| T6 | GAP | Direct service shutdown releases a real pool, but no test closes a Nest application importing DatabaseModule. |
| T7 | GAP | Exact categories, repeats and concurrency pass. Prisma repository mapping/transaction behavior lacks isolated unit tests. |
| T8 | FAIL | Root symlink escapes confinement; physical deletion is not discriminated; the filesystem adapter lacks isolated unit tests. |
| T9 | GAP | Image and decode checks pass; measured attenuation belongs to an auxiliary WAV, so wrong attenuation in the final MP3 survives. |
| T10 | PASS | All four isolated Compose scenarios pass, including failure ordering and volume recreation. |
| T23 | GAP | Authored formatting and all executable gates pass, but the required independent validation fails. |

## Spec-Anchored Acceptance Criteria

| Requirement | Spec-defined outcome | Exact assertion or evidence | Verdict |
| --- | --- | --- | --- |
| FND-06 | Repeated/concurrent seeds retain exactly one row per configured dimension/slug. | `apps/backend/src/catalog/seeding/category-seed.service.spec.ts:16` asserts all three exact payloads; `apps/backend/test/category-seed.integration-spec.ts:58` asserts exact persisted dimensions/names/slugs, `:75` and `:76` assert zero accounts/stories, `:83` and `:89` assert count 3, `:93` asserts three distinct pairs after concurrent runs. | PASS |
| FND-07 | Closing the Nest application releases DatabaseModule connections. | `apps/backend/src/database/database.service.spec.ts:42` asserts one disconnect; `apps/backend/test/database-lifecycle.integration-spec.ts:40` asserts the underlying pool rejects with `Cannot use a pool after calling end`. Both tests invoke service hooks directly. No evidence exercises `app.close()` with `DatabaseModule.forRoot`. `apps/backend/src/app.module.ts:3` is empty. | GAP: service behavior passes; module/application outcome unproven |
| FND-08 | AudioStorage generated-key round trip preserves exact bytes. | `apps/backend/test/local-audio-storage.integration-spec.ts:35` asserts generated key shape, `:36` asserts `output` equals binary `input`, `:37` asserts exact byte count; unit `apps/backend/src/storage/local-audio-storage.spec.ts:53` asserts concatenated bytes equal `onetwo`. | PASS |
| FND-09 | Absolute, traversal or symbolic-link resolution rejects access without modifying outside files. | `apps/backend/src/storage/storage-key-policy.spec.ts:19` asserts InvalidStorageKeyError for eight unsafe forms; `apps/backend/test/local-audio-storage.integration-spec.ts:48`, `:51`, `:62`, `:67` assert rejection and unchanged outside fixtures for descendant links. `apps/backend/src/storage/node-storage-file-system.ts:124` starts traversal below the root, and `:65`/`:66` consequently permit deletion through a root link. Independent disposable-fixture reproduction read `outside-fixture` and then confirmed outside deletion. | FAIL |
| FND-10 | Failed incomplete write leaves no readable final object for its new key. | `apps/backend/src/storage/local-audio-storage.spec.ts:68`, `:71`, `:74` assert write failure, exact temporary-key cleanup and no publish; `apps/backend/test/local-audio-storage.integration-spec.ts:78` asserts source error and `:80` asserts no final or temporary files. | PASS |
| FND-11 | Container produces decodable MP3 with background attenuation `volume=-18dB`. | `apps/backend/test/media/backend-image.spec.ts:80` asserts MP3, `:81` successful decode, `:82`/`:83` duration 1.9–2.1 seconds, `:84`/`:85` attenuation 17.5–18.5 dB. However `apps/backend/test/media/container-media-check.cjs:89`/`:90` measure an auxiliary WAV rather than the mix at `:80`. Mutation M6 changes only final-mix attenuation to 0 dB and all four tests pass. | GAP: final attenuation not discriminated |
| FND-12 | API cannot start before healthy PostgreSQL and successful migration. | `apps/backend/test/local/compose.integration.spec.ts:99`, `:104`, `:116` assert API/PostgreSQL running and migration `exited 0`; `:125`/`:126` assert failed unhealthy startup and no running API; `:137`/`:138` and `:152` assert migration failure prevents API startup with migration exit 17. | PASS |
| FND-13 | Compose removal/recreation without volume deletion retains account and audio checksum. | `apps/backend/test/local/compose.integration.spec.ts:180` removes without volumes and `:181` recreates; `:198` asserts the fixture email and `:207` asserts exact SHA-256 of the stored bytes. | PASS |
| FND-36 | Every implemented backend behavior and applicable AC has passing isolated unit coverage. | 46 isolated unit tests pass. `apps/backend/src/storage/node-storage-file-system.ts:21`–`:149` contains custom preparation, publishing, missing-file mapping, metadata, deletion and symlink behavior with no colocated unit suite. `apps/backend/src/catalog/seeding/prisma-category-seed.repository.ts:11`–`:23` also has no isolated unit suite. Its integration tests do not replace this requirement. M5 survives both unit and real storage tests. | GAP |
| FND-41 | Read of an absent object yields STORAGE_NOT_FOUND. | `apps/backend/src/storage/local-audio-storage.spec.ts:113` asserts exact code `STORAGE_NOT_FOUND`; `apps/backend/test/local-audio-storage.integration-spec.ts:84` asserts `new StorageNotFoundError()` against real filesystem absence. | PASS |
| FND-42 | Deleting an already absent key succeeds and preserves other objects. | `apps/backend/test/local-audio-storage.integration-spec.ts:92` asserts absent-key deletion resolves undefined; `:96` asserts the retained object's exact bytes. This criterion passes, but T8's general delete capability is not tested for an existing object. | PASS |

**Outcome check**: 7/11 scoped requirement slices pass; FND-07, FND-11 and FND-36 have evidence gaps; FND-09 fails. No spec-precision gap is needed to explain these findings: the required outcomes are sufficiently explicit. FND-36 remains partial for the complete feature even after Phase 2 fixes because later backend behavior is not delivered.

## Discrimination Sensor

All six manual behavior mutations ran sequentially in detached worktree `/tmp/story-phase2-verifier-FIt1r9/sensor` at `aaa757e`. Each mutation was reverted with a patch before the next. Tests loaded the scratch sources; dependency directories alone were symlinked to the existing installed dependencies. Implementation/tests in the real tree were never edited or stashed.

| Mutation | Source | Fault | Test outcome |
| --- | --- | --- | --- |
| M1 | `apps/backend/src/database/database.service.ts:28` | Omit `$disconnect()`. | KILLED: database unit suite 1 failed, 5 passed; exact one-call assertion at `database.service.spec.ts:42` received zero. |
| M2 | `apps/backend/src/catalog/seeding/category-seed.service.ts:14` | Seed only the first two categories. | KILLED: seed unit suite 1 failed, 2 passed; exact payload assertion at `category-seed.service.spec.ts:16` lacks CLASSIC_CHARACTER. |
| M3 | `apps/backend/src/storage/local-audio-storage.ts:25` | Omit final publication after writing. | KILLED: storage unit suite 2 failed, 6 passed; publication assertions at `local-audio-storage.spec.ts:30` and `:54` received zero calls. |
| M4 | `apps/backend/src/storage/node-storage-file-system.ts:131` | Disable descendant symbolic-link rejection. | KILLED: storage integration 1 failed, 7 passed; `local-audio-storage.integration-spec.ts:62` resolves instead of rejecting. |
| M5 | `apps/backend/src/storage/node-storage-file-system.ts:66` | Replace physical object removal with a no-op. | SURVIVED: all 46 unit tests and all 8 storage integration tests pass. No test proves an existing stored object disappears. |
| M6 | `apps/backend/test/media/container-media-check.cjs:80` | Change only final MP3 background attenuation from -18 dB to 0 dB; preserve auxiliary WAV measurement. | SURVIVED: all 4 image/media tests pass. This compatibility fixture is the phase's delivered mixing behavior. |

**Sensor depth**: expanded critical-path manual sensor. **Result**: 4 killed, 2 survived; FAIL.

**Isolation**: `git status --porcelain=v1` was empty before sensor work and byte-identically empty after worktree removal. `git worktree list` then contained only the real main worktree at `aaa757e`. Initial scratch removal deleted its files but lacked permission to delete `.git/worktrees/sensor`; an escalated rerun completed metadata cleanup. Report/lesson edits occurred only after the clean baseline comparison.

## Gate Check

All commands ran from the real repository with `COREPACK_HOME=/tmp/story-corepack` for pnpm.

| Exact command | Result |
| --- | --- |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-1-foundation` | Exit 0; no errors/warnings |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_tasks.py stage-1-foundation` | Exit 0; no errors/warnings |
| `pnpm lint` | Exit 0; 3/3 package tasks, valid Turbo cache |
| `pnpm typecheck` | Exit 0; 3/3 package tasks, including contract fixture/import checks, valid Turbo cache |
| `pnpm build` | Exit 0; 3/3 package tasks, valid Turbo cache; integration command also compiled backend afresh |
| `pnpm format:check` | Exit 0; all authored matched files formatted |
| `pnpm --filter @story/backend test:unit` | Exit 0; 46 passed, 0 failed, 0 skipped |
| `pnpm --filter @story/backend test:integration` | Authorized retry exit 0; 19 passed, 0 failed, 0 skipped |
| `pnpm --filter @story/backend test:schema` | Exit 0; 12 passed, 0 failed, 0 skipped |
| `pnpm --filter @story/backend test:image` | Exit 0; 4 passed, 0 failed, 0 skipped |
| `pnpm --filter @story/backend test:compose` | Exit 0; 4 passed, 0 failed, 0 skipped; includes `docker compose config --quiet` |
| `git diff --check` | Exit 0 |

**Test integrity**: before Phase 2, 38 backend executable tests (20 unit, 6 integration, 12 schema) plus one contracts import-policy test; after Phase 2, 85 backend tests (46 + 19 + 12 + 4 + 4), a net increase of 47. No removed or weakened existing application assertion was identified. The contract check remains present. No new frontend screen/shared transport change is in this diff, so no new Playwright/native verification is due in this phase; T20 remains pending.

**Failed attempts, not counted as passes**: the initial sandbox integration could not access Docker or bind sockets (11 failed, 8 passed). The first authorized attempt exceeded Jest's default 5-second PostgreSQL setup hooks (5 failed, 14 passed), then left an open handle after teardown. That process was ended after retaining output. An unchanged authorized retry passed all 19 tests in 10.336 seconds. This is a setup reliability finding; use a bounded integration setup timeout appropriate for cold container startup and robust partial-setup cleanup. Schema took 9.761 seconds, image 5.543 seconds, and Compose 67.796 seconds in the successful runs.

## Ranked Fix Plans

1. **Major: close the storage root/ancestor symlink escape (FND-09, T8).** Validate the configured root and its ancestor resolution for every filesystem operation and preserve containment through access. Add isolated filesystem-boundary unit cases plus real-file regression cases for root links, ancestor links, read/stat/delete and write preparation. Verify every denied operation leaves the outside fixture unchanged. Reproduction: create `outside/objects/aa/fixture`, symlink `linked-root -> outside`, construct `NodeStorageFileSystem(linked-root)`, read and delete `objects/aa/fixture`; current code returns outside bytes and deletes the fixture. Temporary script `/tmp/story-phase2-verifier-FIt1r9/check-root.cjs` demonstrated both outcomes.
2. **Major: prove physical deletion and cover custom adapters (M5, FND-36, T7/T8).** Add a real successful-delete scenario that writes two objects, deletes one, asserts STORAGE_NOT_FOUND for it and unchanged bytes for the other, then repeats deletion. Add deterministic isolated tests for NodeStorageFileSystem safety/metadata/publication/error mapping and PrismaCategorySeedRepository transactional payload construction/failures. Do not mock away the behavior under test.
3. **Major: measure attenuation on the delivered final mix (M6, FND-11, T9).** Tie attenuation verification to the actual mixed output or otherwise discriminate its applied filter. Keep codec/decode/duration checks. The exact M6 mutation must fail while the unmodified synthetic mix passes.
4. **Major: exercise Nest-owned database shutdown (FND-07, T6).** Create a Nest integration harness importing the delivered DatabaseModule, establish its real connection, close the application, and assert its resources are released. A direct call to `service.onModuleDestroy()` does not prove module lifecycle registration/wiring. Do not infer this behavior from the currently empty product AppModule.
5. **Minor: make database integration setup bounded and reliable.** The 5-second default hook limit fails on a cold container, and lifecycle teardown dereferences an unset container at `apps/backend/test/database-lifecycle.integration-spec.ts:19`. Give setup an explicit realistic bound and ensure partial startup failures do not leave resources or Jest handles alive. Preserve existing assertions.

## Traceability and Code Quality

Recommend FND-07/FND-11 as needing evidence and FND-09/FND-36 as needing fixes. Keep FND-06, FND-08, FND-10, FND-12, FND-13, FND-41 and FND-42 verified for their exact outcomes; successful absent deletion does not establish existing-object deletion. This verifier changes only validation/lesson artifacts, so the orchestrator must reconcile prematurely marked `Verified` statuses in spec.md.

The code respects English technical names, Catalog-owned seed writes, private storage interfaces, non-root image execution and the scoped MVP boundary. Static checks confirm T23 excludes generated/workflow/planning sources. Required per-layer coverage and exact final-media outcome discrimination fail as described above. No `SPEC_DEVIATION` marker or skipped/focused test was found in the scoped additions. Prior Phase 1 evidence is retained below; this report does not approve the full Stage 1 feature.

## Historical Phase 1 Report

The unchanged prior report is preserved in [validation-phase-1.md](./validation-phase-1.md). Its independent PASS covers `1e21058..41dfb38`, T1–T5/T22, and the Phase 1 requirement slices only.

## Lessons and Completion Gate

Six grounded lessons were recorded through the skill script as candidates L-003 through L-008 (storage containment, deletion outcomes, final-mix attenuation, Nest lifecycle, isolated adapter tests, and bounded container setup). Existing L-001/L-002 are preserved. `python3 .codex/skills/tlc-spec-driven/scripts/validate_state.py stage-1-foundation` exited 1 with `validation.md verdict is FAIL - route the ranked gaps to fix tasks, then re-verify (feature is not done)`. No implementation completion is claimed.
