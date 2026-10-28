# Pen final redesign: catalog stage one

## Follow-up

Historical first-slice record. The implementation now includes the remaining screens and the web MCP blocker was resolved by invoking the installed official Playwright MCP server from WSL. See [the current listening/adult-access verification](pen-final-listening.md) for executed flows and remaining native/editorial limitations. The original observations and pending items below describe the first slice, not the latest delivery.

## Status and scope (first slice)

Implemented for review, not accepted as complete. The mandatory Playwright MCP verification from `AGENTS.md` is **pending** because that tool is unavailable in this agent session. The browser checks below used Pen's integrated browser/CDP, not Playwright MCP. Native verification is also pending.

This is the first implementation slice requested in the handoff: shared appearance tokens, Fredoka loading, reusable action/cover presentation and the responsive catalog. Detail, full player, login, app-level navigation and playback dock retain their existing implementations. Shared token changes affect their colors/fonts but do not constitute their redesign or acceptance. No backend, contract, authentication, publication or audio-adapter code was modified.

References: `um-conto-de-mae.pen`, frames with prefix `FINAL`, particularly mobile catalog `Ga1dj`, night `XOE2r`, desktop `IK1U3`, and the final component/motion board. These references supersede the previous Stitch catalog composition for this follow-up only; archived Stitch validation is not a validation of this revision.

## Implementation

- `apps/mobile/src/theme/AppearanceContext.tsx`: cream/sage and indigo/gold tokens, readable foregrounds, focus/lilac/error roles, Fredoka headings and Nunito Sans labels.
- `apps/mobile/src/App.tsx`: load Fredoka; preserve navigation and the authoritative existing playback hook.
- `apps/mobile/src/components/StoryControls.tsx`: reusable primary/soft/lilac action, selected/expanded/disabled semantics, minimum 44 px compact target and non-layout-shifting focus border.
- `apps/mobile/src/components/StoryCover.tsx`: image-based arched artwork, API artwork precedence, local concept fallback for the two named development stories, remote-image error fallback and retained generic art for other stories. Slow image scale only for active, visible covers; reduced motion, document visibility and app foreground handled. This is not chapter-synchronized motion.
- `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`: responsive two-region desktop at 1100 px+, single-column mobile/tablet, compact welcome, real search, grouped category controls, supporting-story rows, localized loading/error/empty/no-match states, adult entry and a single header theme toggle.
- All new visible copy lives in `apps/mobile/src/locales/pt-BR.ts`.
- The catalog still requests the first seven API results in backend order, retaining actual fixture records. No client-side removal, fabricated category assignment or publication update was performed.

## Local concept artwork

`apps/mobile/assets/story-art/picnic-concept.png` and `antonio-concept.png` are the generated watercolor concepts from the Pen design, not existing editorially approved cover records. They are bundled locally, matched to the development story titles, and never uploaded or assigned in the database. API `artworkUrl` takes precedence when present and loadable. Editorial and legal approval remains required before production use; matching should become an approved stable content mapping before publication.

## Checks executed

Commands run in WSL Debian with Node 24.20.0 and pnpm 10.34.5:

- `pnpm --filter @story/mobile typecheck` — passed.
- `pnpm --filter @story/mobile lint` — passed.
- `pnpm --filter @story/mobile build:web` — passed (`expo export`, 467 modules in the observed build).
- Prettier was run on modified source files.

No backend tests were claimed: backend code was not changed.

## Supplementary browser evidence (not Playwright MCP acceptance)

Environment: Expo web `http://localhost:8081/`, real backend `http://localhost:3000/api/v1`. Desktop 1440×1040, mobile 390×844. The old Metro process retained stale transformed files; only Expo was restarted with a cleared cache. A temporary 8082 preview could not reach the backend due to the existing origin policy, so it was stopped. Backend configuration was not changed.

Observed through the running app:

1. Day and night catalog rendered with Fredoka headings, Nunito Sans body/labels and both local concept images loaded. No horizontal page overflow at the measured desktop/mobile widths. Mobile header initially wrapped; its compact brand width was corrected and reinspected.
2. Grouped Emotion control opened, Calma selected with `aria-pressed=true`, sending `emotion=calm` to the real API. The response displayed two stories.
3. Search input was populated through a DOM input event and submitted by its visible button. `q=Piquenique` returned one story. Combining Calma retained the query and requested `emotion=calm&q=Piquenique`.
4. Opening Piquenique showed its real detail and synopsis. Returning to catalog preserved search/filter state. The old detail UI remains intentionally unchanged in this slice.
5. An unmatched real query `no-match-validation-123` displayed the no-results message.
6. Clear search/filters reset the input and filters.
7. Controlled browser-local fetch responses, explicitly supplementary: empty `items` without active filters showed the empty-library message; rejected story request showed the connection error/alert; 1600 ms delay showed loading; restoring real fetch recovered the actual catalog. These controls did not change the backend.
8. Measured visible buttons were at least 44×44 px. Programmatic focus plus a dispatched focus event exercised the border color change to `#634C71`; this is **not** a full keyboard-navigation test.
9. Runtime error/unhandled-rejection collectors installed during the isolated mobile flow remained empty. CDP test-expression mistakes are not application errors and were corrected. This collector is not a complete console/network audit.

## Required follow-up

- Run the actual Playwright MCP session with keyboard Enter submission, all three category groups, adult route, real playback continuity, route back behavior, loading/empty/failure cases, console and request checks, screenshots, enlarged text, tablet and narrow-screen coverage.
- Verify animated active artwork during playback, pause/visibility freezing and reduced motion in web and native. Static screenshots do not validate motion.
- Native-only audio, lock-screen, interruption and foreground/background acceptance remains separate.
- Redesign detail, player and login against FINAL references in subsequent reviewable slices.
- Simplify dock and navigation, remove preview-before-selection and duplicate theme entry points, and add the concluded state in the player slice; do not mistake their current legacy controls for the final composition.
- Review local artwork rights and replace fixtures through the authorized editorial workflow, not through UI changes.
- Obtain user review of the catalog before implementing the remaining screens.

Existing local infrastructure/deployment/README changes were preserved. No commit, deployment or database write was performed.
