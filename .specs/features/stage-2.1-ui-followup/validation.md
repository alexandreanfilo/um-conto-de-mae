# Stage 2.1 UI Follow-up Validation

**Verdict:** PASS for the revised Expo web scope. Native development-build behavior remains unverified.

**Date:** 2026-10-01

**Spec:** `.specs/features/stage-2.1-ui-followup/spec.md`

**Diff range:** `1bd352c..49d8934` (T19–T23)

**Verifier:** independent sub-agent; author ≠ verifier

## Task and gate results

T19–T23 are marked complete in `tasks.md` and each has one implementation commit: `34a26c5`, `ae73451`, `47797f0`, `c5f635a`, and `49d8934`. `git diff --check 1bd352c..49d8934` passed. The independent T1–T18 PASS and its backend search integration run are archived in `validation-first-review-pass.md:1-64`; this review rechecks the outcomes changed by T19–T23.

| Check | Result |
| --- | --- |
| `COREPACK_HOME=/tmp/story-corepack pnpm lint` | PASS, 3/3 workspace tasks |
| `COREPACK_HOME=/tmp/story-corepack pnpm typecheck` | PASS, 3/3 workspace tasks |
| `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` | PASS, fresh Expo web export including both bundled logo rasters |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit` | PASS, 37 suites, 243 tests, 0 skipped |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-2.1-ui-followup` | PASS, 0 errors/warnings |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_tasks.py stage-2.1-ui-followup` | PASS, 0 errors; 15 existing granularity warnings |

I restarted the local static frontend after the export replaced its bind-mounted directory. I then reran all five committed T19–T23 scripts through the `story-playwright-mcp2` MCP session against `http://localhost:8081` and the real backend at `http://localhost:3000/api/v1`. Each returned `### Result`. The initial 404 before the static-server restart was environmental; the successful reruns followed it. No backend implementation or backend tests changed in this five-commit range, so the archived integration PASS remains the relevant real-boundary backend evidence.

## Spec-anchored acceptance criteria

All `t19-*` through `t23-*` paths below are under `docs/validation/stage-2.1-ui-followup-revision/`. Their cited lines contain assertions executed in the live MCP rerun. Earlier evidence paths and assertion lines are detailed in `validation-first-review-pass.md:32-45`.

| Criterion | Spec outcome and assertion evidence | Result |
| --- | --- | --- |
| UI21-01–04 | Archived `validation-first-review-pass.md:32-35` cites live catalog, no overflow, theme persistence, and computed font-role assertions in `t17-final-check.js:18-54` and `:95-98`. T19/T23 rechecked header and both viewport widths. | PASS, inherited and rechecked where changed |
| UI21-05–07 | Archived `validation-first-review-pass.md:36-38` cites real HTTP 206, seek, one playback owner, adult login, focus and target assertions in `t17-final-check.js:48-58` and `:99-129`. `t22-dock-check.js:48-85` rechecked the changed dock/navigation behavior. | PASS |
| UI21-08–10 | Archived `validation-first-review-pass.md:39-41` cites geometry, motion/reduced-motion and conditional approved-art/fallback assertions. `t23-final-compositions.js:7-38` rechecked the four current day/night viewport and full-content compositions for overflow, loaded local logo, console errors and failed requests. | PASS for web; artwork approval remains separate |
| UI21-11 | `t21-recent-stories-check.js:7-19` requires real `GET /stories?page=1&pageSize=7`, exactly seven items and descending publication dates; `:45-54` requires the six supporting labels to equal response items 2–7 and no pagination buttons. `:71-89` requires trimmed Enter search, retained `q` with category, real zero-match response and empty state. `t20-search-check.js:59-75` requires both Enter and button requests plus clear. Archived `validation-first-review-pass.md:42` cites backend parser/unit and Prisma integration assertions for published-only title/synopsis search, bounds and error behavior. `CatalogScreen.tsx:95-121`, `:129-149`, `:394-431` implements the request and states. | PASS |
| UI21-12–14 | Archived `validation-first-review-pass.md:43-45` cites preview, empty, route, focus, reduced-motion and real API/media checks. `t22-dock-check.js:42-85` rechecks paused preview without media, mobile clearance, accessible focus, real 206 audio, seek, pause and route continuity. `t23-final-compositions.js:7-38` adds the new four-variant request/console check. | PASS for web |
| UI21-15 | `t23-final-compositions.js:16-28` requires the 1024×1024 day/night raster to load from bundled `stitch-logo-*` URLs at 56px mobile and 76px desktop; `:29-38` rejects top account button, overflow, console errors and failed requests at four compositions. `CatalogScreen.tsx:22-23`, `:167-179` selects bundled rasters with the localized accessible brand label. Direct asset review confirms the supplied house/heart mother-and-children drawing. | PASS |
| UI21-16 | `t19-header-check.js:6-16`, `:17-44` requires 44px radio targets, visible focus, transparent 1px bordered sun/moon options, selected accessible radio state and changed text emphasis. `CatalogScreen.tsx:203-218`, `:679-710` supplies the state and icons. | PASS |
| UI21-17 | `t19-header-check.js:46-54`, `:60-69` rejects the top adult button and enters/returns from login through mobile navigation and the desktop footer link. `t23-final-compositions.js:29` repeats the absent-button check in four variants. | PASS |
| UI21-18 | `t19-header-check.js:24-31` requires a transparent, 1px bordered eyebrow pill; `CatalogScreen.tsx:230-240` binds localized copy and theme accent. The night composition in `t19-header-check.js:33-58` remains readable in the live review. | PASS |
| UI21-19 | `t20-search-check.js:9-33` requires exactly one non-button mic, a 44×44 rounded yellow gradient on the left, and a 44px named right action on a light surface; `:59-75` requires real Enter/button searches. `CatalogScreen.tsx:277-341` provides the decorative mic and accent magnifier. | PASS |
| UI21-20 | `t20-search-check.js:35-57` requires transparent chips, selected border/text emphasis and `aria-pressed=true`; `:44-68` requires a real category API request and retained search combination. | PASS |
| UI21-21 | `t21-recent-stories-check.js:21-29`, `:57-70` requires at least 10px artwork inset at desktop/mobile; rerun measured 13px on each side. `CatalogScreen.tsx:865-877` gives the frame 12px padding and copy another 8px, with overflow containment; the archived approved-image fixture `validation-first-review-pass.md:41` exercises the alternate renderer. | PASS |
| UI21-22 | `t22-dock-check.js:13-40`, `:42-51`, `:88-95` requires a dock below 148px, top progress, thumbnail/title and controls in order, gradient fill, 44px controls and navigation clearance at both widths; rerun measured 101px. `:59-85` requires shared appearance, focus, real 206 playback, seek and full-player position continuity. `PlaybackDock.tsx:129-269` supplies this composition and toggle. | PASS |
| UI21-23 | `t21-recent-stories-check.js:13-19`, `:31-54` requires the seven newest published response items, centered transparent bordered supporting title, exactly response items 2–7 as six cards and zero pagination buttons. The rerun returned six matching labels and a centered 1px pill. `CatalogScreen.tsx:148-149`, `:445-465` caps the cards. | PASS |

**Outcome check:** 23/23 web criteria have cited assertion evidence. The nine new visual requirements also received direct review of the saved current captures against the archived Stitch exports. Exact artwork likeness is constrained by the documented original fallback; the supplied logo is local and rendered. The scripts assert measurable layout/behavior and do not claim pixel equality.

## Discrimination sensor

Real-tree `git status --porcelain=v1` was empty before the sensor. I used detached `/tmp/stage21-final-sensor` at `49d8934`, linked existing dependencies, built its Expo web output, served it separately on port 8082, and ran copies of the committed MCP scripts pointed at that port. A controlled route proxy allowed this scratch origin to reach the same real backend despite its CORS allowlist. No real source or test file was changed.

| Scratch behavior mutation | Focused test result | Outcome |
| --- | --- | --- |
| `CatalogScreen.tsx:101`: `pageSize: 7` → `pageSize: 8` | `t21-recent-stories-check.js:7-14` timed out waiting for the required `pageSize=7` response. MCP network log confirmed a real HTTP 200 `pageSize=8` request from the mutant. | KILLED |
| `PlaybackDock.tsx:254-256`: appearance toggle sets the current appearance | `t22-dock-check.js:59-66` timed out waiting for the night radio to become checked after clicking the dock toggle. | KILLED |

**Sensor:** 2 injected, 2 killed, 0 survived. The scratch server stopped, the worktree was removed, and real-tree porcelain again matched the empty baseline.

## Quality and limits

The changed UI keeps the typed Catalog API boundary and one app-level playback owner. It adds no unrelated infrastructure, backend behavior or fabricated catalog items. Tests and fixtures map to the specified search, composition, accessibility, navigation and playback outcomes. The five-commit diff contains no removed backend tests or skipped new tests. Review followed `AGENTS.md` and `.codex/skills/tlc-spec-driven/references/coding-principles.md`.

The live web run covered loading-to-ready, real empty search, filter clearing, account and player navigation, appearance selection, preview, seek, pause, both widths and all four day/night compositions. The archived first review contains the controlled API failure/retry and approved-artwork fixture. Native background playback, lock-screen controls, permissions, interruptions and native-only visual behavior were **not** exercised in a development build; browser PASS does not establish those outcomes.

**Ranked gaps for this web scope:** none. **Remaining verification outside this web scope:** native development-build scenarios above.
