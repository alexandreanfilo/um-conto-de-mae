# Full-viewport scroll and original-family mark — 8082

> Historical checkpoint record. Current persistent-worktree restoration and fresh verification are documented in [restored-refinements-8082.md](restored-refinements-8082.md). Earlier temporary paths, test counts and preview status below describe that earlier checkpoint.


## Environment and isolation

- Redesign worktree: `/tmp/um-conto-de-mae-ui-redesign-pendev`, branch `ui/redesign-pendev`, baseline `258e762`.
- Expo web: `http://localhost:8082/`; real local API: `http://localhost:3000/api/v1`.
- Legacy main worktree/8081 was not edited or restarted. No backend writes, dependencies, audio architecture or deployment changes were introduced by this follow-up.
- Verification used the installed **Playwright MCP** server over JSON-RPC stdio, Chromium, isolated desktop and `--mobile` touch contexts. Tool transcripts are in `evidence/visual-polish/`.

## Actual browser results

- `scroll-family.jsonl`: exactly one visible vertical scroll owner, `app-scroll`, at y=0 with height 1000 in a 1440×1000 viewport. Catalog, detail, full player and login all navigate inside that owner. Header stays y=0, height 105; the active dock stays y=923, height 77 after scrolling to the bottom.
- Catalog position 50 is restored as 50 after detail → real Piquenique playback → catalog. Playback remains active in the dock until explicitly paused. The home mark resets the catalog to zero.
- Widths 320, 390, 768 and 1440 have no document horizontal overflow. Each root scroller spans its entire viewport height. The sampled Chromium uses overlay scrollbars (measured gutter zero); track styling/visibility is OS-dependent. Classic scrollbar-gutter handling is implemented but was not verified in a physical Windows browser.
- `scroll-final.jsonl`: wheel over the fixed header moves the page by 55; Home returns to zero and PageDown reaches 94. Wheel over the fixed dock moves the same page by 60. Fixed chrome therefore does not trap these scrolling interactions.
- `scroll-touch.jsonl`: actual MCP touch actions open Piquenique, play, return to catalog, pause, switch to night, open adult login and browse back. At 390×844, header is y=0/h=93; dock is y=767/h=77; scroller is y=0/h=844. The final browse action ends at y=690, safely above the dock. Returning home reports offset zero and no horizontal overflow.
- `scroll-brand-forms.jsonl`: empty login submission displays localized validation. Email/password fields accept synthetic, unsubmitted values; password reveal changes the actual input type to text. The focused field remains below the fixed header. Home returns to offset zero and the final family/book SVG renders in the night header.
- Console records `scroll-family-console.txt`, `scroll-final-console.txt`, `scroll-touch-console.txt` and `scroll-brand-forms-console.txt` each report **0 errors and 0 warnings**.

## Rendered review checklist

- [x] One viewport scroller; no competing middle-panel scrollbars.
- [x] Header and dock remain aligned and fixed while content passes beneath them.
- [x] Reserved top/bottom space makes the last catalog/login content reachable; no horizontal clipping at sampled widths.
- [x] Family/house/heart comes from the original 8081 artwork rather than the imagined mother silhouette. The reused book has a visible sage surface; vectors stay local.
- [x] Day/night text contrast, icon alignment and small-size header rendering inspected in screenshots.
- [x] Header/content/dock have logical focus order; keyboard focus treatment remains present.

Useful screenshots: `page-scroll-day-top.png`, `page-scroll-day-bottom.png`, `scroll-touch-night-bottom.png`, `scroll-touch-night-top.png`, and `final-family-book-night.png`. Earlier screenshots precede the final cream-to-sage book fill adjustment; the last image records the final active mark.

## Automated checks

All passed in the redesign worktree:

- `pnpm --filter @story/mobile typecheck`
- `pnpm --filter @story/mobile lint`
- `pnpm --filter @story/mobile test:unit` — seven tests, including active SVG/string parity and the five playback regressions.
- `pnpm --filter @story/mobile build:web`
- `pnpm --filter @story/mobile exec expo export --platform android --output-dir /tmp/um-conto-scroll-android`
- `git diff --check`

The first scroll assertion was corrected to respect the desktop page's 94-pixel maximum offset. The final form probe reads the input's DOM `type` property, since the default text type need not have a literal attribute. A navigation immediately after restarting Expo initially preceded readiness; the completed sessions above ran against the ready server. These were harness/readiness issues, not hidden application failures.

## Pending

Final user visual approval; real Windows classic-scrollbar confirmation; physical Android/iOS safe areas, software keyboard, background audio, interruptions and accessibility/font enlargement. Android export is JS/asset packaging, not a device test. Successful authentication with a real account was not exercised. Earlier catalog loading/empty/error and motion verification remains documented in `visual-polish-8082.md`; this increment does not re-approve content rights or production readiness. Changes remain uncommitted for review.
