# Stage 2.1 UI Follow-up Validation

## Validation: PASS

**Verdict:** PASS for the revised Expo web scope. T18 closes the two gaps in [the first FAIL](./validation-revision-initial.md): role-specific typography and the conditional approved-image renderer. Native development-build behavior remains pending in the separate native-listening work.

**Date:** 2026-10-01
**Spec:** `.specs/features/stage-2.1-ui-followup/spec.md`
**Diff:** `8d6720c^..b7f8acc`
**Verifier:** independent sub-agent; author ≠ verifier

## Task and gate results

T11–T18 are checked in `tasks.md` and represented by atomic commits. I reviewed the full diff and prior FAIL. Commands below use the cached pnpm executable; they are equivalent to the Build gate commands in `tasks.md`.

| Command | Result |
| --- | --- |
| `COREPACK_HOME=/tmp/story-corepack node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs lint` | PASS, 3/3 workspace tasks, Turbo cache hits |
| `COREPACK_HOME=/tmp/story-corepack node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs typecheck` | PASS, 3/3 workspace tasks, Turbo cache hits |
| `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/mobile build:web` | PASS, fresh Expo web export |
| `COREPACK_HOME=/tmp/story-corepack node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend test:unit` | PASS, 37 suites, 243 tests, 0 skipped |
| `COREPACK_HOME=/tmp/story-corepack node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend exec jest --config jest.integration.config.cjs --runInBand test/story-list.integration-spec.ts` | PASS, 28 tests, 0 skipped, with Docker access |

The integration suite first failed in the restricted sandbox because Testcontainers could not find a container runtime. Its unrestricted rerun passed. The first verifier found the changed search unit cases grew from 7 to 10 and integration cases from 10 to 14, with no removed, skipped, or weakened tests. I audited the recorded Playwright MCP sessions and assertion scripts in `docs/validation/stage-2.1-ui-followup.md`; I did not run a new MCP session. Those sessions used live Expo web at `localhost:8081`, API at `localhost:3000/api/v1`, and Chromium at 390×844 and 1280×800.

## Spec-anchored acceptance criteria

Paths named `t17-final-check.js`, `t17-approved-artwork-fixture.js`, and `t12-ambient-check.js` are under `docs/validation/stage-2.1-ui-followup-revision/` and contain Playwright MCP session assertions.

| Criterion | Specific outcome and `file:line` evidence | Result |
| --- | --- | --- |
| UI21-01 | `t17-final-check.js:71-79` requires one matching real catalog result; `:111-113` opens detail and returns. `apps/mobile/src/features/catalog/list/CatalogScreen.tsx:408-440` renders featured/supporting response items. | PASS |
| UI21-02 | `t17-final-check.js:40-54` rejects 390px overflow, dock overlap, and targets below 44px. Four day/night viewport and full-page pairs are linked in the MCP report. | PASS |
| UI21-03 | `t17-final-check.js:95-98` asserts selected night mode; `:123-129` checks persistence through player navigation. The MCP report records both theme variants on detail/player. | PASS |
| UI21-04 | The revised spec requires mobile Plus Jakarta headings/actions and Nunito body/search; desktop editorial heading/search uses Quicksand and body uses Lora. `t17-final-check.js:18-38` asserts all four mobile roles; `:138-156` asserts the three desktop roles. `CatalogScreen.tsx:57-58`, `:246-259`, `:283-300` selects these families. The T18 MCP rerun reports the measured computed font names. | PASS |
| UI21-05 | `t17-final-check.js:114-129` starts real media, seeks 15 seconds, enters the full player and returns. `apps/mobile/src/App.tsx:74-91` passes one playback object through the preview selection. | PASS |
| UI21-06 | `App.tsx:74`, `:91` owns one `usePlayback` instance and selects the real story. `t17-final-check.js:114-125` asserts HTTP 206 and dock progress at 0:15 before opening full player. | PASS |
| UI21-07 | `t17-final-check.js:48-58` rejects small controls and invisible nav focus; `:99-109` enters login, observes the expected real 401 and localized error, then returns. | PASS |
| UI21-08 | `t17-final-check.js:40-54`, `:135-164` assert no mobile overflow, a 672px desktop column, and three supporting cards. The MCP report compares four full-page captures with archived Stitch exports. Visual similarity is a reviewed judgment; geometry is executable. | PASS |
| UI21-09 | `t12-ambient-check.js:45-72`, `:95-137` checks pointer, hidden/reduced-motion stop, and touch fallback. `t17-final-check.js:60-69`, `:130-133` rejects art movement under reduced motion and active wave after pause. `apps/mobile/src/features/catalog/list/StoryArtwork.tsx:39-87` stops both animations when motion is disallowed. | PASS for web |
| UI21-10 | `t17-approved-artwork-fixture.js:5-14` overlays an inline local SVG URL onto a **real** HTTP 200 catalog item through controlled routing. `:19-60` requires featured and dock frames to load that exact URL, decode 120×80 pixels, use `cover`, and fill their frames. `:62-68` removes the route and requires original fallback frames with no image. `StoryArtwork.tsx:108-120` contains the conditional renderer. The fixture changes no persisted rights metadata. | PASS for conditional web behavior |
| UI21-11 | `apps/backend/src/catalog/stories/list/story-list-query.spec.ts:80-109` asserts normalization, blank query, 100-code-point boundary and invalid input. `apps/backend/test/story-list.integration-spec.ts:244-355` covers title/synopsis, filters/paging, published-only visibility, no match and 400. `t17-final-check.js:71-93` requires live Enter search and filter composition; the MCP report records button, paging and controlled failure/retry. | PASS |
| UI21-12 | `t17-final-check.js:39-44` rejects preview media and nav overlap; `:114-125` requires 206 playback and seek. `App.tsx:76-81` uses selected/featured real identity; `CatalogScreen.tsx:117-121` removes preview on empty/error. | PASS |
| UI21-13 | `App.tsx:62-81`, `:223-238` exposes supported catalog, player, theme and account actions. `t17-final-check.js:95-129` navigates account/detail/player/catalog while retaining query, theme and playback. | PASS |
| UI21-14 | `t17-final-check.js:40-69`, `:71-129`, `:135-167` checks target sizes, focus, reduced motion, real API/media, geometry and unexpected console errors. The MCP report records full-page captures at both sizes; backend unit and integration gates above pass. | PASS for web |

**Coverage:** 14/14 revised web criteria have outcome evidence; no remaining spec-precision gap was found. Native visual, background, lock-screen, permissions and interruption runtime remains unverified by this browser matrix and is outside this follow-up's web verdict.

## Discrimination sensor

I recorded real-tree porcelain before the sensor: `M .specs/features/stage-2.1-ui-followup/validation.md`, a pre-existing verifier report edit. All faults were injected in detached worktree `/tmp/stage21-reverify-scratch` with linked dependencies. The worktree was removed and real-tree porcelain matched the baseline afterward.

| Scratch mutation | Focused Jest outcome | Result |
| --- | --- | --- |
| `story-list-query.ts:80`: change `> 100` to `> 101` | `story-list-query.spec.ts:98` failed because 101 code points no longer threw. | KILLED |
| `story-list-query.ts:79`: remove internal whitespace collapse | `story-list-query.spec.ts:81-86` failed with `Quiet   cloud` versus `Quiet cloud`. | KILLED |

**Sensor:** 2 injected, 2 killed, 0 survived. No implementation or test file in the real tree was modified.

## Quality, edge cases, and remaining work

Search stays in Catalog ownership and the typed REST boundary, with published/ready-track eligibility before pagination. The frontend retains one app-level playback hook. The changed search tests assert returned values and errors. Recorded web checks include empty/unmatched results, filter clearing, controlled failure/retry, preview without media, reduced motion, touch/pointer treatment, focus, control size, and dock clearance. The fixture supplements the real catalog flow and grants no artwork rights. No unrelated feature or test weakening was found in the reviewed diff. `AGENTS.md` and `.codex/skills/tlc-spec-driven/references/coding-principles.md` govern the quality review.

Complete native development-build verification in the separate native-listening feature. Product/editorial approval is required before assigning story-specific images to persisted catalog records; this conditional renderer test is not that approval.
