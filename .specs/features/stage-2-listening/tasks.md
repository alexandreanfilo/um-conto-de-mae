# Stage 2 Catalog and Listening Tasks

**Status:** In execution; T1 complete.
**Specification:** [spec.md](./spec.md). **Design:** [design.md](./design.md).

## Execution Protocol

Execute with the `tlc-spec-driven` skill. For each task, derive tests from its listed acceptance criteria, implement one deliverable, pass its gate, mark the task and traceability before one atomic Conventional Commit, and include those updates in that commit. After the last task, run the independent Verifier with a discrimination sensor and completion gate. This plan alone does not authorize remote actions. Eighteen tasks exceed a single task-budgeted batch, so offer batch sub-agents before Execute; dispatch only if the user accepts.

## Test Coverage Matrix

Provenance: `AGENTS.md`, `ROADMAP.md` section 7, existing `apps/backend/src/**/*.spec.ts`, `apps/backend/test/**/*.integration-spec.ts`, `apps/backend/package.json`, `apps/mobile/package.json`, and `docs/validation/stage-1-frontend.md`. Frontend interaction requires an actual Playwright MCP session with the running Expo web app and backend; native behavior requires a development build on the affected platform.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| UX/design documents | Document review | All roles, four wireframes, states, Stitch adaptation, and acceptance mappings present | `.specs/features/stage-2-listening/*.md` | Document checklist and spec/task validators |
| Backend use cases, policies, validation, adapters | Unit | Every applicable AC, success, boundaries, denial, and dependency failure | `apps/backend/src/**/*.spec.ts` | `pnpm --filter @story/backend test:unit` |
| Prisma, import, HTTP, storage, streaming | Integration plus unit | Real migration/import, all public route happy/empty/error paths, byte-exact Range, private denial | `apps/backend/test/**/*.integration-spec.ts` | `pnpm --filter @story/backend test:integration`; schema test when migrating |
| Transport contracts | Contract/type/build | Public DTO shape and no server imports | `packages/contracts/test`, `packages/contracts/scripts` | `pnpm --filter @story/contracts build` and `pnpm --filter @story/contracts check:imports` |
| Expo screens and shared state | Playwright MCP plus build/type/lint | Entry, forward/back, inputs, filters, playback, loading/empty/failure, real API, responsive and console/network checks | `docs/validation/stage-2-frontend.md` | Expo web and backend + Playwright MCP; `pnpm --filter @story/mobile build:web` |
| Native audio | Device development-build evidence | 15-minute/whole-story playback, lock controls, interruption, headphone disconnect on each affected platform | `docs/validation/stage-2-native.md` | Android/iOS device procedure; no browser substitute |

Tests live with modified backend units. Integration tests supplement them. A frontend task is complete only after its changed flow is exercised with Playwright MCP; a native feature remains pending until its platform proof passes.

## Gate Check Commands

| Gate Level | When to Use | Command or evidence |
| --- | --- | --- |
| Docs | UX plan | Review `spec.md`, `context.md`, `design.md`; run `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-2-listening` and `validate_tasks.py stage-2-listening` |
| Quick | Backend behavior | `pnpm --filter @story/backend test:unit` |
| Full | Real DB, storage, routes, import | Quick + `pnpm --filter @story/backend test:integration`; use `test:schema` for schema change |
| Contracts | DTO changes | `pnpm --filter @story/contracts build` and `pnpm --filter @story/contracts check:imports` |
| Frontend | Every frontend change | `pnpm --filter @story/mobile build:web`; `pnpm lint`; `pnpm typecheck`; real Expo web/API Playwright MCP session recorded under `docs/validation/` |
| Native | Background/lock/interruption behavior | Development-build device procedure on Android and iOS, with evidence per platform |
| Build | Phase end and final delivery | `pnpm lint`, `pnpm typecheck`, `pnpm build`, backend `test:unit`, applicable integration/schema checks, contracts check |

Use the repository's actual scripts and record exact commands and test counts during implementation.

## Execution Plan

Tasks execute in listed order; each phase completes before the next starts. Diagram edges match `Depends on` below.

### Phase 1: UX and public foundations

```text
T1 -> T2 -> T3 -> T4
```

### Phase 2: Catalog and media backend

```text
T5 -> T6 -> T7 -> T8 -> T9 -> T10 -> T11
```

### Phase 3: App and native listening

```text
T12 -> T13 -> T14 -> T15 -> T16 -> T17 -> T18
```

### Phase 4: Integrated acceptance

```text
T19
```

Cross-phase dependencies:

```text
T4 -> T5
T11 -> T12
T18 -> T19
```

## Task Breakdown

### T1: Confirm child and parent UX plan

**Status:** Complete.

**What:** Finalize the documented audience responsibilities, flows, four wireframes, and Stitch adaptation with the approved defaults.
**Where:** `.specs/features/stage-2-listening/design.md`
**Depends on:** None
**Requirement:** LISTEN-01, LISTEN-02, LISTEN-03
**Tools:** Stitch MCP for reference, document review; Skill: `tlc-spec-driven`.
**Done when:** The confirmed age range, parent/child actions, four screen states, visual tokens, accessible controls, and mobile adaptation are explicit; spec and task validators pass.
**Tests:** Document review against 3 acceptance criteria.
**Gate:** Docs.
**Commit:** `docs(ux): finalize stage 2 listening plan`

### T2: Define public transport contracts

**Status:** Complete.

**What:** Add typed public category, story list/detail, pagination, and error response contracts.
**Where:** `packages/contracts/src/catalog.ts`
**Depends on:** T1
**Requirement:** LISTEN-06, LISTEN-07, LISTEN-09
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Types contain only transport fields, dimensions use existing English enum names, and contract boundary checks pass.
**Tests:** Contract shape and import-policy checks in the same task; at least 4 cases.
**Gate:** Contracts.
**Commit:** `feat(contracts): define public catalog responses`

### T3: Add selected published track fields

**Status:** Complete for schema and migration; public-query visibility is verified in T9 and T11.

**What:** Migrate import keys, Story review metadata, selected final track, and publication timestamp.
**Where:** `apps/backend/prisma`
**Depends on:** T2
**Requirement:** LISTEN-07, LISTEN-11, LISTEN-14
**Tools:** Local Prisma tooling; Skill: `tlc-spec-driven`.
**Done when:** Versioned migration deploys, unique nullable import keys and review linkage work, repeat deploy preserves existing rows, and unpublished rows remain inaccessible by public queries.
**Tests:** Schema integration for linkage and migration repeat; at least 3 cases.
**Gate:** Full plus `test:schema`.
**Commit:** `feat(catalog): link published stories to final tracks`

### T4: Define the development starter manifest and asset policy

**Status:** Complete for synthetic development fixtures. Public collection acceptance remains blocked until rights-cleared assets and recorded review exist.

**What:** Establish stable import IDs, source/rights fields, pending review records, category references, and synthetic audio/artwork fixtures for development.
**Where:** `apps/backend/assets/catalog`, `apps/backend/src/import/starter-manifest.ts`
**Depends on:** T3
**Requirement:** LISTEN-04, LISTEN-05
**Tools:** Repository/document review; Skill: `tlc-spec-driven`.
**Done when:** Three to five synthetic items have stable IDs and complete fixture metadata, are marked development-only with pending review, and cannot be treated as publishable; missing real rights-cleared assets are recorded as a public-collection acceptance blocker.
**Tests:** Manifest validation fixture cases for missing required fields; at least 5 cases.
**Gate:** Quick plus document review.
**Commit:** `feat(catalog): define development starter manifest`

### T5: Import validated final media through Audio

**Status:** Complete for Audio-owned validated import; public exposure remains gated by Catalog publication.

**What:** Add the Audio-owned capability that validates, stores, and upserts manifest-owned FINAL tracks.
**Where:** `apps/backend/src/audio/import`
**Depends on:** T4
**Requirement:** LISTEN-04, LISTEN-05, LISTEN-14
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Reimport preserves track ID, rejects undecodable bytes, uses AudioStorage keys, and leaves failures private.
**Tests:** Co-located unit and real storage/media integration; at least 8 cases.
**Gate:** Full.
**Commit:** `feat(audio): import validated starter tracks`

### T6: Upsert starter stories through Catalog

**Status:** Complete for Catalog-owned drafts and reviewed publication; production collection still awaits rights-cleared assets.

**What:** Add Catalog-owned manifest story/category upsert and selected-track publication capability.
**Where:** `apps/backend/src/catalog/import`
**Depends on:** T5
**Requirement:** LISTEN-04, LISTEN-05, LISTEN-07
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Stable import IDs prevent duplicates, user-created stories are untouched, and publication requires credits, recorded ADMIN review, and Audio readiness.
**Tests:** Co-located unit and Prisma integration; at least 8 cases.
**Gate:** Full.
**Commit:** `feat(catalog): upsert rights-cleared starter stories`

### T7: Orchestrate repeatable starter import

**Status:** Complete for local import and isolated development preview; rights-cleared public collection acceptance remains pending.

**What:** Add the local command that validates the manifest and ADMIN identity, then calls Catalog draft, Audio import, and Catalog publication capabilities in order.
**Where:** `apps/backend/src/import`
**Depends on:** T6
**Requirement:** LISTEN-04, LISTEN-05
**Tools:** Local command runner; Skill: `tlc-spec-driven`.
**Done when:** Two runs keep IDs/counts, failed items remain private drafts, unauthorized or unreviewed imports never publish, and output names failed manifest IDs without paths or secrets.
**Tests:** Unit plus PostgreSQL/storage integration for success, retry, and partial failure; at least 7 cases.
**Gate:** Full.
**Commit:** `feat(import): orchestrate repeatable starter catalog`

### T8: Expose public categories

**Status:** Complete.

**What:** Add the grouped public category query and route.
**Where:** `apps/backend/src/catalog/categories`
**Depends on:** T7
**Requirement:** LISTEN-06
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Response has only the three English dimensions and public category fields; OpenAPI is updated.
**Tests:** Co-located unit and endpoint integration for seeded, empty, and failure outcomes; at least 5 cases.
**Gate:** Full.
**Commit:** `feat(catalog): expose public category dimensions`

### T9: Expose filtered published story list

**Status:** Complete for filtered, paginated, validated public list; rights-cleared content acceptance remains pending.

**What:** Add the paginated, filtered public story query and route.
**Where:** `apps/backend/src/catalog/stories/list`
**Depends on:** T8
**Requirement:** LISTEN-07, LISTEN-08
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Stable order, matching total, page bounds, dimension filters, private exclusion, and OpenAPI are demonstrated.
**Tests:** Co-located unit and endpoint/Prisma integration for each filter, empty page, malformed query, and visibility; at least 10 cases.
**Gate:** Full.
**Commit:** `feat(catalog): list filtered published stories`

### T10: Expose published story detail

**Status:** Complete for public detail and uniform private/unknown 404 responses.

**What:** Add the public detail projection and route.
**Where:** `apps/backend/src/catalog/stories/detail`
**Depends on:** T9
**Requirement:** LISTEN-09, LISTEN-10
**Tools:** Local code analysis; Skill: `tlc-spec-driven`.
**Done when:** Detail contains credits and selected media ID; drafts, archives, and unknown IDs produce identical 404 shapes.
**Tests:** Co-located unit and endpoint integration; at least 6 cases.
**Gate:** Full.
**Commit:** `feat(catalog): expose published story detail`

### T11: Stream selected public final audio

**Status:** Complete for public GET/HEAD and single-range streaming with private-track denial.

**What:** Add Audio-owned GET/HEAD content service, bounded AudioStorage reads, and single-range HTTP controller.
**Where:** `apps/backend/src/audio/streaming`
**Depends on:** T10
**Requirement:** LISTEN-11, LISTEN-12, LISTEN-13, LISTEN-14
**Tools:** Local media tests; Skill: `tlc-spec-driven`.
**Done when:** Full, HEAD, prefix/suffix/open-ended ranges, 416, missing bytes, and all private-track denials have exact headers/body and no leaked paths.
**Tests:** Co-located parser/service/controller unit plus real storage/HTTP integration; at least 14 cases.
**Gate:** Full.
**Commit:** `feat(audio): stream published final tracks with ranges`

### T12: Add typed mobile API client

**Status:** Complete. The Expo web entry exercised the typed category request, real API failure, and retry through Playwright MCP.

**What:** Add one configured HTTP boundary for login, categories, stories, and media URL construction.
**Where:** `apps/mobile/src/services/api`, `apps/mobile/src/App.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `apps/mobile/package.json`, `pnpm-lock.yaml`, `docs/validation/stage-2-frontend.md`
**Depends on:** T11
**Requirement:** LISTEN-15, LISTEN-16, LISTEN-17, LISTEN-18
**Tools:** Playwright MCP and running API; Skill: `tlc-spec-driven`.
**Done when:** Client uses transport contracts and English technical names; real requests show expected responses/failures in Expo web with no secret in `EXPO_PUBLIC_*`.
**Tests:** Real backend interaction through Playwright MCP; network and console evidence recorded.
**Gate:** Frontend.
**Commit:** `feat(mobile): add typed catalog API client`

### T13: Implement adult login screen and credential adapter

**Status:** Complete for Expo web. Native secure-storage runtime behavior remains pending with T18 and the device acceptance gate.

**What:** Add adult sign-in UI with native secure token storage and web memory session.
**Where:** `apps/mobile/src/features/auth`, `apps/mobile/src/App.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `apps/mobile/app.json`, `apps/mobile/package.json`, `pnpm-lock.yaml`, `docs/validation/stage-2-frontend.md`
**Depends on:** T12
**Requirement:** LISTEN-15, LISTEN-16
**Tools:** Playwright MCP; Skill: `tlc-spec-driven`.
**Done when:** Valid/invalid login, retry, loading, public browse, and back navigation work against the real API on Expo web; the native secure-storage adapter typechecks. Native runtime behavior is accepted only after a device development-build check in T18.
**Tests:** Playwright MCP real login flow and controlled failure; native secure-storage behavior remains pending until a development build is available.
**Gate:** Frontend. Native runtime claim remains pending T18.
**Commit:** `feat(mobile): add adult sign-in flow`

### T14: Implement public catalog screen

**Status:** Complete for Expo web with development-preview fixtures. Story-card navigation begins in T15; rights-cleared artwork remains pending.

**What:** Add responsive illustrated catalog cards, category filters, paging, and explicit states.
**Where:** `apps/mobile/src/features/catalog/list`, `apps/mobile/src/App.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `docs/validation/stage-2-frontend.md`
**Depends on:** T13
**Requirement:** LISTEN-17, LISTEN-21
**Tools:** Playwright MCP; Skill: `tlc-spec-driven`.
**Done when:** Published cards, each dimension filter, clear action, paging, loading, empty, error/retry, mobile/desktop layout, and accessible names work with the API.
**Tests:** Playwright MCP with real API plus controlled empty/failure fixture; console/network checked.
**Gate:** Frontend.
**Commit:** `feat(mobile): add published story discovery`

### T15: Implement story detail screen

**Status:** Complete for Expo web. The listen action selects the API-provided final media and enters the player route; playback controls follow in T16.

**What:** Add story detail with metadata, source credit, listen action, and preserved catalog return state.
**Where:** `apps/mobile/src/features/catalog/detail`, `apps/mobile/src/features/catalog/list`, `apps/mobile/src/App.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `docs/validation/stage-2-frontend.md`
**Depends on:** T14
**Requirement:** LISTEN-18, LISTEN-21
**Tools:** Playwright MCP; Skill: `tlc-spec-driven`.
**Done when:** Detail, missing/error states, forward/back navigation, responsive layout, and listen action work against the API.
**Tests:** Playwright MCP real detail flow plus controlled missing/failure cases.
**Gate:** Frontend.
**Commit:** `feat(mobile): add story detail flow`

### T16: Implement one shared player and night screen

**Status:** Complete for Expo web with real media and controlled fixtures. Native playback and lock-screen behavior remain pending T18.

**What:** Add app-level playback owner, platform adapters, and the Stitch-inspired night player.
**Where:** `apps/mobile/src/features/player`, `apps/mobile/src/App.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `apps/mobile/app.json`, `apps/mobile/package.json`, `pnpm-lock.yaml`, `docs/validation/stage-2-frontend.md`
**Depends on:** T15
**Requirement:** LISTEN-19, LISTEN-20, LISTEN-21
**Tools:** Playwright MCP and running media route; Skill: `tlc-spec-driven`.
**Done when:** Play/pause, 15-second skips, seek, elapsed/total, unknown duration, errors, story replacement, and navigation continuity work with one active player.
**Tests:** Playwright MCP real media flow plus controlled failures and mobile/desktop visual checks; console/network checked.
**Gate:** Frontend.
**Commit:** `feat(mobile): add single night listening player`

### T17: Configure native background playback

**Status:** Complete as native configuration preparation. Device behavior remains pending T18.

**What:** Configure Expo background playback, an exclusive audio session, lock-screen metadata and controls, and disable recording permissions.
**Where:** `apps/mobile/app.json`, `apps/mobile/src/features/player`, `docs/validation/stage-2-frontend.md`
**Depends on:** T16
**Requirement:** LISTEN-22, LISTEN-23
**Tools:** Expo config introspection and Playwright MCP; Skill: `tlc-spec-driven`.
**Done when:** The generated native configuration includes iOS audio background mode and Android media playback service and permissions without recording permission; the app configures its audio session and one active lock-screen player; the affected web flow still works.
**Tests:** Expo config introspection, typecheck, lint, web build, and Playwright MCP browser regression. Actual native behavior is T18.
**Gate:** Config, Build, and Frontend.
**Commit:** `feat(mobile): configure native background audio`

### T18: Prove native background playback

**What:** Run the listening device procedure separately on Android and iOS and correct any platform behavior found.
**Where:** `docs/validation/stage-2-native.md`, `apps/mobile/src/features/player`
**Depends on:** T17
**Requirement:** LISTEN-15, LISTEN-19 through LISTEN-23
**Tools:** Android/iOS development builds; Skill: `tlc-spec-driven`.
**Done when:** At least 15 minutes or a longer story to its end, lock-screen pause/resume/seek, competing audio, headphone disconnect, secure credential storage, and single-player behavior are evidenced separately on Android and iOS; any unavailable platform stays pending.
**Tests:** Native device evidence per platform; Playwright MCP for any changed browser-compatible controls.
**Gate:** Native plus Frontend.
**Commit:** `test(mobile): prove native lock-screen listening`

### T19: Verify integrated stage 2 acceptance

**What:** Rehearse a clean local import and real login-to-listening journey, record evidence, and close only passing criteria.
**Where:** `docs/validation/stage-2-delivery.md`
**Depends on:** T18
**Requirement:** LISTEN-01 through LISTEN-23
**Tools:** Playwright MCP, Compose, devices, test runners; Skill: `tlc-spec-driven`.
**Done when:** Full backend unit suite and applicable integration/schema tests pass; Expo browser path passes; native results and rights-cleared asset provenance are explicit; the independent Verifier report passes before completion is claimed.
**Tests:** Existing full backend, contract, frontend MCP, and native acceptance evidence; no deferred test is called passing.
**Gate:** Build, Frontend, Native, and independent verifier.
**Commit:** `docs(stage-2): record integrated listening validation`

## Diagram-Definition Cross-Check

| Phase | Task bodies and diagram | Status |
| --- | --- | --- |
| 1 | T1→T2→T3→T4 | Match |
| 2 | T5→T6→T7→T8→T9→T10→T11 | Match |
| 3 | T12→T13→T14→T15→T16→T17→T18 | Match |
| 4 | T19 has only a backward-phase dependency | Match |

Cross-phase dependencies are T4→T5, T11→T12, and T18→T19; all point backward in phase order.

## Task Granularity Check

| Tasks | Deliverable scope | Status |
| --- | --- | --- |
| T1–T4 | One plan, contract, migration, or manifest per task | Granular |
| T5–T11 | One domain capability or endpoint per task, with co-located tests | Granular |
| T12–T18 | One API boundary, screen, player, native configuration, or device proof per task | Granular |
| T19 | One integrated acceptance report | Granular |

## Test Co-location Validation

| Tasks | Layer | Matrix requires | Task says | Status |
| --- | --- | --- | --- | --- |
| T1 | UX/design docs | Document review | Document review | Match |
| T2 | Contracts | Contract/type/build | Contract checks | Match |
| T3 | Schema | Integration | Schema integration | Match |
| T4 | Manifest validator | Backend unit | Unit fixture cases | Match |
| T5–T11 | Backend behavior and boundaries | Unit + integration | Co-located unit + integration | Match |
| T12–T16 | Expo app | Playwright MCP + build | Real API MCP and controlled failure checks | Match |
| T17 | Native audio configuration + browser-compatible controls | Config introspection + MCP | Config + MCP | Match |
| T18 | Native playback | Native device + MCP for browser changes | Native + MCP | Match |
| T19 | Integrated acceptance | All relevant gates | Full gate and evidence | Match |
