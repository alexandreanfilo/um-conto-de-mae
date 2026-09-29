# Stage 2 web catalog and listening validation

## Validation: PASS

**Date:** 2026-09-29  
**Verdict:** PASS — 21 of 21 web acceptance criteria have outcome evidence, including separate observed play, seek, and media-load failure recovery.  
**Diff:** `46905ce..f87fc86` (98 changed files; no deleted tests).  
**Verifier:** independent of the implementation author. This is a web-scope verdict; native device proof and real-content rights are separate gates.

## Task and evidence scope

T1–T17, T19, and T20 are marked complete in `tasks.md:3,329-341`; the former native T18 has its own feature. The diff includes the UX plan, transport contracts, migration, importer, Catalog and Audio routes, Expo web screens and player, and T12–T20 browser records. The web observations below are recorded Playwright MCP interactions in `docs/validation/stage-2-frontend.md` and `docs/validation/stage-2-delivery.md`; this verifier inspected those records and code/tests but did not run a new MCP browser session. T20 changed documentation only (`git show f87fc86`), so its evidence is an observation record, not an automated regression test.

## Spec-anchored acceptance

| AC | Expected outcome | Exact evidence and assertion/observation | Result |
| --- | --- | --- | --- |
| LISTEN-01 | Plan names age, reading ability, accompaniment, and playback roles. | `design.md:52` states ages 3–6, accompanied and picture/spoken-content preference; `design.md:54-60` assigns choosing, starting and controlling. | PASS |
| LISTEN-02 | Child and adult paths plus four screen wireframes and applicable states. | `design.md:62-81` maps navigation and states; `design.md:99-154` contains login, catalog, detail and player wireframes. | PASS |
| LISTEN-03 | Colors, type, art, icons, sizes, names, focus/contrast and responsive plan. | `design.md:87-97` specifies each item and 44 × 44 target. This is plan evidence, not a measured contrast result. | PASS |
| LISTEN-04 | Two imports keep one Story, selected FINAL track and public Story ID per item. | `apps/backend/test/starter-import.integration-spec.ts:73-82`: `expect(after).toEqual(IDs)` and `expect(audioTrack.count()).toBe(3)` after two runs; `docs/validation/stage-2-delivery.md:8` records stable API IDs/count on two preview imports. | PASS |
| LISTEN-05 | Missing source/rights/title/author/language/category/review/ADMIN/decodable audio stays unpublished with sanitized error. | `apps/backend/src/import/starter-manifest.spec.ts:37-45,48-58,77-90` asserts field/review rejection; `apps/backend/src/import/starter-import.service.spec.ts:62-65` rejects non-ADMIN; `apps/backend/test/final-track-import.integration-spec.ts:75-76` rejects undecodable bytes without a track; `apps/backend/test/starter-import.integration-spec.ts:88-101` keeps failed asset draft private and retries; `apps/backend/src/import/import-starter.ts:62-69` emits only item ID/status or generic failure. | PASS |
| LISTEN-06 | Grouped public categories, English dimension keys, no story data. | `apps/backend/test/public-categories.integration-spec.ts:47-63`: exact empty/grouped response and `not.toContain('stories')`; `packages/contracts/test/catalog.contract.ts:8-12` fixes transport shape. | PASS |
| LISTEN-07 | Published selected valid FINAL only; matching total; order `publishedAt DESC, id ASC`; default page 12. | `apps/backend/test/story-list.integration-spec.ts:88-103` asserts page 12, total, newest-first and filters; `apps/backend/src/catalog/stories/list/story-list-query.spec.ts:52-59` excludes wrong/invalid tracks before counting; `apps/backend/src/catalog/stories/list/prisma-story-list.repository.ts:8-15` gives explicit ordering. Same-timestamp ID tie has implementation evidence but no direct integration assertion. | PASS, precision note |
| LISTEN-08 | Invalid page, size or filter gives 400 `VALIDATION_ERROR`. | `apps/backend/test/story-list.integration-spec.ts:111-115`: `.expect(400)` and exact error body for boundary/malformed cases. | PASS |
| LISTEN-09 | Public detail includes synopsis, author, categories, duration, source credit, final media ID. | `apps/backend/test/story-list.integration-spec.ts:165-177`: exact response fields and three categories. | PASS |
| LISTEN-10 | Draft, archive and unknown detail IDs share neutral 404. | `apps/backend/test/story-list.integration-spec.ts:180-187`: all paths `.expect(404)` and same `{code:'NOT_FOUND', message:'Story was not found.'}`. | PASS |
| LISTEN-11 | Full GET/HEAD return media type, exact length, byte-range header and method-appropriate body. | `apps/backend/test/public-audio.integration-spec.ts:103-115`: exact bytes, length, `audio/wav`, `Accept-Ranges: bytes`, HEAD with no body. | PASS |
| LISTEN-12 | Valid single ranges give 206, exact bytes and correct range/length headers. | `apps/backend/test/public-audio.integration-spec.ts:118-128`: prefix, open and suffix range cases assert `.expect(206)`, exact headers and byte slice. | PASS |
| LISTEN-13 | Unsatisfiable/multipart ranges give 416 with total-size `Content-Range`. | `apps/backend/test/public-audio.integration-spec.ts:130-137`: `.expect(416)`, `bytes */${bytes.length}`, empty body; `apps/backend/src/audio/streaming/byte-range.spec.ts:14-17` covers parser rejection. | PASS |
| LISTEN-14 | Raw, intermediate, unselected, unpublished, unknown and missing bytes give path-free 404. | `apps/backend/test/public-audio.integration-spec.ts:140-150`: all private/missing IDs `.expect(404)`, same neutral body, no `objects/`; `apps/backend/src/audio/streaming/public-audio.service.spec.ts:57-87` tests selection/readiness and missing/mismatched storage. | PASS |
| LISTEN-15 | Valid web login opens catalog and token stays only until reload. | `docs/validation/stage-2-frontend.md:28-31`: MCP observed real 200, catalog session marker, empty browser storage and cleared session after reload; `apps/mobile/src/features/auth/credential-store.ts:3-8` stores web token in module memory. | PASS |
| LISTEN-16 | Failed login/catalog request shows localized actionable retry in same context. | `docs/validation/stage-2-frontend.md:18-19,28-30,37-39`: MCP observed real API outage/retry, real 401, retained credentials, controlled catalog abort/retry with filters preserved. | PASS |
| LISTEN-17 | Catalog shows loading, explicit empty/cards and filter-updated results. | `docs/validation/stage-2-frontend.md:35-41`: real 200 cards and three dimension filters; combined empty and clear; delayed load; controlled error/retry and paging. | PASS |
| LISTEN-18 | Card opens detail with credits and returns to same filter state. | `docs/validation/stage-2-frontend.md:43-47`: real detail 200, credits, listen, player → detail → Calm-filtered catalog; missing/error/retry checks. | PASS |
| LISTEN-19 | One web player exposes pause/play, ±15 s, time, seek and navigation continuity. | `docs/validation/stage-2-delivery.md:38-41`: real media 206; 30-second real-API WAV pause at 0:14, skips to 0:29/back, seek to 0:06, resume, navigation continuity and story replacement; `apps/mobile/src/App.tsx:20,47-62` owns one hook outside screens. | PASS |
| LISTEN-20 | Media load, playback, seek and connectivity failures show localized recoverable error with no false Playing state, then recover on retry. | `docs/validation/stage-2-delivery.md:41` observes invalid media response, localized error, false playing absent, and real-media retry; `docs/validation/stage-2-frontend.md:55` records controlled connectivity abort/retry. `docs/validation/stage-2-delivery.md:44-53` records MCP browser faults: rejected `HTMLMediaElement.play()` and throwing `currentTime` setter each produced the localized alert, `Áudio indisponível`, no `Reproduzindo`, and retry to real HTTP 206 media with time advancing. `apps/mobile/src/features/player/usePlayback.ts:29-39,56-86` sets `playing: false`, `error: true` on both failures and reloads on retry; `apps/mobile/src/features/player/PlayerScreen.tsx:72-84,141-149` maps error to localized text and a retry control. | PASS |
| LISTEN-21 | Night controls have accessible names, ≥44 × 44 CSS-pixel targets and text state labels. | `docs/validation/stage-2-delivery.md:42` records MCP measurements 44/48/72 px at 390 × 844 and visible responsive controls; `apps/mobile/src/features/player/PlayerScreen.tsx:138-145,183-245,253-321` names controls, switches play/pause label, and renders text state/size. | PASS |

## Edge cases and precision

- Import recovery, multipart rejection, unknown duration, and replacement of active story have evidence in `apps/backend/test/starter-import.integration-spec.ts:85-101`, `apps/backend/test/public-audio.integration-spec.ts:130-137`, `docs/validation/stage-2-frontend.md:53-55`, and `docs/validation/stage-2-delivery.md:40-41`.
- The expired-adult-token edge case in `spec.md:110` has no adult authenticated UI action in this stage; no browser test can show a 401 redirect while public playback continues. This is an edge-case precision/scope gap, separate from the numbered AC verdict.
- The same-timestamp `id ASC` tie in LISTEN-07 is implemented at `apps/backend/src/catalog/stories/list/prisma-story-list.repository.ts:14` but lacks a direct endpoint assertion. The existing exact newest-first assertion at `apps/backend/test/story-list.integration-spec.ts:88-94` uses distinct timestamps; a tied-timestamp fixture would make that subcase discriminating. This is a test-depth limitation, not evidence that the ordered query violates the AC.
- LISTEN-03 specifies focus/contrast checks in the plan; the validation records visual inspection, not measured contrast or keyboard focus outcomes. This does not invalidate the *plan* criterion, but it limits UI accessibility proof.

## Gates and sensor

| Gate command | Fresh result |
| --- | --- |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit` | 37 suites, 234/234 tests passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:integration` | 19 suites, 105/105 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:schema` | 15/15 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:image` | 5/5 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/contracts check:imports` | 1/1 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm lint`, `pnpm typecheck`, `pnpm build` | 3 packages passed each via valid Turbo cache replay |
| `EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 COREPACK_HOME=/tmp/story-corepack EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 pnpm --filter @story/mobile build:web` | Web bundle exported |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-2-listening` | 0 errors, 0 warnings |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_tasks.py stage-2-listening` | 0 errors; 7 nonfatal T12–T17 and T20 granularity warnings |

No failed/skipped tests in the baseline suites. Exact pre-feature test count is not recoverable from the prior run logs; the diff deletes no tests.

**Scratch sensor:** Real-tree baseline `git status --porcelain=v1` was exactly `?? .specs/features/stage-2-listening/validation.md`. I created `/tmp/stage2-reverify-sensor-f87fc86` with `git worktree add --detach ... f87fc86` and mutated only that worktree. Mutation 1 changed suffix-range `end = size - 1` to `size - 2` at `apps/backend/src/audio/streaming/byte-range.ts:16`; targeted Jest failed 2 of 12 cases at `byte-range.spec.ts:11` (killed). Mutation 2 removed the cross-story selected-track check at `apps/backend/src/catalog/stories/list/story-list-query.ts:76`; targeted Jest failed 1 of 16 cases at `story-list-query.spec.ts:57` (killed). An initial `||`→`&&` attempt failed TypeScript compilation rather than a behavior assertion and is excluded from the killed count. I removed the scratch worktree with `git worktree remove --force`; real-tree porcelain again showed only the same untracked validation report. Sensor result: **2 behavior mutants killed, 0 survived**.

## Remaining evidence limits, ranked

1. **Minor — LISTEN-07 test depth:** Add a tied `publishedAt` endpoint fixture and assert `id ASC` ordering.
2. **Scope clarification — expired token edge:** State how an expired adult token is observed when an adult-only UI action exists; retain public listening through a 401. No current adult-only UI action exists to drive this edge.
3. **Browser repeatability:** T20 MCP observations are recorded in prose; play and seek failure paths have no automated frontend regression test. Their recorded fault injection and real-media retry satisfy this web acceptance review, but a future browser test would make the result repeatable.

**Overall:** PASS for the 21-criterion web scope. The backend, contract, and build gates pass; two targeted behavior mutants were killed. Native and rights-cleared content acceptance remain in their separate gates.
