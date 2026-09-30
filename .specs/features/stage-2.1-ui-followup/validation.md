# Stage 2.1 UI Follow-up Validation

## Validation: PASS

**Date**: 2026-09-30  
**Spec**: `.specs/features/stage-2.1-ui-followup/spec.md`  
**Diff range**: `673e91d..30e676a` (T1–T10)  
**Verifier**: independent sub-agent (author ≠ verifier)  
**Verdict**: T10 closes the only previously confirmed accessibility gap. Both dock controls show theme-contrasted 3px focus borders, retain 48×48px boxes, and continue to work with Enter. The earlier dock-label mutation remains relevant because T10 changes focus presentation without altering label mapping.

## Task Completion

| Task | Status | Notes |
| --- | --- | --- |
| T1–T7 | ✅ Done | Implementation commits `adccb0c` through `97a05ac`; prior validation evidence remains at `docs/validation/stage-2.1-ui-followup.md`. |
| T8 | ✅ Done | `27013f5` aligns the appearance test with the single catalog selector and explicitly checks route propagation. |
| T9 | ✅ Done | `ac81932` adds visible focus styling for story cards; independently checked with keyboard and measured box geometry. |
| T10 | ✅ Done | `30e676a` adds day/night focus borders to both dock controls; independently checked through Playwright. |

## Spec-Anchored Acceptance Criteria

| Criterion | Spec-defined outcome | `file:line` + evidence/assertion | Result |
| --- | --- | --- | --- |
| Browse 1: catalog hierarchy uses current API response | Header, welcome, filter chips, featured item and supporting results | `apps/mobile/src/features/catalog/list/CatalogScreen.tsx:62-102,117-121,123-177,185-213,230-277,309-342`; live Playwright load showed Antônio and supporting stories. `GET /categories` and `GET /stories?page=1` returned 200 (fresh check); prior details at `docs/validation/stage-2.1-ui-followup.md:5-15`. | ✅ Pass |
| Browse 2: <768px single column, reachable controls, no horizontal overflow | Mobile composition fits the 390px viewport | `CatalogScreen.tsx:46-47,128-130,242-245,648,675-703`; Playwright `documentElement.clientWidth/scrollWidth/body.scrollWidth` measured 390/390/390 at 390×844; detail and player also measured document width 390. | ✅ Pass for overflow; reachability follows horizontal filter `ScrollView` source and prior flow evidence, not a fresh exhaustive control sweep |
| Browse 3: ≥768px centered, max 1200px | At 1280px content is 1200px and centered with 40px side margins | `CatalogScreen.tsx:46-47,128,684,694-701`; live Playwright measured shell `maxWidth=1200px`, `x=40`, `width=1200`; document width/scroll width 1280/1280. | ✅ Pass |
| Browse 4: category selection issues matching query | Existing category query semantics retained | `CatalogScreen.tsx:78-102,104-107,247-266`; prior recorded Playwright observed `emotion=playful` and `emotion=calm&timeOfDay=night`, `docs/validation/stage-2.1-ui-followup.md:12`. Not repeated in this bounded run. | ✅ Pass based on recorded evidence |
| Browse 5: empty/error state retains localized actions | Empty uses clear filters; error has retry | `CatalogScreen.tsx:284-307`; prior controlled empty/error/retry evidence at `docs/validation/stage-2.1-ui-followup.md:12-13`. Not repeated in this bounded run. | ✅ Pass based on recorded evidence |
| Theme 1: selecting day changes current/subsequent screens | Day palette and artwork persist through detail/player navigation | `AppearanceContext.tsx:22-52,63-73`; selector `CatalogScreen.tsx:148-167`; detail uses shared context `StoryDetailScreen.tsx:29-31,63-65`; player `PlayerScreen.tsx:42-50,83-87`. Fresh Playwright selected day (`aria-checked=true`), then detail artwork measured `rgb(221, 234, 240)`. | ✅ Pass |
| Theme 2: selecting night changes current/subsequent screens | Night palette and artwork persist through detail/player navigation | Same context/source locations; fresh Playwright selected night, detail and player artwork both measured `rgb(16, 27, 52)`; catalog showed night welcome and radio `aria-checked=true`; return-to-catalog persistence and four-screen appearance evidence in `docs/validation/stage-2.1-ui-followup.md:97-99`. | ✅ Pass |
| Theme 3: accessible localized selected appearance state | Named radio and one checked state | `CatalogScreen.tsx:149-167,492-529`; fresh Playwright selected `Modo noturno` and observed `aria-checked=true`; earlier report also observed its peer false (`docs/validation/stage-2.1-ui-followup.md:10`). | ✅ Pass |
| Theme 4: intended typefaces | Plus Jakarta Sans headings/controls; Nunito Sans body | `App.tsx:3-12,24-32`; `AppearanceContext.tsx:34-36,49-51`; font checks returned true for `PlusJakartaSans_700Bold` and `NunitoSans_400Regular`; catalog title computed face and T8 evidence at `docs/validation/stage-2.1-ui-followup.md:99`. Spec does not define role-specific weights or enumerate all controls. | ⚠️ Partial precision gap |
| Dock 1: selected story exposes dock on catalog/detail | Identity, state, progress and play/pause control | `App.tsx:46-49,78-89,104-113`; dock mapping `PlaybackDock.tsx:35-55,57-132`; prior live flow verified initial absence, appearance, labels and progress at `docs/validation/stage-2.1-ui-followup.md:73-76`. | ✅ Pass based on recorded evidence |
| Dock 2: open control routes to same full player | Same selected story and owner | `App.tsx:49,78-112`; prior observed position 0:04 on both routes and no extra media response at `docs/validation/stage-2.1-ui-followup.md:74`. | ✅ Pass based on recorded evidence |
| Dock 3: one adapter and position retained across routes | Root-owned adapter is shared; position survives navigation | `App.tsx:49,78-112`; `usePlayback.ts:13-27,42-54`; recorded media response and position evidence at `docs/validation/stage-2.1-ui-followup.md:74`. | ✅ Pass based on recorded evidence |
| Dock 4: loading/unavailable does not claim playing | State label reflects error/loading/playing/paused | `PlaybackDock.tsx:35-55,71-86`; prior controlled loading/error/retry evidence at `docs/validation/stage-2.1-ui-followup.md:75`. | ✅ Pass based on recorded evidence |
| P2 Login 1: account opens login and returns | Existing login route remains usable | `App.tsx:57-76`; `CatalogScreen.tsx:169-175`; keyboard submit, real 401 and return were recorded at `docs/validation/stage-2.1-ui-followup.md:91-95`. | ✅ Pass based on recorded evidence |
| P2 Accessibility 2: names, keyboard, focus and ≥44px all actionable targets | All scoped controls remain accessible by keyboard/name and at least 44px | Fresh Playwright at 390px: theme radio 55.8×44px (Enter toggled checked; visible 1px auto outline); filter chip 108.3×44px (Enter selected; visible 1px auto outline); story card 358×266px (focused border `rgb(232,141,103)`, 3px; dimensions stayed 358×266; Enter navigated to detail loading state); detail listen 324×52px; player play/pause 72×72px, back 165.3×44px, seek 316×44px. Dock actions were named, each 48×48px, and Enter toggled/opened. Day focus: play/pause border 3px `rgb(36,62,99)`, open-player 3px `rgb(232,141,103)`; night focus: play/pause 3px `rgb(226,232,240)`, open-player 3px `rgb(243,201,105)`. Focused box stayed at 48×48px. At 1280px, all 23 rendered catalog buttons/radios measured ≥44px in both dimensions. Locations: `CatalogScreen.tsx:463-477,506-515,587-599,659-665,687`; `StoryDetailScreen.tsx:231-266`; `PlayerScreen.tsx` controls; `PlaybackDock.tsx:115-147,172-190`. | ✅ Pass |

**Spec-anchored status**: Theme-control placement is resolved by T8 and confirmed: the selector intentionally lives in the catalog, as in the Stitch reference; shared context carries the choice through detail and player. Accessibility targets and keyboard focus pass for the inspected control classes. “Stitch composition” remains qualitative and is flagged as a spec-precision caveat.

## Edge Cases

| Edge case | Evidence | Result |
| --- | --- | --- |
| Empty list has localized state and no fabricated featured story/dock | `CatalogScreen.tsx:296-307,309`; `App.tsx:104-113`; prior empty combination observed at `docs/validation/stage-2.1-ui-followup.md:12` | ✅ Pass based on source and recorded run |
| No selected story means no dock/playback claim | `App.tsx:46-48,104-113`; prior initial absence at `docs/validation/stage-2.1-ui-followup.md:73` | ✅ Pass |
| Missing art uses original local placeholder in same frame | `StoryArtwork.tsx:18-64,95` | ✅ Pass by source inspection; no fresh no-art runtime fixture |
| Narrow viewport keeps chips reachable and page width bounded | `CatalogScreen.tsx:242-245,648,675-680`; live 390px width checks on catalog/detail/player showed no overflow | ✅ Pass |
| Theme changed while story/login is open remains after return | `App.tsx:34-38`; `AppearanceContext.tsx:63-73`; T8 browser evidence `docs/validation/stage-2.1-ui-followup.md:97-99`; login evidence `:93-95` | ✅ Pass |

## Discrimination Sensor

Real-tree baseline before sensor: `?? .specs/features/stage-2.1-ui-followup/validation.md`. An isolated detached worktree at `ac81932` under `/tmp/stage21-t9-mutant` changed `PlaybackDock.tsx:46-50` so a playing story exposes the play label instead of the pause label. The scratch Expo web export built and was served from `dist-web` at port 8082. The scratch origin was not in the backend CORS allowlist, so Playwright routed `/api/v1/**` to the real backend through its request context and fulfilled those real responses in the browser. In both scratch and main, Playwright opened Piquenique, started playback, observed `Reproduzindo`, and returned to detail. Scratch returned pause count 0 / play count 1; main returned pause count 1 / play count 0. The expected pause-label assertion killed the mutant and passed on main. `git diff ac81932..30e676a` shows T10 changes focus state/style without changing playback-label mapping, so this sensor remains applicable. Scratch server and worktree were stopped/removed; no application files in the main worktree were changed.

| Mutation | File:line | Browser assertion | Result |
| --- | --- | --- | --- |
| While `status.playing`, return `playAudio` instead of `pauseAudio` | `PlaybackDock.tsx:46-50` in isolated worktree only | Assert `Reproduzindo` state has one `Pausar história` and zero `Reproduzir história` dock controls | ✅ Killed: scratch counts 0/1; main counts 1/0 |

**Sensor depth**: 1 behavior-level mutation. **Result**: 1/1 killed; sensor gate passed.

## Browser Validation

Fresh Playwright MCP checks used the supplied client against Expo `localhost:8081` and backend `localhost:3000`:

- Catalog day/night radio: selected state `aria-checked=true`; night welcome appeared.
- 390×844: document, body, and page widths remained 390 on catalog, detail, and player.
- 1280×800: shell measured `maxWidth=1200px`, x=40px and width=1200px; page had no horizontal overflow.
- Real catalog requests returned HTTP 200 for `/api/v1/categories` and `/api/v1/stories?page=1`.
- Night artwork color was `rgb(16, 27, 52)` in detail and player; day detail artwork was `rgb(221, 234, 240)`.
- Mobile detail listen action measured 324×52px; back action measured 185.3×44px.
- T9 card focus changed the border to 3px accent `rgb(232,141,103)` and compensated padding, keeping its box 358×266px; Enter navigated to the detail loading state.
- Desktop catalog: 23 rendered button/radio actions checked, zero below 44px in either dimension.
- T10 dock in both themes: play/pause and open-player each measured 48×48px before and while focused. Play/pause focus border was 3px dark text in day and 3px light text in night; open-player focus border was 3px accent in both. Enter toggled playback and Enter on the open action entered the player.
- One console error occurred during playback; the bounded run did not classify it. The local Python server's `favicon.ico` 404 is confirmed as an environment request, not an application error. Historical full matrix at `docs/validation/stage-2.1-ui-followup.md:3-99` includes filters, retry, media, dock and login interactions.

Visual-match criteria remain partly subjective: “Stitch composition” lacks numeric spacing/type metrics. The supplied screenshot set and previous visual review are evidence, but not a reproducible pixel-diff assertion.

## Gate Check

| Gate | Command | Result |
| --- | --- | --- |
| Lint | `COREPACK_HOME=/tmp/story-corepack pnpm lint` | ✅ 3 packages passed after `30e676a` |
| Typecheck | `COREPACK_HOME=/tmp/story-corepack pnpm typecheck` | ✅ 3 packages passed after `30e676a`; contracts import-policy check 1 passed |
| Web export | `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` | ✅ Passed after `30e676a` |
| Playwright browser matrix | Targeted fresh flows plus documented historical flows | ✅ Theme/viewport, card/dock focus, keyboard activation, measured targets, and dock mutation check passed |

There is no automated frontend test suite, so before/after frontend test-count comparison is not applicable. Lint, typecheck, web export, and T10 browser flows were verified after `30e676a`.

## Ranked Gaps

1. **Minor — visual acceptance is qualitative.** Define measurable reference criteria or record more objective layout/color/type assertions to reduce reliance on subjective screenshot review.

## Summary

**Overall**: ✅ Ready.  
**Spec-anchored check**: core acceptance behavior is supported by source plus fresh or recorded browser evidence; 1 visual-precision caveat remains.  
**Sensor**: 1 attempted, 1 killed, 0 survived.  
**Gate**: lint, typecheck and web export passed.  
**Next steps**: none for implementation; retain the visual-precision caveat for future specification work.
