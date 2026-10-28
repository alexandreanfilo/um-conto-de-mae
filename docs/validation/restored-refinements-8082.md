# Reapplied refinements — persistent 8082 preview

## Scope and recovery

Worktree: `/home/alexandreanfilo/um-conto-de-mae-ui-redesign-pendev`, branch `ui/redesign-pendev`. Recovery starts from `258e762` and preserves favicon checkpoint `5379949`. Successful source operations were recovered from the existing session; preserved Pen HTML/SVG exports supplied the vector assets. No unresolved successful edit remained. A source-hash manifest is stored with the evidence; the full session and private runtime configuration are not included.

Restored: day/night decorative sky; original-family/book SVG brand; colored icons with hover/press feedback; transparent normal input surfaces with focus/error feedback; cover hover; one viewport scroller with fixed header/dock; in-place listening with upward dock entrance; centered transport controls. `PlayerScreen.tsx` is retained but inactive in normal navigation.

Only 8082 was restarted. Main/8081 source and its process were not changed. The existing real API/media service on port 3000 was reused, without migrations, seed, publication, account or other backend mutations.

## Fresh Playwright MCP verification

Eight actual isolated MCP sessions ran against the restored application. Evidence is in `evidence/restored-refinements/`; each session has a JSONL tool transcript rather than only screenshot assertions.

- **`inline-desktop.jsonl`:** dock absent initially; listen stays on detail; cover/title bounds and reading offset are identical before/after. Intermediate translation/opacity samples prove the upward entrance. Scroll remains usable; keyboard and ±15-second seek work. Metadata on the current detail preserves offset. Switching Piquenique → Antônio → Moonlight Two reuses one real browser audio object and the mounted dock. The short real development fixture completes and replays from near zero. No full-player entry is present.
- **`motion.jsonl`:** day sky and night sky change across frames; colorful filter icons tilt/scale without heading reflow; featured/supporting covers animate. Reduced motion freezes sky/hover. Real emotion filtering and Piquenique search reach the backend with the expected query parameters. Normal inner search border/outline are zero and background is transparent. Exactly one visible vertical scroll owner spans the 1000-pixel viewport; header remains fixed, wheel-over-header moves the page, and Home returns to zero. Favicon remains HTTP 200 and decodes at 48×48.
- **`inline-edge.jsonl`:** reduced-motion entrance remains fully visible at translation zero in all 25 samples. A controlled 900 ms media delay reveals loading with disabled seek, then reaches real playback. A controlled media abort shows error/retry; removing interception and retrying resumes actual backend playback, without uncaught page exceptions.
- **`inline-touch.jsonl`:** actual touch actions exercise night mode, detail, in-place start, pause/resume continuity, catalog/login navigation and metadata return to story. Initial listen preserves mobile cover/title coordinates and reading offset. The dock stays fixed; navigation does not open the deferred large player.
- **`centered.jsonl`:** at widths 1440/768/390/320 the transport centers are exactly 720/384/195/160, with zero centering error. All dock buttons remain at least 44×44; no horizontal overflow occurs. Dock height is 113 wide and 161 narrow. The final login browse action ends at y=606, above dock top 683 at 390×844. Seek reaches 20 seconds; play/pause still works.
- **`forms.jsonl`:** local empty-submit validation, email/password editing, password reveal, focus clearance below the header, and home return pass on a mobile viewport. Synthetic input values are not submitted as real account credentials.
- **`touch-hover.jsonl`:** a touch context reports no fine pointer; forced hover leaves the cover transform unchanged.
- **`catalog-states.jsonl`:** a real no-match search displays the empty-result state, and clearing restores the catalog. Controlled 503 list and 404 detail responses show error/missing states; retry/back navigation recovers real catalog/detail responses. No uncaught page exceptions occur. The clear action was scoped because both the toolbar and empty state expose that action.

Normal-session console records show **zero errors and zero warnings**. Fault-injection records intentionally contain one `net::ERR_FAILED` for the aborted media request and two HTTP resource errors for the simulated 503/404. These expected failures are documented separately, not reported as clean-console sessions.

## Visual checklist

- [x] Day/night color and typography, small SVG brand, colorful icons and cover crops inspected in fresh screenshots.
- [x] No story/banner resize or scroll jump on initial listen; no full-screen blocking player transition.
- [x] Fixed header and dock, full-height scroller, reachable final content and centered controls verified at sampled widths.
- [x] Focus/error indicators remain visible; hover is disabled for touch/reduced motion.
- [x] Favicon, real search/filter behavior, audio continuity, seek, completion and retry remain functional.

Useful captures: `verified-desktop-day.png`, `verified-desktop-night.png`, `inline-player-desktop.png`, `inline-player-mobile-night.png`, `centered-dock-desktop.png`, `centered-dock-mobile.png` and `final-family-book-night.png`.

## Automated checks

The restored source passed mobile typecheck, lint and **17 unit tests**: five playback regressions, seven playback-action states, two vector-brand checks and three favicon checks. Web and Android JS/asset exports are also checked for this restoration; Android packaging is not a device run. `git diff --check` is checked before committing the recovered source and evidence.

## Remaining boundaries

Final visual review belongs to the user. Physical Android/iOS development-build behavior, software keyboard/safe areas, screen-reader/font enlargement, background audio, interruptions and device performance remain pending. Chromium touch emulation and Android export do not establish native acceptance. Successful real-account authentication and editorial/content-rights approval are not claimed. No remote push is performed; source is preserved in local commits and the persistent worktree.
