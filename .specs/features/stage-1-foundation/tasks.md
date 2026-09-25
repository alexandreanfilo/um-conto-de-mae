# Stage 1 Foundation Tasks

**Status:** All 30 tasks are complete; final independent feature validation is pending.
**Design:** [design.md](./design.md). **Specification:** [spec.md](./spec.md).

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: activate it by name and follow its Execute flow and Critical Rules. If the skill cannot be activated, stop and tell the user. The completed requests authorized local implementation and commits for Phases 1 through 3 only.

For each task, write tests from acceptance criteria, implement the deliverable, pass its gate, update task/requirement status, and make one atomic Conventional Commit including those updates. Do not batch task commits or weaken failing tests. Include only files belonging to the task; preserve unrelated workspace changes.

After the final implementation commit, dispatch the skill's independent Verifier automatically. It checks spec outcomes, runs the discrimination sensor in isolated scratch, writes validation.md, and supplies the completion gate evidence. Do not generate a PASS implementation report during planning.

## Test Coverage Matrix

Guidelines: AGENTS.md mandatory backend unit tests, Playwright MCP frontend verification, and ROADMAP.md section 7. No application tests or manifests exist. Test types are already prescribed; runner choices and command names below are proposals to implement, not discovered working commands.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Backend behavior | Unit, plus real-boundary integration where applicable | Every delivered functionality and applicable AC; success, validation, denial, bounds, and failures | `src/**/*.spec.ts`, `test/**/*.integration-spec.ts` | Proposed `pnpm --filter @story/backend test:unit` and `test:integration` |
| Contracts | Type/build boundary checks | Public field shape and no server imports | `packages/contracts` | Proposed `pnpm --filter @story/contracts build` |
| Workspace/config | Static configuration/install checks; unit tests for runtime validators | Reproducibility and valid tool wiring; no artificial unit tests for static files | Root config; runtime config tests alongside source | Proposed root checks; T3 additionally uses backend tests |
| Schema | Database migration integration | Constraints, defaults, referential behavior, and repeat deployment | `apps/backend/test/database` | Proposed `pnpm --filter @story/backend test:schema` |
| Container/media | Image/media integration | Non-root runtime, writable volume, binaries, real synthetic mix | `apps/backend/test/media` | Proposed `pnpm --filter @story/backend test:image` |
| Compose runtime | Isolated Compose integration | Startup dependency failures and volume preservation | `apps/backend/test/local` | Proposed `pnpm --filter @story/backend test:compose` |
| Frontend | Actual Playwright MCP, plus type/build checks | Every changed screen; navigation, rendered result, applicable state/integration behavior | Evidence in `docs/validation/stage-1-frontend.md` | MCP session, plus proposed `pnpm --filter @story/mobile build:web` |
| Runbook | Clean setup rehearsal | README commands reproduce readiness and authentication | `README.md` and evidence under `docs/validation` | Actual commands established by prior tasks |

Unit tests use injected doubles, controlled clocks, and no live database, Docker, or paid API. Integration tests use disposable resources. Each task includes its required tests; the runbook task does not postpone them.

## Gate Check Commands

These are proposed project scripts, not commands available today. T1/T2 establish base scripts; each later task adds its own boundary-check command before using it. Implement the version-correct underlying Prisma/Expo commands after pinning versions. Never report a nonexistent script as executed or passing.

| Gate Level | When to Use | Command / evidence |
| --- | --- | --- |
| Bootstrap | Workspace before apps exist | `pnpm install --frozen-lockfile`; package discovery and static configuration checks. Record exact commands in T1. |
| Quick | Unit-only behavior | `pnpm --filter @story/backend test:unit` |
| Full | Behavior crossing a real boundary | Quick plus `pnpm --filter @story/backend test:integration` |
| Build | Contracts and phase completion | `pnpm lint`, `pnpm typecheck`, `pnpm build`; run existing applicable test suites too |
| Schema | Initial migrations | `pnpm --filter @story/backend test:schema` against isolated PostgreSQL |
| Image | Container and media proof | `pnpm --filter @story/backend test:image` |
| Compose | Local orchestration | `docker compose config --quiet` plus `pnpm --filter @story/backend test:compose` in an isolated project |
| Frontend | App changes | `pnpm --filter @story/mobile build:web`, lint/types, and an actual Playwright MCP session |
| Release | Final task | All established gates and the documented clean-setup rehearsal |

Build applies to packages already introduced; this does not excuse missing scripts for an introduced package. Record test counts per task and preserve earlier assertions. Counts below are minimum scenario guidance, not a license to omit additional AC cases.

## Execution Plan

Phases run sequentially. Tasks run in listed order; the diagram represents technical dependencies, not permission for concurrent execution.

| Phase | Scope | Tasks |
| --- | --- | --- |
| 1 | Workspace and schema | T1–T5, T22 |
| 2 | Persistence and containers | T6–T10, T23–T27 |
| 3 | Account and token foundations | T11–T15 |
| 4 | API, scaffold, and runbook | T16–T21 |

At execution time, the original 22 tasks exceeded one worker budget. T23 was added during Phase 2 to close a formatting-gate gap found after generated Prisma sources were introduced. If later phases are delegated, retain whole-phase batches, the same gates, and final independent verification.

## Dependency Diagram

```text
T1 -> T2
T2 -> T3
T1 -> T4
T3 -> T5
T5 -> T22
T5 -> T6
T6 -> T7
T3 -> T8
T2 -> T9
T3 -> T9
T5 -> T9
T8 -> T9
T6 -> T10
T7 -> T10
T8 -> T10
T9 -> T10
T10 -> T23
T23 -> T24
T23 -> T25
T23 -> T26
T23 -> T27
T2 -> T11
T6 -> T12
T11 -> T13
T12 -> T13
T2 -> T14
T3 -> T14
T12 -> T15
T14 -> T15
T4 -> T16
T11 -> T16
T12 -> T16
T14 -> T16
T15 -> T16
T4 -> T17
T15 -> T17
T16 -> T17
T4 -> T18
T15 -> T18
T4 -> T19
T6 -> T19
T8 -> T19
T10 -> T19
T1 -> T20
T4 -> T20
T19 -> T20
T10 -> T21
T13 -> T21
T16 -> T21
T17 -> T21
T18 -> T21
T19 -> T21
T20 -> T21
```

## Task Breakdown

### Phase 1

#### T1: Create workspace tooling

**Status**: Complete

**What**: Pin the toolchain, pnpm workspaces, Turborepo, shared TypeScript/lint settings, lockfile, ignore rules, and package script conventions.
**Where**: `Repository-root workspace tooling component`
**Depends on**: None
**Requirement**: FND-01, FND-02
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] A frozen-lockfile install succeeds; workspace discovery and configuration checks pass; no secrets or generated assets are tracked.
- [x] Required checks pass and their commands/counts are recorded. At least 3 recorded checks: install reproducibility, workspace discovery, and lint configuration.

**Tests**: Static configuration and install checks
**Gate**: Bootstrap, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `chore(workspace): establish monorepo tooling`

**Verification**: `pnpm install --frozen-lockfile` passed without changing the lockfile; `pnpm list --depth -1 --recursive` discovered the root plus three packages; `pnpm lint`, `pnpm typecheck`, `pnpm build`, and `pnpm format:check` passed with three package tasks each where applicable.

#### T2: Create the backend HTTP bootstrap

**Status**: Complete

**What**: Create the NestJS entrypoint, global API prefix, error mapping, redacted logging, and Jest/Supertest harness as one runtime component.
**Where**: `apps/backend/src/bootstrap`
**Depends on**: T1
**Requirement**: FND-01, FND-32, FND-36, FND-39
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Custom error/log behavior has tests; the API boots in a test harness and shuts down; framework boilerplate is not counted as feature coverage.
- [x] Required checks pass and their commands/counts are recorded. At least 4 unit and 2 HTTP cases: error mapping, redaction, startup, and shutdown.

**Tests**: Unit + HTTP integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(backend): establish the HTTP runtime`

**Verification**: `pnpm --filter @story/backend test:unit` passed 7 tests; `pnpm --filter @story/backend test:integration` passed 4 HTTP tests with ephemeral-port permission; root lint, typecheck, build, and formatting checks passed. The integration harness asserted the server was listening before close and stopped afterward.

#### T3: Validate backend configuration

**Status**: Complete

**What**: Implement typed startup validation and the associated example environment contract.
**Where**: `apps/backend/src/config`
**Depends on**: T2
**Requirement**: FND-03, FND-04, FND-32, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Missing/invalid required values stop startup with exit 1 before listening; absent provider key is accepted; error messages contain no values.
- [x] Required checks pass and their commands/counts are recorded. At least 8 unit boundary cases and 2 process startup cases.

**Tests**: Unit + process integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(config): validate local runtime settings`

**Verification**: `pnpm --filter @story/backend test:unit` passed 20 tests, including 13 configuration cases; `pnpm --filter @story/backend test:integration` built the runtime and passed 6 tests, including 2 child-process startup failures. Both processes exited 1 without printing supplied values. Root lint, typecheck, and build passed.

#### T4: Define transport contracts

**Status**: Complete

**What**: Define public profile, login, health, and error transport shapes without server dependencies.
**Where**: `packages/contracts`
**Depends on**: T1
**Requirement**: FND-01, FND-02, FND-38
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Contracts build independently and reject server-only imports; endpoint tasks later verify correspondence with OpenAPI.
- [x] Required checks pass and their commands/counts are recorded. At least 2 checks: contract build and prohibited-import inspection.

**Tests**: Type/build boundary checks
**Gate**: Build, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(contracts): define foundation API shapes`

**Verification**: `pnpm --filter @story/contracts typecheck` compiled positive and negative type fixtures and passed the server-import policy test plus source inspection; `pnpm --filter @story/contracts build` emitted `dist/index.d.ts` independently. Root lint, typecheck, build, and formatting checks passed.

#### T5: Create the initial relational schema

**Status**: Complete

**What**: Define the four domain entities and category association, generate the first versioned migration, and create version-correct database scripts.
**Where**: `apps/backend/prisma`
**Depends on**: T3
**Requirement**: FND-05
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Migration succeeds on an empty disposable database; unique keys, foreign keys, defaults, and deletion behavior match the design.
- [x] Required checks pass and their commands/counts are recorded. At least 6 database assertions covering tables, unique email, category key, foreign keys, defaults, and repeat deployment.

**Tests**: Migration integration
**Gate**: Schema, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(database): add foundation schema`

**Verification**: `pnpm --filter @story/backend prisma:validate` passed with Prisma 7.10.0; `pnpm --filter @story/backend test:schema` applied the versioned migration twice to a disposable PostgreSQL 17 container and passed 6 database tests covering tables, migration idempotence, both unique keys, defaults, and all foreign-key deletion rules. Root lint, typecheck, and build passed.

#### T22: Complete foundation constraint coverage

**Status**: Complete
**What**: Close the verifier gap by proving every database key, enum, required index, and special column invariant promised by the Phase 1 design.
**Where**: `apps/backend/test/database/schema.spec.ts`
**Depends on**: T5
**Requirement**: FND-05, FND-36
**Reuses**: The disposable PostgreSQL schema harness delivered by T5.
**Tools**: Local shell, Docker, and tlc-spec-driven.
**Done when**:

- [x] Duplicate audio storage keys fail and metadata distinguishes the composite story-category primary key from a unique constraint.
- [x] Exact enum members, primary keys, required indexes, field presence, nullability, and special database types match the design.
- [x] The schema gate and full Phase 1 gate pass, ready for the mandatory fresh independent sensor.

**Tests**: PostgreSQL migration integration
**Gate**: Schema followed by Build and independent Phase 1 validation.
**Commit**: `test(database): cover foundation constraints`

**Verification**: The schema suite increased from 6 to 12 PostgreSQL tests and passed against the versioned migration. It now asserts all unique keys, all primary keys, exact enum members, required lookup indexes, every designed field, the only nullable fields, and special database types/length bounds. The full Phase 1 gate passed, and the fresh independent verifier killed all 5 P0 mutations; evidence is recorded in `validation.md`.

### Phase 2

#### T6: Implement database lifecycle

**Status**: Complete

**What**: Implement DatabaseModule connection lifecycle, shutdown, and a bounded connectivity probe.
**Where**: `apps/backend/src/database`
**Depends on**: T5
**Requirement**: FND-07, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Connection failures are propagated without secrets and application shutdown releases connections.
- [x] Required checks pass and their commands/counts are recorded. At least 4 unit cases and 2 real-database connection/shutdown cases.

**Tests**: Unit + database integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(database): manage connection lifecycle`

**Verification**: The backend unit suite passed 26 tests, including six database lifecycle cases for connection, sanitized failures, probing, timeout, and shutdown. The integration suite passed 8 tests, including two PostgreSQL 17 cases that prove a real query succeeds and shutdown closes the underlying pool. Root lint and type checking passed for all three packages.

#### T7: Implement category seeding

**Status**: Complete

**What**: Implement the Catalog-owned category seed capability with a thin Prisma seed entrypoint.
**Where**: `apps/backend/src/catalog/seeding`
**Depends on**: T6
**Requirement**: FND-06, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Repeated and concurrent invocations produce one row per configured dimension/slug and do not create accounts or stories.
- [x] Required checks pass and their commands/counts are recorded. At least 3 unit cases and 3 database cases: first run, repeat, and concurrency.

**Tests**: Unit + database integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(catalog): seed foundation categories`

**Verification**: The backend unit suite passed 29 tests, including three category seed cases. The integration suite passed 11 tests, including three PostgreSQL 17 seed cases proving the exact configured rows, no account or story creation, repeat idempotency, and concurrent idempotency. Root lint and type checking passed for all three packages.

#### T8: Implement local audio storage

**Status**: Complete

**What**: Implement the AudioStorage port and local adapter as one storage component with private generated keys and atomic stream writes.
**Where**: `apps/backend/src/storage`
**Depends on**: T3
**Requirement**: FND-08, FND-09, FND-10, FND-36, FND-41, FND-42
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Round trip preserves bytes; traversal/symlinks are rejected; failed writes do not expose partial final files; missing-object and deletion behavior match design.
- [x] Required checks pass and their commands/counts are recorded. At least 8 unit cases and 6 filesystem cases including failure injection and symlinks.

**Tests**: Unit + filesystem integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(storage): add private local audio storage`

**Verification**: The backend unit suite passed 46 tests, including eight adapter cases and nine key-policy cases. The integration suite passed 19 tests, including eight real-filesystem scenarios covering byte equality, generated keys, metadata, absolute and traversal keys, symlinks, partial-write cleanup, missing objects, and idempotent deletion. Root lint and type checking passed for all three packages.

#### T9: Build the media-capable backend image

**Status**: Complete

**What**: Build a pinned non-root image and a synthetic fluent-ffmpeg compatibility fixture run inside that image.
**Where**: `apps/backend/Dockerfile`
**Depends on**: T2, T3, T5, T8
**Requirement**: FND-11
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] The image starts as non-root, can write its volume, exposes both media binaries, and produces a decodable attenuated-background MP3.
- [x] Required checks pass and their commands/counts are recorded. At least 4 image/media assertions; compare a controlled background signal before/after attenuation, not only command text.

**Tests**: Image smoke + media integration
**Gate**: Image, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `build(backend): add media-capable container`

**Verification**: `pnpm --filter @story/backend test:image` built the pinned Node 24.20.0 image and passed 4 tests. The image runs as the `story` user, writes `/data/audio`, exposes FFmpeg and ffprobe, and uses fluent-ffmpeg to create and decode a 2.037551-second MP3. The controlled background signal measured exactly 18 dB of attenuation. Root lint and type checking passed for all three packages.

#### T10: Compose persistent local services

**Status**: Complete

**What**: Define PostgreSQL, one-shot migrations, API, health ordering, and persistent volumes.
**Where**: `docker-compose.yml`
**Depends on**: T6, T7, T8, T9
**Requirement**: FND-12, FND-13
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Unhealthy database or failed migration prevents API startup; recreation retains a schema-valid account fixture and stored bytes.
- [x] Required checks pass and their commands/counts are recorded. At least 4 isolated Compose scenarios: success, unhealthy database, failed migration, and volume recreation.

**Tests**: Compose integration
**Gate**: Compose, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `build(local): orchestrate persistent development services`

**Verification**: `docker compose config --quiet` passed with isolated test configuration. `pnpm --filter @story/backend test:compose` passed 4 scenarios in an isolated Compose project: successful ordered startup, unhealthy PostgreSQL blocking API creation, migration exit 17 blocking API creation, and `down`/`up` recreation preserving both a schema-valid account and the exact stored-audio SHA-256 checksum.

#### T23: Normalize the Phase 2 formatting boundary

**Status**: Complete

**What**: Scope formatting to authored application files and normalize the Phase 2 sources reported by the formatting gate.
**Where**: `Repository formatting boundary`
**Depends on**: T10
**Requirement**: FND-36
**Reuses**: Existing Prettier configuration and generated-client output from T6.
**Tools**: Local shell and file tools; tlc-spec-driven.
**Done when**:

- [x] Generated, workflow-owned, and planning sources remain untouched while all authored application files pass the repository formatting check.
- [x] The complete Phase 2 build, lint, type, unit, integration, schema, image, and Compose gates pass.

**Tests**: Static formatting boundary plus all established Phase 2 suites
**Gate**: Build followed by all established Phase 2 gates and independent validation.
**Commit**: `style(database): normalize generated source formatting`

**Verification**: `pnpm format:check` passed while generated Prisma, workflow-owned, and planning sources remained excluded. Root lint, typecheck, and build passed for all three packages. The complete backend gate passed 46 unit tests, 19 integration tests, 12 schema tests, 4 image/media tests, and 4 isolated Compose tests, with no failures or skips.

#### T24: Close local storage verification gaps

**Status**: Complete

**What**: Reject configured-root symlink escapes, prove successful deletion, and add isolated unit coverage for the filesystem adapter.
**Where**: `Local storage filesystem adapter`
**Depends on**: T23
**Requirement**: FND-08, FND-09, FND-10, FND-36, FND-41, FND-42
**Reuses**: AudioStorage and NodeStorageFileSystem delivered by T8.
**Tools**: Local shell and file tools; tlc-spec-driven.
**Done when**:

- [x] Read, stat, delete, and write preparation reject a configured root symlink and leave every outside fixture unchanged.
- [x] Deleting an existing object makes only that object unreadable, repeated deletion succeeds, and isolated adapter tests cover safety, publication, metadata, deletion, and error mapping.

**Tests**: Unit + filesystem integration
**Gate**: Full followed by the relevant mutation sensor.
**Commit**: `fix(storage): enforce root confinement`

**Verification**: The backend unit suite passed 54 tests, including eight isolated NodeStorageFileSystem cases for root/ancestor safety, reads, metadata, missing-object mapping, deletion, and publication. The integration suite passed 22 tests, including real regressions for configured-root and ancestor symlinks plus successful deletion that leaves a second object byte-identical. The no-op deletion mutation is killed by the exact `rm` assertion and the unreadable-after-delete outcome.

#### T25: Measure attenuation in the final mix

**Status**: Complete

**What**: Measure the controlled background component in the delivered mixed MP3 instead of an auxiliary attenuated file.
**Where**: `Container media compatibility fixture`
**Depends on**: T23
**Requirement**: FND-11, FND-36
**Reuses**: Synthetic fluent-ffmpeg compatibility check delivered by T9.
**Tools**: Local shell, Docker, FFmpeg, and tlc-spec-driven.
**Done when**:

- [x] The image test proves the background component in the final decoded MP3 is attenuated by approximately 18 dB.
- [x] Changing only the final mix attenuation to 0 dB makes the image test fail.

**Tests**: Image/media integration
**Gate**: Image followed by the relevant mutation sensor.
**Commit**: `test(audio): verify final mix attenuation`

**Verification**: The 4 image/media tests passed with a measured 17.9 dB reduction of the 200 Hz background component in the final decoded MP3. An isolated fixture mutation changing only the final mix filter from `-18dB` to `0dB` measured 0 dB and failed the exact `>= 17.5` assertion while the other three image tests remained green.

#### T26: Prove Nest-owned database shutdown

**Status**: Complete

**What**: Exercise DatabaseModule through a real Nest application close and make cold container setup bounded and safely cleanable.
**Where**: `Database lifecycle integration harness`
**Depends on**: T23
**Requirement**: FND-07, FND-36
**Reuses**: DatabaseModule and PostgreSQL lifecycle suite delivered by T6.
**Tools**: Local shell, Docker, Nest testing, and tlc-spec-driven.
**Done when**:

- [x] Closing a Nest application that imports DatabaseModule releases its real PostgreSQL pool.
- [x] Container startup has an explicit bounded timeout and partial setup can be torn down without an open handle.

**Tests**: Unit + database integration
**Gate**: Full followed by the relevant mutation sensor.
**Commit**: `test(database): exercise module shutdown`

**Verification**: The unit suite passed 54 tests and the integration suite passed 23 tests. The new Nest integration imports DatabaseModule with a real Prisma/PostgreSQL pool, proves the probe succeeds after `app.init()`, closes the application, and asserts the pool rejects further queries. PostgreSQL startup is bounded to 60 seconds, the setup hook to 75 seconds, and cleanup tolerates incomplete initialization.

#### T27: Isolate category repository behavior

**Status**: Complete

**What**: Add deterministic unit coverage for the Prisma category seed repository transaction and upsert payloads.
**Where**: `Catalog category seed repository`
**Depends on**: T23
**Requirement**: FND-06, FND-36
**Reuses**: PrismaCategorySeedRepository delivered by T7.
**Tools**: Local shell and file tools; tlc-spec-driven.
**Done when**:

- [x] Unit tests assert one transactional upsert per configured category, exact unique keys/create/update values, and persistence failure propagation.
- [x] Existing real-database repeat and concurrency tests remain green.

**Tests**: Unit + database integration
**Gate**: Full followed by the complete Phase 2 gate and independent re-verification.
**Commit**: `test(catalog): isolate category seed repository`

**Verification**: The unit suite passed 57 tests, including three isolated repository cases with exact composite keys, create/update payloads, one three-operation transaction, and failure propagation. The integration suite passed 23 tests, preserving real PostgreSQL repeat and concurrency coverage. Root lint, typecheck, build, formatting, 12 schema tests, 4 image/media tests, and 4 isolated Compose tests all passed in the complete Phase 2 gate.

### Phase 3

#### T11: Implement password hashing adapter

**Status**: Complete

**What**: Implement the password port and Argon2id adapter, including failure handling.
**Where**: `apps/backend/src/auth/infrastructure/password`
**Depends on**: T2
**Requirement**: FND-14, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Repeated hashing uses different salts; correct passwords verify; wrong or malformed hashes fail safely.
- [x] Required checks pass and their commands/counts are recorded. At least 4 unit cases and 3 real-crypto cases.

**Tests**: Unit + crypto integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): add password hashing adapter`

**Verification**: The backend unit suite passed 61 tests, including four adapter cases for the Argon2id option, stable hashing failures, verification arguments, and malformed-hash handling. The integration suite passed 26 tests, including three real-crypto cases that prove independent salts, correct and incorrect password verification, and safe malformed-hash rejection.

#### T12: Implement the account repository

**Status**: Complete

**What**: Implement Auth-owned normalized email creation/lookups and deterministic unique-conflict mapping.
**Where**: `apps/backend/src/auth/infrastructure/accounts`
**Depends on**: T6
**Requirement**: FND-15, FND-19, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Email normalization is consistent; duplicate concurrent creates yield one row; missing profiles return a defined absence result.
- [x] Required checks pass and their commands/counts are recorded. At least 5 unit cases and 3 database cases including concurrent duplicate creation.

**Tests**: Unit + database integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): persist adult accounts`

**Verification**: The backend unit suite passed 67 tests, including six isolated repository cases for normalized writes/lookups, defined absence, identifier lookup, unique-conflict mapping, and dependency failure propagation. The integration suite passed 29 tests, including three real PostgreSQL cases that prove normalized persistence, missing lookup results, and exactly one row after concurrent duplicate creation.

#### T13: Implement local account provisioning

**Status**: Complete

**What**: Implement the provisioning use case with a thin local CLI and masked/stdin password input.
**Where**: `apps/backend/src/auth/provisioning`
**Depends on**: T11, T12
**Requirement**: FND-16, FND-17, FND-18, FND-19, FND-32, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Valid PARENT/ADMIN creation succeeds; invalid/duplicate inputs exit 1; existing password/role remain unchanged; credentials never appear in output.
- [x] Required checks pass and their commands/counts are recorded. At least 8 unit cases and 4 CLI cases including duplicate/race handling.

**Tests**: Unit + CLI/database integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): provision local adult accounts`

**Verification**: The backend unit suite passed 77 tests, including ten provisioning/password-input cases for both roles, normalization, validation bounds, duplicate propagation, piped input, and terminal masking. The integration suite passed 33 tests, including four CLI/PostgreSQL cases for successful creation, invalid input, unchanged duplicates, concurrent races, exit codes, and credential-free output.

#### T14: Implement access token adapter

**Status**: Complete

**What**: Implement token issuing/verifying with explicit algorithm, issuer, audience, expiry, and clock boundary.
**Where**: `apps/backend/src/auth/infrastructure/tokens`
**Depends on**: T2, T3
**Requirement**: FND-20, FND-23, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Issued token lifetime is 3600 seconds; malformed, expired, wrong-key, wrong-algorithm, wrong-issuer, and wrong-audience tokens are rejected.
- [x] Required checks pass and their commands/counts are recorded. At least 7 unit cases and 4 signed-token cases, including expiry boundary.

**Tests**: Unit + crypto integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): issue and verify access tokens`

**Verification**: The backend unit suite passed 84 tests, including seven token-adapter cases for exact signing/verifying options, stable failure mapping, and invalid payloads. The integration suite passed 37 tests, including four signed-token cases that prove exact claims, 3600-second expiry boundary behavior, and rejection of malformed, wrong-key, wrong-algorithm, wrong-issuer, and wrong-audience tokens.

#### T15: Implement authenticated actor resolution

**Status**: Complete

**What**: Implement bearer authentication and current-account actor resolution behind an exported Auth capability.
**Where**: `apps/backend/src/auth/guards`
**Depends on**: T12, T14
**Requirement**: FND-23, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Protected test-harness routes reject invalid/missing tokens and absent accounts; authenticated actors use current database roles.
- [x] Required checks pass and their commands/counts are recorded. At least 5 unit and 4 HTTP cases; test-only harness routes are not shipped as product endpoints.

**Tests**: Unit + HTTP integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): resolve authenticated actors`

**Verification**: The backend unit suite passed 94 tests, including ten actor-service/guard cases for malformed headers, invalid tokens, absent accounts, current roles, dependency failures, and request attachment. The integration suite passed 41 tests, including four test-only HTTP harness cases with exact 401 payloads and a public actor allowlist. Root lint, typecheck, build, and formatting passed for all packages; 12 schema, 4 image/media, and 4 Compose tests also passed, for 155 backend tests with no failures or skips.

## Phase 3 Verification Fix Tasks

The independent Phase 3 verification found the following gaps. These tasks are not implemented by the verifier.

### V3-1: Bound provisioning cleanup failures

**Status**: Complete

**What**: Keep `runProvisionAccount` cleanup failures inside the generic CLI error boundary so a rejected `onModuleDestroy()` cannot escape with a connection string or other dependency detail.
**Where**: `apps/backend/src/auth/provisioning/provision-account.ts`
**Requirement**: FND-32, FND-36
**Verify**: Add an isolated unit test with a fixture cleanup rejection containing a connection-string secret; assert a stable exit code/message and no secret in stdout, stderr, or rejection output.
**Done when**: Cleanup failure is mapped to the generic provisioning failure contract and the isolated regression test kills a mutation that rethrows the cleanup error.

**Verification**: The backend unit suite passed 95 tests. The isolated command regression injects a teardown error containing a fixture connection string and asserts resolved exit code 1, the exact generic failure output, no success output, and no leaked secret.

### V3-2: Prove exact accepted password boundaries

**Status**: Complete

**What**: Add provisioning tests for passwords of exactly 12 and exactly 128 characters, alongside the existing invalid-range cases.
**Where**: `apps/backend/src/auth/provisioning/provision-account.service.spec.ts`, `apps/backend/test/account-provisioning.integration-spec.ts`
**Requirement**: FND-16, FND-18, FND-36
**Verify**: Assert both boundary values create valid PARENT/ADMIN accounts and that out-of-range values remain rejected without hashing or persistence.
**Done when**: The accepted 12/128 boundaries and rejected neighboring values are asserted with exact outcomes.

**Verification**: The focused provisioning service suite passed ten tests, including exact acceptance of 12 and 128 characters with role/hash assertions and exact rejection of 11 and 129 before hashing or persistence. The real CLI/PostgreSQL suite passed five tests, including persistence of exact 12- and 128-character boundary passwords as Argon2id hashes with the requested PARENT and ADMIN roles.

### V3-3: Isolate the provisioning command boundary

**Status**: Complete

**What**: Add unit coverage around `runProvisionAccount` argument parsing, generic exit handling, and cleanup behavior without spawning a real process or database.
**Where**: `apps/backend/src/auth/provisioning/provision-account.spec.ts`
**Requirement**: FND-32, FND-36
**Verify**: Inject password/database doubles and assert invalid arguments, dependency failures, duplicate failures, and cleanup failures never expose credentials or dependency details.
**Done when**: Custom CLI behavior has isolated unit evidence for success and failure paths, including the cleanup-secret regression.

**Verification**: The backend unit suite passed 101 tests. Five isolated command cases assert successful argument/payload mapping, invalid-argument short-circuiting, generic dependency and duplicate failures, mandatory cleanup, cleanup-failure containment, exact exit codes/output, and secret absence.

### Phase 4

#### T16: Implement the login endpoint

**Status**: Complete

**What**: Deliver the login use case and its thin controller, DTO validation, generic credential errors, and local rate limit.
**Where**: `apps/backend/src/auth/login`
**Depends on**: T4, T11, T12, T14, T15
**Requirement**: FND-20, FND-21, FND-22, FND-26, FND-32, FND-36, FND-38, FND-39, FND-40
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] The endpoint satisfies status/payload/error contracts, 16 KiB body bounds, and the 10-attempt window; OpenAPI describes it.
- [x] Required checks pass and their commands/counts are recorded. At least 8 unit and 7 HTTP cases, including a clock-controlled rate-limit reset and database unavailability.

**Tests**: Unit + HTTP integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): expose adult login`

**Verification**: The backend unit suite passed 120 tests, including 19 new login-service, DTO-boundary, parser-error, exact password-boundary, client-isolation, attempt-limit, and clock-controlled reset cases. The integration suite passed 51 tests, including nine new HTTP cases for the exact 200 token response, indistinguishable invalid credentials, service unavailability, DTO and malformed-JSON rejection, the 10-attempt window/reset, the exact 16 KiB boundary, and the OpenAPI path.

#### T17: Implement the current-profile endpoint

**Status**: Complete

**What**: Deliver current-profile retrieval with a public field allowlist and documented HTTP contract.
**Where**: `apps/backend/src/auth/profile`
**Depends on**: T4, T15, T16
**Requirement**: FND-24, FND-25, FND-32, FND-36, FND-38, FND-40
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Valid token returns only id/email/role; missing/deleted account and dependency errors map correctly.
- [x] Required checks pass and their commands/counts are recorded. At least 4 unit and 4 HTTP cases; assert absence of passwordHash and secret fields.

**Tests**: Unit + HTTP integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(auth): expose current adult profile`

**Verification**: The backend unit suite passed 123 tests. Profile allowlisting and actor resolution cover both roles, absent actors/accounts, repository failure redaction, and exact 401/503 outcomes. The integration suite passed 57 tests, including six profile HTTP cases for PARENT/ADMIN allowlisting, missing tokens, deleted accounts, database unavailability, secret exclusion, and OpenAPI documentation.

#### T18: Implement Catalog ownership policy

**Status**: Complete

**What**: Implement Catalog-owned owner-or-admin and admin-only policy functions using the authenticated actor contract.
**Where**: `apps/backend/src/catalog/domain/access`
**Depends on**: T4, T15
**Requirement**: FND-02, FND-27, FND-28, FND-29, FND-36
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Own-resource access succeeds; cross-owner PARENT access and PARENT admin-only actions fail; ADMIN passes allowed operations.
- [x] Required checks pass and their commands/counts are recorded. At least 5 unit cases; assert exact allow/deny outcomes, without adding fake public story endpoints.

**Tests**: Unit
**Gate**: Quick, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(catalog): enforce resource ownership policy`

**Verification**: The backend unit suite passed 128 tests, including five Catalog policy cases. They prove own-resource PARENT access, exact FORBIDDEN failures for cross-owner and admin-only PARENT operations, and ADMIN access for both policy functions. Catalog consumes the public authenticated-actor contract without querying Auth persistence or adding a fake HTTP endpoint.

#### T19: Implement readiness endpoint

**Status**: Complete

**What**: Deliver concurrent database/storage readiness probes and the health route, then connect Compose healthcheck to it.
**Where**: `apps/backend/src/health`
**Depends on**: T4, T6, T8, T10
**Requirement**: FND-30, FND-31, FND-32, FND-36, FND-38
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] Healthy dependencies return 200/ok; either failure/2-second timeout returns 503; temporary probe files are cleaned and errors are redacted.
- [x] Required checks pass and their commands/counts are recorded. At least 6 unit and 5 HTTP/integration cases including timeout and cleanup.

**Tests**: Unit + HTTP integration
**Gate**: Full, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(health): expose dependency readiness`

**Verification**: The backend unit suite passed 135 tests, including seven readiness cases for concurrent probes, database/storage failures, byte mismatch, cleanup after failure, cleanup failure, and the exact two-second timeout. The integration suite passed 62 tests, including five readiness HTTP/OpenAPI cases. Compose configuration and all four isolated Compose tests passed with the API healthcheck calling `/api/v1/health`; the backend image builds shared contracts before the API and starts successfully.

#### T20: Create and verify the Expo scaffold

**Status**: Complete

**What**: Create the minimal accessible root screen, host development configuration, and native/web targets.
**Where**: `apps/mobile`
**Depends on**: T1, T4, T19
**Requirement**: FND-01, FND-34, FND-35, FND-37
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. Playwright MCP is mandatory; it must be available before verification.
**Done when**:

- [x] Actual Playwright MCP verifies direct entry, reload, history return, both viewport widths, and absence of application console/network failures.
- [x] Required checks pass and their commands/counts are recorded. At least 5 recorded browser scenarios; type/build checks; native startup evidence for any native target built. No fake claim of background playback validation.

**Tests**: Playwright MCP + build checks
**Gate**: Frontend, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `feat(mobile): establish the Expo scaffold`

**Verification**: Playwright MCP verified direct entry, reload, back/forward history return, visible accessible title rendering without horizontal overflow at 390px and 1280px, zero console errors/warnings, and no unexpected failed requests. The document and Metro bundle returned HTTP 200. `build:web` exported a 331 KB bundle; workspace lint, typecheck, and build passed for all three packages. No native target was built, so no native startup or background-playback result is claimed. Evidence is recorded in `docs/validation/stage-1-frontend.md`.

#### T21: Publish the local setup runbook

**Status**: Complete

**What**: Document install, migrations, seed, provisioning, login, readiness, storage persistence, test commands, and LAN diagnostics.
**Where**: `README.md`
**Depends on**: T10, T13, T16, T17, T18, T19, T20
**Requirement**: FND-33
**Reuses**: Established contracts and completed dependencies; no pre-existing application implementation.
**Tools**: Local shell and file tools; tlc-spec-driven. No additional MCP is required for this task.
**Done when**:

- [x] A clean-checkout rehearsal follows the written commands successfully; every requirement maps to evidence and unverified native prerequisites remain explicit.
- [x] Required checks pass and their commands/counts are recorded. One full isolated setup rehearsal plus the entire implemented unit/integration/build suite; reuse existing tests instead of deferring feature tests here.

**Tests**: Documented workflow rehearsal
**Gate**: Release, as defined in Gate Check Commands; phase closure also runs Build.
**Commit**: `docs(local): document and verify foundation setup`

**Verification**: An isolated clean worktree completed the frozen install, Compose build/migration/startup, repeatable seed, interactive account provisioning, successful login/profile retrieval, invalid-password denial, readiness checks, and database/audio-volume recreation. The release gate passed 135 unit, 62 integration, 12 schema, 4 image, and 4 Compose tests with no skips; all three package lint, typecheck, and build tasks passed, as did formatting and the 331 KB Expo web export. Native-only behavior remains explicitly unverified. Evidence is recorded in `docs/validation/stage-1-runbook.md`.

## Task Granularity Check

| Task | Atomic deliverable | Result |
| --- | --- | --- |
| T1 | Create workspace tooling | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T2 | Create the backend HTTP bootstrap | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T3 | Validate backend configuration | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T4 | Define transport contracts | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T5 | Create the initial relational schema | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T22 | Complete foundation constraint coverage | One cohesive regression-test artifact closing the independent verifier gap |
| T6 | Implement database lifecycle | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T7 | Implement category seeding | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T8 | Implement local audio storage | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T9 | Build the media-capable backend image | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T10 | Compose persistent local services | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T11 | Implement password hashing adapter | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T12 | Implement the account repository | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T13 | Implement local account provisioning | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T14 | Implement access token adapter | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T15 | Implement authenticated actor resolution | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T16 | Implement the login endpoint | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T17 | Implement the current-profile endpoint | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T18 | Implement Catalog ownership policy | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T19 | Implement readiness endpoint | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T20 | Create and verify the Expo scaffold | One cohesive component/endpoint/artifact, including its tests and minimal wiring |
| T21 | Publish the local setup runbook | One cohesive component/endpoint/artifact, including its tests and minimal wiring |

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| --- | --- | --- | --- |
| T1 | None | None | Match |
| T2 | T1 | T1 | Match |
| T3 | T2 | T2 | Match |
| T4 | T1 | T1 | Match |
| T5 | T3 | T3 | Match |
| T22 | T5 | T5 | Match |
| T6 | T5 | T5 | Match |
| T7 | T6 | T6 | Match |
| T8 | T3 | T3 | Match |
| T9 | T2, T3, T5, T8 | T2, T3, T5, T8 | Match |
| T10 | T6, T7, T8, T9 | T6, T7, T8, T9 | Match |
| T11 | T2 | T2 | Match |
| T12 | T6 | T6 | Match |
| T13 | T11, T12 | T11, T12 | Match |
| T14 | T2, T3 | T2, T3 | Match |
| T15 | T12, T14 | T12, T14 | Match |
| T16 | T4, T11, T12, T14, T15 | T4, T11, T12, T14, T15 | Match |
| T17 | T4, T15, T16 | T4, T15, T16 | Match |
| T18 | T4, T15 | T4, T15 | Match |
| T19 | T4, T6, T8, T10 | T4, T6, T8, T10 | Match |
| T20 | T1, T4, T19 | T1, T4, T19 | Match |
| T21 | T10, T13, T16, T17, T18, T19, T20 | T10, T13, T16, T17, T18, T19, T20 | Match |

## Test Co-location Validation

| Task | Code Layer | Matrix Requires | Task Says | Status |
| --- | --- | --- | --- | --- |
| T1 | Workspace/config | Static configuration and install checks | Static configuration and install checks | Included in task |
| T2 | Backend behavior | Unit + HTTP integration | Unit + HTTP integration | Included in task |
| T3 | Backend behavior | Unit + process integration | Unit + process integration | Included in task |
| T4 | Contracts | Type/build boundary checks | Type/build boundary checks | Included in task |
| T5 | Schema | Migration integration | Migration integration | Included in task |
| T22 | Schema | Migration integration | PostgreSQL migration integration | Included in task |
| T6 | Backend behavior | Unit + database integration | Unit + database integration | Included in task |
| T7 | Backend behavior | Unit + database integration | Unit + database integration | Included in task |
| T8 | Backend behavior | Unit + filesystem integration | Unit + filesystem integration | Included in task |
| T9 | Container/media | Image smoke + media integration | Image smoke + media integration | Included in task |
| T10 | Compose runtime | Compose integration | Compose integration | Included in task |
| T11 | Backend behavior | Unit + crypto integration | Unit + crypto integration | Included in task |
| T12 | Backend behavior | Unit + database integration | Unit + database integration | Included in task |
| T13 | Backend behavior | Unit + CLI/database integration | Unit + CLI/database integration | Included in task |
| T14 | Backend behavior | Unit + crypto integration | Unit + crypto integration | Included in task |
| T15 | Backend behavior | Unit + HTTP integration | Unit + HTTP integration | Included in task |
| T16 | Backend behavior | Unit + HTTP integration | Unit + HTTP integration | Included in task |
| T17 | Backend behavior | Unit + HTTP integration | Unit + HTTP integration | Included in task |
| T18 | Backend behavior | Unit | Unit | Included in task |
| T19 | Backend behavior | Unit + HTTP integration | Unit + HTTP integration | Included in task |
| T20 | Frontend | Playwright MCP + build checks | Playwright MCP + build checks | Included in task |
| T21 | Runbook | Documented workflow rehearsal | Documented workflow rehearsal | Included in task |

## Implementation Entry and Exit

Before implementation, review the draft assumptions and design, activate the skill's Execute flow, confirm the proposed tools when required by that flow, and offer worker delegation. No stage 1 code has been written by this planning task.

Before closing implementation, reconcile requirement coverage, run all established gates, collect Playwright/native evidence for affected targets, and obtain the independent Verifier report. Run the skill's validate_state.py only when reporting an implemented feature complete, not for this planning package.
