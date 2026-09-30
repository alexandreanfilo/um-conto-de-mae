# Stage 2.1 UI Follow-up Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: activate it by name and follow its Execute flow and Critical Rules. Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, commit, adequacy review, Verifier, and discrimination sensor).

---

**Design**: `.specs/features/stage-2.1-ui-followup/design.md`
**Status**: In Progress

## Test Coverage Matrix

> Generated from codebase, project guidelines, and spec. Guidelines found: `AGENTS.md`, `apps/mobile/package.json`, and `docs/validation/stage-2-delivery.md`.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Expo screen and app-shell interactions | Playwright MCP | Every UI21 acceptance criterion and listed edge case exercised against running Expo web; real API for catalog/filter/detail/media; day/night at mobile and desktop viewports | Live Expo web app via Playwright MCP; record outcomes in `docs/validation/stage-2.1-ui-followup.md` | Playwright MCP session (manual interaction) |
| Appearance state and font loading | Playwright MCP + build | Day/night selected state persists across routes; intended computed font families are applied; fallback remains renderable if a font fails | Running Expo web app via Playwright MCP | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` |
| Screen presentation | Playwright MCP + visual review | Catalog, detail, player, and dock match the four local reference compositions without overflow or obscured controls at 390×844 and 1280×800 | Running Expo web app via Playwright MCP | `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` |

## Gate Check Commands

> Generated from the repository scripts and required Playwright MCP policy.

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | After a focused UI task | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` and Playwright MCP interaction for the changed flow |
| Full | After connected screen or app-shell tasks | `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile lint` and Playwright MCP with the real API |
| Build | After the final task | `COREPACK_HOME=/tmp/story-corepack pnpm lint`; `COREPACK_HOME=/tmp/story-corepack pnpm typecheck`; `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web`; complete Playwright MCP matrix |

## Execution Plan

Tasks execute in order. Each React Native UI task is exercised in a live Playwright MCP session before it is marked complete.

### Phase 1: Appearance foundation

```
T1 → T2
```

### Phase 2: Themed screens

```
T3 → T4 → T5
```

### Phase 3: Persistent playback

```
T6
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

- [ ] The mobile package declares SDK-compatible Expo Font and both Stitch typeface packages.
- [x] The mobile package declares SDK-compatible Expo Font and both Stitch typeface packages.
- [x] `pnpm-lock.yaml` records the resolved packages.
- [x] Mobile typecheck, lint, and web export pass.

**Verification**: `expo-font@~57.0.4` and both Google font packages at `0.4.2` installed via Expo's SDK-aware installer; mobile typecheck, lint, and web export passed. Runtime font loading is verified with T2.

**Tests**: Playwright MCP confirms the app still loads after the dependency change; no isolated unit suite exists for package metadata.
**Gate**: build

#### T2: Add app-wide appearance and font loading

**What**: Add a day/night appearance context and load bundled typefaces at the application root with a system-font fallback.
**Where**: `apps/mobile/src/theme/AppearanceContext.tsx`
**Depends on**: T1
**Reuses**: Existing `App` root and Expo `useFonts` behavior.
**Requirement**: UI21-03, UI21-04

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [ ] Appearance defaults to day and remains stable across route changes.
- [ ] The context exposes day/night palettes and the selected appearance.
- [ ] Plus Jakarta Sans and Nunito Sans load from bundled package assets.
- [ ] If a font fails, the app renders with system sans fallback.
- [ ] Mobile typecheck and Playwright MCP app-entry/font checks pass.

**Tests**: Playwright MCP app entry, computed fonts, and route persistence checks.
**Gate**: quick

### Phase 2: Themed screens

#### T3: Rebuild the themed catalog composition

**What**: Render the Stitch brand header, day/night selector, welcome hero, quick category chips, featured story, responsive supporting results, and original missing-art fallback.
**Where**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`
**Depends on**: T2
**Reuses**: Existing filters, pagination, catalog API, localized state messages, and `StorySummary` data.
**Requirement**: UI21-01, UI21-02, UI21-03, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [ ] Desktop and mobile catalog follow the supplied day/night hierarchy.
- [ ] Theme control has an accessible name and selected state and changes the visible theme.
- [ ] Category controls still issue the existing API query and empty/error/retry states remain usable.
- [ ] The app has no horizontal page overflow at 390 CSS pixels.
- [ ] Playwright MCP checks day/night at 390×844 and 1280×800 against the local captures.

**Tests**: Playwright MCP real catalog/API, filter, empty/error, theme, responsive, and accessibility interactions.
**Gate**: quick

#### T4: Restyle story detail for both appearances

**What**: Apply the Stitch type, color, artwork, metadata, and action hierarchy to the story detail screen.
**Where**: `apps/mobile/src/features/catalog/detail/StoryDetailScreen.tsx`
**Depends on**: T3
**Reuses**: Current `catalogApi.story`, existing navigation props, and appearance context.
**Requirement**: UI21-03, UI21-05, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [ ] Detail renders real title, synopsis, duration, categories, author, and source credit in both themes.
- [ ] Back returns to the same catalog filters and page; listen selects the same story in the single playback owner.
- [ ] Loading, missing, and retry states use the selected appearance.
- [ ] Playwright MCP verifies detail entry, back, listen, and both theme variants.

**Tests**: Playwright MCP real API detail flow and navigation.
**Gate**: quick

#### T5: Restyle the immersive full player

**What**: Apply the night/day Stitch system and story artwork to the existing full player while preserving playback controls and status semantics.
**Where**: `apps/mobile/src/features/player/PlayerScreen.tsx`
**Depends on**: T4
**Reuses**: `PlaybackStatus`, existing seek/play/pause/retry callbacks, and appearance context.
**Requirement**: UI21-03, UI21-05, UI21-07

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [ ] Player theme follows the active appearance and the night screen uses the reference sanctuary palette.
- [ ] Play/pause, ±15-second skip, seek, loading, error, and retry remain operational and accessible.
- [ ] Playwright MCP uses real HTTP 206 media and checks controls in both appearances.

**Tests**: Playwright MCP real media, playback state, skip/seek, failure recovery, and appearance interactions.
**Gate**: full

### Phase 3: Persistent playback

#### T6: Add the persistent compact playback dock

**What**: Render a responsive floating dock from `App` using the existing selected story and `usePlayback` state on catalog/detail routes.
**Where**: `apps/mobile/src/App.tsx`
**Depends on**: T5
**Reuses**: The existing single playback hook and its current actions/status.
**Requirement**: UI21-05, UI21-06

**Tools**:

- MCP: Playwright MCP
- Skill: `tlc-spec-driven`

**Done when**:

- [ ] Dock appears only after a story is selected and remains visible on catalog/detail while preserving full-player navigation.
- [ ] Dock identity, progress, loading/error, and play/pause state reflect the same playback instance.
- [ ] Dock controls meet 44px target size and do not cover page controls at 390×844 or 1280×800.
- [ ] Browser flows prove catalog → detail → play → catalog/dock → full player retains the story and position.
- [ ] Full lint, typecheck, web export, and Playwright MCP visual/interaction matrix pass.

**Tests**: Playwright MCP integrated real API and media flow, both themes/viewports, keyboard/accessibility, and browser error/network review.
**Gate**: build

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3

Phase 1: T1 → T2
Phase 2: T3 → T4 → T5
Phase 3: T6
```

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1: Add bundled Stitch typefaces | Mobile dependency | ✅ Atomic |
| T2: Add app-wide appearance/font loading | One shared app capability | ✅ Atomic |
| T3: Rebuild catalog composition | One screen | ✅ Atomic |
| T4: Restyle story detail | One screen | ✅ Atomic |
| T5: Restyle full player | One screen | ✅ Atomic |
| T6: Add persistent dock | One app-shell component/integration | ✅ Atomic |

## Diagram-Definition Cross-Check

| Task | Depends on (task body) | Diagram shows | Status |
| --- | --- | --- | --- |
| T1 | None | None | ✅ Match |
| T2 | T1 | T1 → T2 | ✅ Match |
| T3 | T2 | T2 → T3 | ✅ Match |
| T4 | T3 | T3 → T4 | ✅ Match |
| T5 | T4 | T4 → T5 | ✅ Match |
| T6 | T5 | T5 → T6 | ✅ Match |

## Test Co-location Validation

| Task | Code layer | Matrix requires | Task says | Status |
| --- | --- | --- | --- | --- |
| T1 | Font dependency | Playwright MCP + build | Playwright MCP + web export | ✅ Match |
| T2 | Appearance/font app behavior | Playwright MCP + build | Playwright MCP | ✅ Match |
| T3 | Catalog screen/API interaction | Playwright MCP | Playwright MCP | ✅ Match |
| T4 | Story detail/navigation | Playwright MCP | Playwright MCP | ✅ Match |
| T5 | Player integration | Playwright MCP | Playwright MCP | ✅ Match |
| T6 | App-shell dock integration | Playwright MCP | Playwright MCP | ✅ Match |
