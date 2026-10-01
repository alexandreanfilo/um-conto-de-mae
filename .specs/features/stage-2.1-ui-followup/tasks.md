# Stage 2.1 UI Follow-up Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: activate it by name and follow its Execute flow and Critical Rules. Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, commit, adequacy review, Verifier, and discrimination sensor).

---

**Design**: `.specs/features/stage-2.1-ui-followup/design.md`
**Status**: T1–T18 and their earlier verification remain historical. T19–T23 implement the user's nine-point Stitch review and await a new independent verdict.

## Test Coverage Matrix

> Generated from codebase, project guidelines, and spec. Guidelines found: `AGENTS.md`, `apps/mobile/package.json`, and `docs/validation/stage-2-delivery.md`.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Font dependency resolution | Typecheck and web build | SDK-compatible bundled packages resolve and Metro can export the app | `apps/mobile/package.json`, `pnpm-lock.yaml` | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` |
| Appearance context module | Typecheck | Public appearance union and palette values compile; runtime state is checked when mounted in T3 | `apps/mobile/src/theme/AppearanceContext.tsx` | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` |
| Appearance state and font loading | Playwright MCP + build | Day/night selected state persists across routes; intended computed font families are applied; fallback remains renderable if a font fails | Running Expo web app via Playwright MCP | Playwright MCP session (manual interaction) |
| Expo screen and app-shell interactions | Playwright MCP | Every UI21 acceptance criterion and listed edge case exercised against running Expo web; real API for catalog/filter/detail/media; day/night at mobile and desktop viewports | Live Expo web app via Playwright MCP; record outcomes in `docs/validation/stage-2.1-ui-followup.md` | Playwright MCP session (manual interaction) |
| Screen presentation | Playwright MCP + visual review | Catalog, detail, player, and dock match the four local reference compositions without overflow or obscured controls at 390×844 and 1280×800 | Running Expo web app via Playwright MCP | `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` |
| Catalog text query | Backend unit + integration | Bounds/normalization, title/synopsis matching, publication visibility, combined filters, pagination and failures | `apps/backend/src/catalog/stories/list/*.spec.ts`, `apps/backend/test/*.integration-spec.ts` | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit`; `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:integration` |
| Search capsule and shared state | Playwright MCP + real API | Submit/Enter, query and filter persistence, seven-result display cap, empty/error/retry, accessible name | Running Expo web app via Playwright MCP | Playwright MCP session (manual interaction) |
| Ambient and artwork motion | Playwright MCP visual/runtime review | Four full-page variants, separate motion frames, reduced motion, hidden tab, touch fallback, no overflow or console errors | Running Expo web app via Playwright MCP | Playwright MCP session (manual interaction) |
| Floating dock and mobile navigation | Playwright MCP + real media | Paused preview, safe-area anchoring, route actions, single player, progress/seek, back navigation | Running Expo web app via Playwright MCP | Playwright MCP session (manual interaction) |

## Gate Check Commands

> Generated from the repository scripts and required Playwright MCP policy.

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | After a focused UI task | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` and Playwright MCP interaction for the changed flow |
| Full | After connected screen or app-shell tasks | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile lint` and Playwright MCP with the real API |
| Build | After the final task | `COREPACK_HOME=/tmp/story-corepack pnpm lint`; `COREPACK_HOME=/tmp/story-corepack pnpm typecheck`; `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web`; complete Playwright MCP matrix |

## Execution Plan

Tasks execute in order. Each React Native UI task is exercised in a live Playwright MCP session before it is marked complete. The first execution ended at T10; the reopened sequence begins at T11.

### Phase 1: Appearance foundation

```
T1 → T2 → T3
```

### Phase 2: Themed screens

```
T4 → T5 → T6
```

### Phase 3: Persistent playback

```
T7
```

### Phase 4: Verification alignment

```
T8
```

## Task Breakdown

### Phase 1: Appearance foundation

#### T1: Add bundled Stitch typefaces

**What**: Add Expo Font and the Plus Jakarta Sans and Nunito Sans font packages using versions compatible with the repository's Expo SDK.
**Where**: `apps/mobile/package.json`
**Depends on**: None
**Reuses**: Existing Expo SDK and pnpm workspace.
**Requirement**: UI21-04
**Status**: ✅ Complete

**Tools**:

- MCP: None
- Skill: `tlc-spec-driven`

**Done when**:

- [x] The mobile package declares SDK-compatible Expo Font and both Stitch typeface packages.
- [x] `pnpm-lock.yaml` records the resolved packages.
- [x] Mobile typecheck, lint, and web export pass.

**Verification**: `expo-font@~57.0.4` and both Google font packages at `0.4.2` installed via Expo's SDK-aware installer; mobile typecheck, lint, and web export passed. Containerized Playwright MCP loaded the app and the real categories/stories API returned HTTP 200; 0 browser console errors.

**Tests**: Mobile typecheck/build plus Playwright MCP app-entry and real API smoke check; no isolated unit suite exists for package metadata.
**Gate**: build

#### T2: Define shared day/night palettes

**What**: Define the app-wide day/night appearance context, palettes, font roles, and selected appearance state.
**Where**: `apps/mobile/src/theme/AppearanceContext.tsx`
**Depends on**: T1
**Reuses**: Existing React state patterns in app screens.
**Requirement**: UI21-03
**Status**: ✅ Complete

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Appearance defaults to day and exposes a setter plus day/night palettes.
- [x] Theme tokens define page, surface, text, accent, border, and font roles.
- [x] Mobile typecheck passes.

**Verification**: Mobile typecheck and lint passed. Containerized Playwright MCP opened the current catalog, observed real category/story HTTP 200 responses, and reported no browser console errors.

**Tests**: TypeScript typecheck validates the exported context shape/palette; Playwright MCP smoke-checks the app entry while the new context is not yet mounted.
**Gate**: quick

#### T3: Load bundled typefaces and mount appearance state

**What**: Load bundled Plus Jakarta Sans and Nunito Sans in the app root and wrap routes with the appearance provider, retaining a system fallback on font load error.
**Where**: `apps/mobile/src/App.tsx`
**Depends on**: T2
**Reuses**: Existing app root and Expo `useFonts` behavior.
**Requirement**: UI21-03, UI21-04
**Status**: ✅ Complete

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Appearance provider wraps the app routes.
- [x] Plus Jakarta Sans and Nunito Sans load from bundled package assets.
- [x] If a font fails, the app continues rendering with platform fallback fonts.
- [x] Playwright MCP confirms app entry, story detail/back navigation, and both font faces registered.

**Verification**: Playwright MCP opened the real app, navigated catalog → Antônio detail → catalog through real API responses, confirmed `document.fonts.check()` for `PlusJakartaSans_700Bold` and `NunitoSans_400Regular`, and reported 0 console errors.

**Tests**: Playwright MCP app entry, detail/back navigation, and bundled font registration.
**Gate**: quick

### Phase 2: Themed screens

#### T4: Rebuild the themed catalog composition

**What**: Render the Stitch brand header, day/night selector, welcome hero, quick category chips, featured story, responsive supporting results, and an original reusable missing-art illustration with localized copy.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/src/features/catalog/list/StoryArtwork.tsx`, `apps/mobile/src/locales/pt-BR.ts`
**Depends on**: T3
**Reuses**: Existing filters, pagination, catalog API, localized state messages, and `StorySummary` data.
**Requirement**: UI21-01, UI21-02, UI21-03, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Desktop and mobile catalog follow the supplied day/night hierarchy.
- [x] Theme control has an accessible name and selected state and changes the visible theme.
- [x] Category controls still issue the existing API query and empty/error/retry states remain usable.
- [x] The app has no horizontal page overflow at 390 CSS pixels.
- [x] Playwright MCP checks day/night at 390×844 and 1280×800 against the local captures.

**Verification**: Containerized Playwright MCP covered the live catalog at 390×844 and 1280×800, captured day/night reference screenshots, toggled accessible radio controls and checked the selected state is exposed through `aria-checked`, selected `playful`, `calm`, and `night` filters and observed their real API query strings, confirmed an empty result, mocked one failed stories request and retried successfully, entered a real story detail, and checked no horizontal overflow at 390 CSS pixels. Outcomes and screenshots: `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP real catalog/API, filter, empty/error, theme, responsive, and accessibility interactions.
**Gate**: quick

#### T5: Restyle story detail for both appearances

**What**: Apply the Stitch type, color, artwork, metadata, and action hierarchy to the story detail screen.
**Where**: `apps/mobile/src/features/catalog/detail/StoryDetailScreen.tsx`
**Depends on**: T4
**Reuses**: Current `catalogApi.story`, existing navigation props, and appearance context.
**Requirement**: UI21-03, UI21-05, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Detail renders real title, synopsis, duration, categories, author, and source credit in both themes.
- [x] Back returns to the same catalog filters and page; listen selects the same story in the single playback owner.
- [x] Loading, missing, and retry states use the selected appearance.
- [x] Playwright MCP verifies detail entry, back, listen, and both theme variants.

**Verification**: Playwright MCP opened the live Antônio story detail from a filtered catalog, reviewed desktop and mobile screenshots in both themes, confirmed title/synopsis/author/source/category/duration from the API, returned to the retained `playful` filter, and exercised `Ouvir esta história`. A controlled detail-request abort exposed the themed retry state and recovered against the real API; a controlled 404 rendered the missing state. Outcomes and screenshots: `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP real API detail flow and navigation.
**Gate**: quick

#### T6: Restyle the immersive full player

**What**: Apply the night/day Stitch system and story artwork to the existing full player while preserving playback controls and status semantics.
**Where**: `apps/mobile/src/features/player/PlayerScreen.tsx`
**Depends on**: T5
**Reuses**: `PlaybackStatus`, existing seek/play/pause/retry callbacks, and appearance context.
**Requirement**: UI21-03, UI21-05, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Player theme follows the active appearance and the night screen uses the reference sanctuary palette.
- [x] Play/pause, ±15-second skip, seek, loading, error, and retry remain operational and accessible.
- [x] Playwright MCP uses real HTTP 206 media and checks controls in both appearances.

**Verification**: Playwright MCP played the live story in both appearances at desktop and mobile sizes. The actual backend returned `206 Partial Content` for `bytes=0-` and `bytes=16351232-` as the browser loaded/searched the audio. Playwright observed play/pause, 15-second skip, seeking to 6:34, loading/playing status and a controlled media failure followed by successful retry. Screenshots and evidence: `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP real media, playback state, skip/seek, failure recovery, and appearance interactions.
**Gate**: full

### Phase 3: Persistent playback

#### T7: Add the persistent compact playback dock

**What**: Render a responsive floating dock from `App` using the existing selected story and `usePlayback` state on catalog/detail routes.
**Where**: `apps/mobile/src/App.tsx`, `apps/mobile/src/features/player/PlaybackDock.tsx`, `apps/mobile/src/locales/pt-BR.ts`, `apps/mobile/src/features/catalog/detail/StoryDetailScreen.tsx`
**Depends on**: T6
**Reuses**: The existing single playback hook and its current actions/status.
**Requirement**: UI21-05, UI21-06

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Dock appears only after a story is selected and remains visible on catalog/detail while preserving full-player navigation.
- [x] Dock identity, progress, loading/error, and play/pause state reflect the same playback instance.
- [x] Dock controls meet 44px target size and do not cover page controls at 390×844 or 1280×800.
- [x] Browser flows prove catalog → detail → play → catalog/dock → full player retains the story and position.
- [x] Full lint, typecheck, web export, and Playwright MCP visual/interaction matrix pass.

**Verification**: Playwright MCP confirmed the dock is absent before selection and appears on catalog/detail afterward; toggled dock play/pause and error retry; checked its 48px controls and progressbar semantics; verified the detail listen action ends above the dock at 390×844; and compared day/night screenshots at both viewports. After returning from the player, the dock announced `0:04` and reopening the full player showed `0:04` with no additional media requests, confirming shared playback state. Full checks and screenshots are in `docs/validation/stage-2.1-ui-followup.md`.

The adult login route was also opened by accessible name, keyboard tab order and Enter submission were exercised, and returning from the rejected real API login retained night appearance.

**Tests**: Playwright MCP integrated real API and media flow, both themes/viewports, keyboard/accessibility, and browser error/network review.
**Gate**: build

### Phase 4: Verification alignment

#### T8: Align the theme route verification with the shared selector

**What**: Make the independent theme test describe the supplied catalog selector and verify that its day/night value carries through detail and full-player routes.
**Where**: `.specs/features/stage-2.1-ui-followup/spec.md`, `.specs/features/stage-2.1-ui-followup/design.md`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T7
**Reuses**: App-level `AppearanceProvider` and existing detail/player route flows.
**Requirement**: UI21-03, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] The independent test requires changing appearance in the catalog and verifying appearance on detail and player.
- [x] Playwright evidence confirms both day and night persist into detail and player routes.

**Verification**: Playwright MCP toggled day/night at the catalog and verified each radio reported `aria-checked=true`. The catalog heading used `PlusJakartaSans_700Bold`; detail and player art backgrounds were `rgb(16, 27, 52)` in night mode and `rgb(221, 234, 240)` in day mode. This checks propagation from the supplied catalog selector, without adding an unreferenced duplicate on detail/player.

**Tests**: Playwright MCP catalog → detail → player route checks in both appearances.
**Gate**: quick

### Phase 5: Accessibility correction

#### T9: Show visible keyboard focus on story cards

**What**: Give supporting story cards a visible focus border while preserving their keyboard navigation and the responsive card layout.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T8
**Reuses**: Existing `StoryCard` pressable and appearance accent.
**Requirement**: UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Focused story cards show a visible border in the active appearance.
- [x] Enter still opens the selected story and the card remains at least 44px in both dimensions.

**Verification**: In the 390×844 Playwright MCP run, focusing the Piquenique card changed its computed border from 1px neutral to 3px accent (`rgb(232, 141, 103)`); its dimensions were 358×266px. Enter opened the story detail. Lint, typecheck, and Expo web export passed.

**Tests**: Playwright MCP focus, keyboard activation, and measured target size against the running web app.
**Gate**: build

#### T10: Show visible focus on playback dock controls

**What**: Give the dock playback and full-player buttons visible focus borders while retaining their 48px targets and actions.
**Where**: `apps/mobile/src/features/player/PlaybackDock.tsx`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T9
**Reuses**: Existing dock controls and appearance tokens.
**Requirement**: UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [x] Both dock buttons show a visible border on keyboard focus in day and night appearances.
- [x] Enter still toggles playback or opens the full player, and both targets remain at least 44px.

**Verification**: Playwright MCP focused both controls in the exported web app. The play/pause border computed to 3px dark text in day mode and 3px light text in night mode; the open-player border computed to the 3px accent in both modes. Both targets stayed 48×48px. Enter changed the playback action to `Reproduzir história` and opened the full player from the open control.

**Tests**: Playwright MCP focus, keyboard activation, and measured target size with real audio.
**Gate**: build

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5

Phase 1: T1 → T2 → T3
Phase 2: T4 → T5 → T6
Phase 3: T7
Phase 4: T8
Phase 5: T9 → T10
```

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1: Add bundled Stitch typefaces | Mobile dependency | ✅ Atomic |
| T2: Define shared day/night palettes | One context module | ✅ Atomic |
| T3: Load bundled typefaces and mount appearance state | App root | ✅ Atomic |
| T4: Rebuild catalog composition | One screen with its reusable illustration and localized copy | ✅ Complete |
| T5: Restyle story detail | One screen, reusing the catalog artwork | ✅ Complete |
| T6: Restyle full player | One screen reusing shared story artwork | ✅ Complete |
| T7: Add persistent dock | App shell, dock presentation, and route-space adjustment | ✅ Complete |
| T8: Align theme route verification | One acceptance-test clarification with route validation | ✅ Complete |
| T9: Show story-card focus | One screen component and browser evidence | ✅ Atomic |
| T10: Show dock-control focus | One screen component and browser evidence | ✅ Atomic |

## Diagram-Definition Cross-Check

| Task | Depends on (task body) | Diagram shows | Status |
| --- | --- | --- | --- |
| T1 | None | None | ✅ Match |
| T2 | T1 | T1 → T2 | ✅ Match |
| T3 | T2 | T2 → T3 | ✅ Match |
| T4 | T3 | T3 → T4 | ✅ Match |
| T5 | T4 | T4 → T5 | ✅ Match |
| T6 | T5 | T5 → T6 | ✅ Match |
| T7 | T6 | T6 → T7 | ✅ Match |
| T8 | T7 | T7 → T8 | ✅ Match |
| T9 | T8 | T8 → T9 | ✅ Match |
| T10 | T9 | T9 → T10 | ✅ Match |

## Test Co-location Validation

| Task | Code layer | Matrix requires | Task says | Status |
| --- | --- | --- | --- | --- |
| T1 | Font dependency | Playwright MCP + build | Playwright MCP + web export | ✅ Match |
| T2 | Appearance context module | Playwright MCP + build | Typecheck + app smoke | ✅ Match |
| T3 | Appearance/font app behavior | Playwright MCP + build | Playwright MCP | ✅ Match |
| T4 | Catalog screen/API interaction | Playwright MCP | Playwright MCP | ✅ Match |
| T5 | Story detail/navigation | Playwright MCP | Playwright MCP | ✅ Match |
| T6 | Player integration | Playwright MCP | Playwright MCP | ✅ Match |
| T7 | App-shell dock integration | Playwright MCP | Playwright MCP | ✅ Match |
| T8 | Appearance route propagation | Playwright MCP | Playwright MCP | ✅ Match |
| T9 | Catalog card accessibility | Playwright MCP + build | Playwright MCP + web export | ✅ Match |
| T10 | Dock control accessibility | Playwright MCP + build | Playwright MCP + web export | ✅ Match |

## Reopened execution: Stitch fidelity

The previous T1–T18 results and two verifier reports remain historical evidence. The second visual review adds T19–T23 below; its independent verdict will be written to a new `validation.md` after the last task. The prior PASS is archived in [validation-first-review-pass.md](./validation-first-review-pass.md).

```text
T10 → T11 → T12 → T13 → T14 → T15 → T16 → T17 → T18 → previous PASS → T19 → T20 → T21 → T22 → T23 → new independent verification
```

#### T11: Rebuild catalog proportions and responsive hierarchy

**What**: Match the desktop editorial column and mobile header/hero/prompt/chips/card order in both appearances, including typography, glass and glow tokens.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/src/theme/AppearanceContext.tsx`, `apps/mobile/src/App.tsx`
**Depends on**: T10
**Reuses**: Current catalog state, appearance context, local reference HTML/JPEG.
**Requirement**: UI21-01, UI21-02, UI21-08, UI21-14
**Status**: ✅ Complete

**Done when**:

- [x] Desktop editorial content measures approximately 672px at 1280px and mobile fits 390px with the prompt/card visible in the reference order.
- [x] Both appearances have legible type, glass/glow hierarchy and no horizontal overflow or obscured controls.
- [x] Playwright MCP records full-page and viewport comparisons for all four variants and real catalog/filter navigation.

**Verification**: Containerized Playwright MCP measured a 672px centered desktop editorial column, 390px mobile width without document overflow, a 64px mobile header, and 44px minimum visible actions. Four day/night full-content and viewport comparisons were captured under `docs/validation/stage-2.1-ui-followup-revision/`. The real categories, stories, filtered stories and detail API calls returned HTTP 200; returning from detail retained the night theme and `playful` filter. Final mobile typecheck, lint and Expo web export passed. See `docs/validation/stage-2.1-ui-followup.md` for measured evidence and remaining T12–T17 differences.

**Tests**: Playwright MCP live catalog interactions and visual bounds; mobile typecheck, lint and web build.
**Gate**: full

#### T12: Add ambient stars, glows and accessible motion

**What**: Add bounded web starfield and fine-pointer effects plus lightweight touch/native background treatment, with cleanup, visibility pause and reduced-motion fallbacks.
**Where**: `apps/mobile/src/features/catalog/ambient/`, `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`
**Depends on**: T11
**Reuses**: Appearance tokens and archived animation source as reference.
**Requirement**: UI21-09, UI21-14
**Status**: ✅ Complete

**Done when**:

- [x] Night/day web stars and glows are visible and animate without unbounded frames, listeners or particles.
- [x] Reduced motion and hidden page stop continuous effects; touch/native has no custom cursor.
- [x] Playwright MCP inspects two motion frames, reduced-motion state, mobile fallback and console output.

**Verification**: Containerized Playwright MCP ran `docs/validation/stage-2.1-ui-followup-revision/t12-ambient-check.js` against the live Expo web app. Star images and glow transforms changed between visible frames; the fine-pointer trail rose from 0 to 310 alpha and faded to 16 in the final run; reduced motion, controlled hidden-page state and hidden catalog surface stayed stable. A 390px touch context had coarse pointer, no cursor alpha and no page overflow. Four day/night viewport captures were saved. The real `playful` filter still returned HTTP 200, and mobile typecheck, lint and Expo web export passed. Native fallback is static by implementation and typechecked; a native development build was not available for runtime inspection. Detailed evidence is in `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP live motion/fallback inspection; mobile typecheck, lint and web build.
**Gate**: full

#### T13: Add published catalog text query

**What**: Extend `GET /api/v1/stories` with a bounded `q` parameter for title/synopsis search combined with existing filters and pagination; update typed contract/OpenAPI.
**Where**: `apps/backend/src/catalog/stories/list/`, `packages/contracts/`, relevant OpenAPI and backend tests
**Depends on**: T12
**Reuses**: Catalog ownership, current eligibility rules and list response.
**Requirement**: UI21-11, UI21-14
**Status**: Complete

**Done when**:

- [x] Valid, empty, malformed and oversized queries have documented behavior and stable errors.
- [x] Search excludes unpublished stories, composes with filters and pagination, and retains the list contract.
- [x] Catalog unit and integration tests pass; real API responses show expected matches and no matches.

**Verification**: The Catalog parser and use case passed 22 focused unit tests; all 243 backend unit tests passed. The HTTP/Prisma integration suite passed 28 tests using a PostgreSQL Testcontainers instance, including title/synopsis matches, no matches, combined filters, pagination, publication eligibility, malformed queries, and OpenAPI. Backend and contracts typecheck/lint passed. Commands and assertions are recorded in `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Affected Catalog unit tests, backend full unit suite, integration tests, typecheck and lint; document actual commands/results.
**Gate**: full

#### T14: Connect the search capsule to the real catalog

**What**: Add localized accessible text input and submit control, query state, pagination/filter preservation and explicit loading/empty/error behavior; keep mic glyph non-interactive.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/src/services/api/client.ts`, `apps/mobile/src/locales/pt-BR.ts`
**Depends on**: T13
**Reuses**: Current list state and typed API.
**Requirement**: UI21-11, UI21-14
**Status**: Complete

**Done when**:

- [x] Enter and submit issue real `q` requests with current filters; paging persists the query and a new submission resets to page 1.
- [x] Empty and failure states expose localized clear/retry paths; no fake story, voice action or generated result appears.
- [x] Playwright MCP exercises matching, no-match, combined filters, paging, controlled failure and keyboard behavior.

**Verification**: Containerized Playwright MCP exercised the exported Expo web app with the rebuilt live Catalog API. Real HTTP 200 responses covered Enter submission, button submission, matching and unmatched terms, category composition, clearing the query, retry after a controlled failure, and preserving the query after detail/back navigation. A supplemental controlled 13-result response exercised page 2 and reset to page 1; backend real pagination is covered by T13 integration. At 390×844 and 1280×800 the search action measured 44×48px and the document had no horizontal overflow. Normal navigation logged zero console errors or warnings. Mobile typecheck, lint and web export passed. Detailed evidence and captures are in `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP live search/API and controlled failure checks; mobile typecheck, lint and web build.
**Gate**: full

#### T15: Match artwork frames and card motion

**What**: Add approved local brand assets where rights are known; refine the original missing-art fallback, card frame, float and active soundwave visual treatment.
**Where**: `apps/mobile/src/features/catalog/list/StoryArtwork.tsx`, `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/assets/`
**Depends on**: T14
**Reuses**: Existing fallback artwork, appearance and playback state.
**Requirement**: UI21-09, UI21-10, UI21-14
**Status**: Complete

**Done when**:

- [x] Art and thumbnails keep the reference aspect/crop without assigning unapproved Stitch story art to fixtures.
- [x] Float/wave effects animate only in their applicable states and stop for reduced motion.
- [x] Playwright MCP checks day/night cards, missing-art fallback, animation frames and real story identity.

**Verification**: The existing original boat scene fills the featured frame, cards, and dock thumbnail while remote Stitch prototype art remains unused. Containerized Playwright MCP observed featured-art movement from y=461.92 to 459.24, a stable y=462 under reduced motion, five active wave bars changing transform during real audio playback, stable bars under reduced motion, and zero wave bars after pause. Real catalog/detail and audio requests returned HTTP 200/206. Day/night desktop and active mobile captures are saved in `docs/validation/stage-2.1-ui-followup-revision/`; the final session had zero browser console errors or warnings. Mobile typecheck, lint, and web export passed.

**Tests**: Playwright MCP visual/content/motion check; mobile typecheck, lint and web build.
**Gate**: full

#### T16: Float the single-owner playback dock

**What**: Restyle and position the existing dock as the reference glass overlay, with real featured-story paused preview, timeline, supported controls and safe-area clearance.
**Where**: `apps/mobile/src/features/player/PlaybackDock.tsx`, `apps/mobile/src/App.tsx`
**Depends on**: T15
**Reuses**: Root `usePlayback()` and existing player route.
**Requirement**: UI21-05, UI21-06, UI21-12, UI21-14
**Status**: Complete

**Done when**:

- [x] A nonempty catalog shows a paused preview without a media request; empty catalog shows no fabricated dock.
- [x] Starting, pausing, seeking and opening player use the same playback owner; loading/error states remain truthful.
- [x] Dock avoids search, cards and safe area at both widths; Playwright MCP exercises real HTTP media and route continuity. Mobile navigation clearance follows in T17.

**Verification**: Containerized Playwright MCP opened the live catalog at 390×844 and 1280×800. Initial preview made zero media requests; an unmatched query removed it. Playing fetched real detail (HTTP 200) and media (HTTP 206), then a 15-second dock seek updated progress to `0:15 / 10:54`; pause and full-player navigation preserved state. Opening the preview's full player stayed paused. A controlled detail failure showed an error and retry recovered from the real backend. The fixed dock measured 366.6×148px at mobile and 768×148px at desktop; catalog and detail actions remained reachable above it when scrolled. Final captures and checks are in `docs/validation/stage-2.1-ui-followup.md`. Mobile typecheck, lint, and web export passed.

**Tests**: Playwright MCP real media, keyboard and layout checks; mobile typecheck, lint and web build.
**Gate**: full

#### T17: Add supported mobile navigation and final four-variant comparison

**What**: Add the compact reference navigation shell with only supported actions, preserve state across routes and close visual/layout/accessibility gaps exposed by full-page comparison.
**Where**: `apps/mobile/src/App.tsx`, `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T16
**Reuses**: Current routes, appearance state and archived Stitch references.
**Requirement**: UI21-07, UI21-08, UI21-13, UI21-14
**Status**: Complete; independent verification PASS

**Done when**:

- [x] Every actionable mobile nav item works, no unsupported feature is exposed as a dead action, and forward/back retain query, filters, appearance and playback position.
- [x] Four full-page comparisons, viewport captures, measured controls, reduced-motion behavior, browser console/network and real search/media flows are recorded.
- [x] Repository lint, typecheck and Expo web build pass; independent verification is requested after the task commit.

**Verification**: The live Expo web app was exercised through containerized Playwright MCP at 390×844 and 1280×800. The committed `docs/validation/stage-2.1-ui-followup-revision/t17-final-check.js` passed against the real Catalog, Auth, and media APIs. Four day/night viewport and full-content pairs were captured and compared to the archived Stitch exports. At mobile width, all 23 visible actions/radios met the 44px minimum, the dock ended at y=760 above the navigation at y=776, keyboard focus remained visible, and reduced-motion artwork stayed at y=386. Real search returned HTTP 200, invalid login returned its expected HTTP 401, and media returned HTTP 206 with a 15-second seek. No unexpected console error occurred. `pnpm lint`, `pnpm typecheck`, `pnpm build`, Expo web export, and 243 backend unit tests passed. Native development-build behavior remains unverified; see `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP complete revised matrix, backend search test evidence, lint/typecheck/build; independent verifier follows the commit.
**Gate**: build

#### T18: Resolve typography and artwork evidence gaps

**What**: Reconcile the role-specific font requirement with the archived Stitch audit and exercise the approved-image rendering path through a controlled catalog response fixture.
**Where**: `.specs/features/stage-2.1-ui-followup/spec.md`, `.specs/features/stage-2.1-ui-followup/design.md`, `docs/validation/stage-2.1-ui-followup-revision/t17-final-check.js`, `docs/validation/stage-2.1-ui-followup-revision/t17-approved-artwork-fixture.js`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T17 and the first independent Verifier report.
**Reuses**: Running Expo web app, real Catalog response, original fallback, and Playwright MCP session.
**Requirement**: UI21-04, UI21-10
**Status**: Complete; independent re-verification PASS

**Done when**:

- [x] The spec states the mobile and desktop font roles recorded by the Stitch audit, and the browser asserts computed fonts for each role.
- [x] A controlled artwork URL renders in the real featured frame and dock thumbnail with cover crop; removing it restores the original fallback.
- [x] The rerun of the affected live Playwright MCP flows passes and the evidence is recorded without assigning unapproved art to a real story.

**Verification**: The rerun of `t17-final-check.js` measured mobile Plus Jakarta/Nunito and desktop Quicksand/Lora roles while retaining real search HTTP 200, expected invalid-login HTTP 401, media HTTP 206, seek, and no unexpected console error. `t17-approved-artwork-fixture.js` augmented a real HTTP 200 catalog response in the browser; both featured and dock frames loaded the exact 120×80 SVG URL with `cover` and frame-filling bounds, then showed the original fallback after the route was removed. See `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Live Playwright MCP font and controlled artwork assertions; spec/task structural validators and documentation review.
**Gate**: full

### Phase 6: Second visual review

#### T19: Align catalog header controls and eyebrow

**What**: Render transparent sun/moon appearance controls with selected text/icon emphasis, remove the top adult button while retaining a supported login entry, and style the welcome eyebrow as the same bordered pill.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/src/locales/pt-BR.ts`
**Depends on**: T18
**Reuses**: Appearance context, supported login route and current accessible radio state.
**Requirement**: UI21-16, UI21-17, UI21-18
**Status**: Complete

**Done when**:

- [x] Day/night controls have icons, transparent backgrounds, borders, and text/icon selected emphasis at both viewports.
- [x] The top adult button is absent, login remains reachable, and the eyebrow shares the header pill treatment.
- [x] Live Playwright MCP checks theme, login, focus, 44px controls and both viewports with no regression.

**Verification**: `t19-header-check.js` passed through the live Expo web app. The selected day/night radios had transparent backgrounds, 1px borders, sun/moon glyphs and distinct accent text; the eyebrow shared that treatment. Both radio targets met 44px, keyboard focus was visible, and 390px/1280px documents had no overflow. The header account button was absent; mobile navigation and the user-approved desktop footer link entered and left login. Mobile lint, typecheck and web export passed. See `docs/validation/stage-2.1-ui-followup.md` and T19 captures.

**Tests**: Playwright MCP against Expo web and real login route; mobile lint/typecheck/web export.
**Gate**: full

#### T20: Align search capsule and category chips

**What**: Put a decorative microphone in a left yellow gradient square, give the right magnifier a light background with accent icon, remove the right microphone, and restyle category chips as transparent bordered pills.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`
**Depends on**: T19
**Reuses**: Existing typed search and category API, state and accessible labels.
**Requirement**: UI21-19, UI21-20
**Status**: Complete

**Done when**:

- [x] Search has one left decorative mic and a right actionable magnifier with the requested visual roles.
- [x] Category selection emphasizes border/text without filling chips; Enter/button and filter requests still use the real API.
- [x] Playwright MCP verifies style, accessibility tree, real request, empty state and both viewport widths.

**Verification**: `t20-search-check.js` passed through live Expo web and the real Catalog API. It measured the left 44×44px yellow gradient mic, right 44×44px light magnifier, transparent chips with selected border/text emphasis and `aria-pressed=true`. Enter and button searches returned HTTP 200, including a combined category query and empty/clear flow. Mobile and desktop captures showed no overflow; the script recorded zero console errors. Mobile lint, typecheck and export passed.

**Tests**: Playwright MCP against Expo web and real Catalog API; mobile lint/typecheck/web export.
**Gate**: full

#### T21: Inset featured content and cap recent stories

**What**: Add visible inset padding inside the featured frame, center the supporting heading in a bordered pill, request one featured and six supporting stories in publication order, and remove catalog pagination.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/src/locales/pt-BR.ts`
**Depends on**: T20
**Reuses**: Existing Catalog ordering and `pageSize` contract.
**Requirement**: UI21-11, UI21-21, UI21-23
**Status**: Complete

**Done when**:

- [x] Featured image/copy have visible spacing from the frame border at mobile and desktop widths.
- [x] At most six recent supporting stories appear under a centered bordered title, with no pagination controls.
- [x] The API request uses `page=1&pageSize=7`; Playwright MCP verifies real ordering, category/search continuity, and empty states.

**Verification**: `t21-recent-stories-check.js` passed against the real Catalog API. The request used `page=1&pageSize=7`, and response dates descended; six supporting card labels matched response items 2–7. The featured art had a 13px inset at both widths, the supporting heading was centered in a transparent bordered pill, and no pagination controls rendered despite an eighth eligible story. Search and category composition retained the seven-item request and showed the real empty state. Zero console errors and no mobile overflow. Mobile lint, typecheck and export passed; see the T21 validation section and captures.

**Tests**: Playwright MCP against Expo web and real Catalog API; mobile lint/typecheck/web export.
**Gate**: full

#### T22: Recompose the floating playback dock

**What**: Make the dock thinner, move white-to-yellow progress above content, place thumbnail/title and seek/play controls on one row, and add an icon-only appearance toggle at the right.
**Where**: `apps/mobile/src/features/player/PlaybackDock.tsx`, `apps/mobile/src/App.tsx`
**Depends on**: T21
**Reuses**: One app-level `usePlayback` owner and appearance context.
**Requirement**: UI21-22, UI21-05, UI21-06
**Status**: ✅ Complete

**Done when**:

- [x] Dock layout follows the requested progress/content hierarchy, is shorter than the prior 148px mobile dock, and clears navigation/story controls.
- [x] Seek, play/pause, preview and full-player actions keep real media state; the toggle changes the shared appearance.
- [x] Playwright MCP verifies real HTTP 206 media, progress, route continuity, focus and both viewport sizes.

**Verification**: The live Playwright MCP check measured a 101px dock at 390px and 1280px, correct top progress and control order, 44px targets, clear mobile navigation, white-to-yellow gradient, paused preview, shared appearance, real HTTP 206 media, 15-second seek, pause, full-player route continuity, and zero console errors. Mobile lint, typecheck, and Expo web export passed. Evidence: `docs/validation/stage-2.1-ui-followup.md` and `stage-2.1-ui-followup-revision/t22-dock-check.js`.

**Tests**: Playwright MCP against Expo web and real media; mobile lint/typecheck/web export.
**Gate**: full

#### T23: Install supplied logo and compare four final compositions

**What**: Bundle the user's Stitch logo export, render it in the catalog header, and capture/review all four final day/night viewport and full-content compositions.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`, `apps/mobile/assets/`, `docs/validation/stage-2.1-ui-followup.md`
**Depends on**: T22 and the supplied logo file.
**Reuses**: Archived Stitch exports and the Playwright MCP visual matrix.
**Requirement**: UI21-15 and regression of UI21-16 through UI21-23
**Status**: ✅ Complete

**Done when**:

- [x] The supplied drawing is bundled locally, shown at both widths and themes, and carries an accessible brand name.
- [x] Four viewport/full-content pairs are compared with the archived exports; all nine adjustments and relevant interactions pass Playwright MCP.
- [x] Final lint, typecheck, and Expo web export pass. The independent Verifier runs after this task's commit.

**Verification**: The final Playwright MCP composition script checked both supplied 1024×1024 local assets at mobile/desktop widths and both themes, with four viewport and four full-content captures, real catalog HTTP 200, zero failed requests and console errors, and no overflow. T19–T22 interaction scripts passed again. Repository lint/typecheck/build, Expo web export, and 243 backend unit tests passed. Evidence: `docs/validation/stage-2.1-ui-followup.md`.

**Tests**: Playwright MCP full matrix; repository lint/typecheck/build and Expo web export.
**Gate**: build

## Reopened Task Cross-Check

| Task | Dependency in plan | Requirement coverage | Required evidence |
| --- | --- | --- | --- |
| T11 | T10 | UI21-01/02/08/14 | Playwright MCP + build |
| T12 | T11 | UI21-09/14 | Playwright MCP + build |
| T13 | T12 | UI21-11/14 | Backend unit + integration |
| T14 | T13 | UI21-11/14 | Playwright MCP + real API |
| T15 | T14 | UI21-09/10/14 | Playwright MCP + build |
| T16 | T15 | UI21-05/06/12/14 | Playwright MCP + real media |
| T17 | T16 | UI21-07/08/13/14 | Playwright MCP + final gates |
| T18 | T17 | UI21-04/10 | Playwright MCP + spec evidence |
| T19 | T18 | UI21-16/17/18 | Playwright MCP + real route |
| T20 | T19 | UI21-19/20 | Playwright MCP + real API |
| T21 | T20 | UI21-11/21/23 | Playwright MCP + real ordering |
| T22 | T21 | UI21-22/05/06 | Playwright MCP + real media |
| T23 | T22 and logo attachment | UI21-15/16–23 | Playwright MCP + final gates |
