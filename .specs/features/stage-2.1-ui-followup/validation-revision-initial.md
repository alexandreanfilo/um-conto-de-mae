# Stage 2.1 UI Follow-up Validation

## Validation: FAIL

**Verdict: FAIL.** The web flows and search API pass their recorded checks, but the desktop font assertion contradicts the unqualified font acceptance criterion. The approved-image branch has no outcome evidence.

**Date:** 2026-10-01
**Spec:** `.specs/features/stage-2.1-ui-followup/spec.md`
**Diff range:** `8d6720c^..4e9f10e` (T11–T17)
**Verifier:** independent sub-agent; author ≠ verifier

## Task completion and gate

T11–T17 each have an atomic commit and checked completion in `tasks.md`. The task order and requirement mapping match the commits. The independent verdict remains open.

| Check | Result |
| --- | --- |
| `COREPACK_HOME=/tmp/story-corepack pnpm lint` | PASS, 3/3 workspace tasks |
| `COREPACK_HOME=/tmp/story-corepack pnpm typecheck` | PASS, 3/3 workspace tasks |
| `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` | PASS, Expo web export |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit` | PASS, 37 suites and 243 tests, 0 skipped |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend exec jest --config jest.integration.config.cjs --runInBand test/story-list.integration-spec.ts` | PASS, 28 PostgreSQL integration tests, 0 skipped |

The first sandboxed gate invocation stopped at Corepack's blocked registry DNS. The approved retry ran all checks above successfully. The changed story-list unit file grew from 7 to 10 cases; the changed integration file grew from 10 to 14 cases. Diff review found no removed test cases, skipped tests, or weakened search assertions.

## Spec-anchored acceptance criteria

`file:line` references below point to executable assertions or observable source branches. The existing Playwright MCP sessions, environment, screenshots, requests, and results are recorded in `docs/validation/stage-2.1-ui-followup.md`; the scripts cited here are the persisted assertions from those sessions. I reviewed that evidence and the diff, but did not claim a new MCP session.

| Criterion | Spec-defined outcome and evidence | Result |
| --- | --- | --- |
| UI21-01 | Live list, filter and detail render: `docs/validation/stage-2.1-ui-followup-revision/t17-final-check.js:57` asserts the actual search response has `total === 1`; `:90` opens the real detail action. `CatalogScreen.tsx:408` renders featured data only from the response. | PASS |
| UI21-02 | Mobile width and reachable actions: `t17-final-check.js:24-33` rejects overflow or any visible button/radio below 44px; the recorded MCP session measured 390px. | PASS |
| UI21-03 | Theme selection and route persistence: `t17-final-check.js:74-76` asserts night selected state and `:102-107` checks it after player navigation; the earlier MCP report covers day and detail/player variants. | PASS |
| UI21-04 | Spec requires Plus Jakarta Sans headings and controls and Nunito Sans body copy without a viewport exception. `CatalogScreen.tsx:57-58`, `:246-259`, `:297` choose Quicksand/Lora on desktop, and `t17-final-check.js:131-134` asserts those non-spec fonts. `reference-audit.md:20` and `design.md:14` prescribe selected desktop exceptions, creating a spec/design conflict rather than an implementation accident. | **FAIL: reconcile the authoritative spec with the intended desktop roles, then assert the decided typography.** |
| UI21-05 | Dock identity, status, progress, play/pause and same-story route are asserted by `t17-final-check.js:17-23`, `:93-104`; `PlaybackDock.tsx:54-84` reads the app playback status. | PASS |
| UI21-06 | Single playback owner is established by `App.tsx:74`, `:91`, `:144-158` and the real media/seek assertion `t17-final-check.js:93-104`. | PASS |
| UI21-07 | Account and access controls: `t17-final-check.js:27-37` rejects small controls and invisible focus, `:78-88` exercises the real 401 login and return. | PASS |
| UI21-08 | `t17-final-check.js:23-33`, `:117-143` assert dock clearance, 390px width, 672px desktop column, and three supporting cards. Four full-page/viewport pairs and reference comparisons are in the MCP record. | PASS for measurable layout; visual similarity remains a reviewed judgment |
| UI21-09 | `t12-ambient-check.js:45-48` asserts pointer trail/fade, `:51-72` rejects motion under reduced motion and hidden page, `:95-137` asserts touch fallback; `t17-final-check.js:39-46`, `:109-111` assert stable art and stopped wave. `AmbientScene.web.tsx:23-31`, `:64-86` implement the two density treatments. | PASS for tested web behavior; native visual runtime pending |
| UI21-10 | `StoryArtwork.tsx:108-115` branches on `artworkUrl` and preserves the same frame; `t17-final-check.js:40-46` checks fallback art presence and stable reduced-motion position. No approved story image was available, and no image-URL fixture asserted cover/crop or matching thumbnail, so the conditional approved-image outcome has no assertion. | **PARTIAL: conditional branch unverified** |
| UI21-11 | `story-list-query.spec.ts:81`, `:95-101`, `:201-213` assert normalization, 100-code-point bound and filter propagation. `story-list.integration-spec.ts:244-254`, `:261-282`, `:289-318`, `:340-355` assert title/synopsis match, composition/paging, public-only results, blank/unmatched and 400 validation. `t17-final-check.js:50-72` asserts live Enter search and category composition; the MCP record covers button, retry, and controlled UI paging. | PASS |
| UI21-12 | `t17-final-check.js:18` rejects media requests from a paused preview, `:23` rejects nav overlap, and `:93-101` verifies real HTTP 206 media and 15-second seek. `App.tsx:76-81` chooses the actual selected/featured story; `CatalogScreen.tsx:118-121` emits null for empty/error results. | PASS |
| UI21-13 | `App.tsx:64-80`, `:235-238`, `:260-283` expose only catalog, theme, player when selected, and account actions. `t17-final-check.js:74-107` asserts the supported route controls retain query, appearance and active playback. | PASS |
| UI21-14 | `t17-final-check.js:23-46`, `:50-111`, `:145` reject overlap, narrow controls, lost focus, reduced-motion drift, wrong API result, and unexpected console errors. The MCP record includes both required viewports and full-page captures. Backend unit and integration checks above pass. | PASS for web; native development-build runtime remains pending under the separate roadmap feature |

**Outcome:** 12 PASS, 1 FAIL, 1 PARTIAL. Native background/lock-screen acceptance is explicitly out of scope for this web follow-up in `spec.md`; `ROADMAP.md` keeps native proof pending, so this report does not claim native correctness.

## Discrimination sensor

I created `/tmp/stage21-verifier-scratch` at HEAD and linked the existing dependency installation. All source mutations and focused Jest runs occurred there. The real-tree porcelain was empty before and after the sensor.

| Mutation | Location | Focused assertion outcome |
| --- | --- | --- |
| Admit 101 Unicode code points by changing `> 100` to `> 101` | `story-list-query.ts:80` | KILLED by `story-list-query.spec.ts:98`, which requires the 101-code-point value to throw. |
| Stop collapsing internal whitespace | `story-list-query.ts:79` | KILLED by `story-list-query.spec.ts:81-86`, which requires `Quiet cloud`. |

**Sensor result:** 2 injected, 2 killed, 0 survived. The scratch worktree was not used to alter the real implementation.

## Quality and edge cases

The search implementation stays in Catalog ownership, uses the existing REST contract, and keeps published/ready-track eligibility before pagination. Its changed tests assert spec outcomes rather than only mock calls. The frontend uses the typed API client and one app-level playback hook. Empty catalog, unmatched query, filter clearing, controlled failure/retry, preview without media, reduced motion, coarse pointer, focus, target sizes, and dock/navigation clearance have recorded web evidence. No approved story-specific image or native development build was available; those conditional/runtime behaviors are not inferred from source alone.

## Ranked fix tasks

1. **Major, UI21-04:** Decide whether the unqualified font AC or the desktop exception in `reference-audit.md:20` and `design.md:14` governs. Update the spec to state the intended role-specific desktop exception or change the desktop fonts; then align `t17-final-check.js:131-134` to that decision. The current browser assertion proves the opposite of the current AC.
2. **Minor, UI21-10:** Exercise an approved-image fixture through featured frame and dock thumbnail, asserting source identity, crop/aspect ratio, and fallback behavior. Keep the rights rule: a fixture may be controlled, but a real story must not be assigned unapproved art.

**Overall:** FAIL until these acceptance gaps are resolved and independently rechecked. The web build and backend search behavior are otherwise green.
