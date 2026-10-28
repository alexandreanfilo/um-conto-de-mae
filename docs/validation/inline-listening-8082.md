# Inline listening — 8082 verification

> Historical checkpoint record. Current persistent-worktree restoration and fresh verification are documented in [restored-refinements-8082.md](restored-refinements-8082.md). Earlier temporary paths, test counts and preview status below describe that earlier checkpoint.


## Environment and scope

Redesign worktree `/tmp/um-conto-de-mae-ui-redesign-pendev`, branch `ui/redesign-pendev`; Expo web on 8082 and real local API/media on `http://localhost:3000/api/v1`. Legacy 8081 was not edited or restarted. No backend writes or dependency/audio-adapter changes were made. `PlayerScreen.tsx` and the Pen full-player designs remain available for future use, but active navigation no longer opens them.

Verification used the installed **Playwright MCP** server over JSON-RPC stdio with isolated Chromium desktop and mobile/touch contexts. JSONL transcripts and screenshots are under `evidence/visual-polish/`.

## Live interaction results

### In-place start and animation — `inline-player.jsonl`

- Dock is absent initially. Opening Piquenique and pressing listen keeps the detail mounted rather than entering a large-player screen.
- At 1440×1000, the cover is exactly x=100/y=201/w=595.1875/h=560 before and after start. The title is exactly x=759.1875/y=356/w=580.8125/h=54 before and after. Scroll offset stays zero.
- Frame samples observe intermediate opacity/translation and final opacity=1/translation=0. The configured entrance is a 360 ms cubic upward fade; mounting/first-paint overhead is also visible in the recorded samples.
- Real media plays in the dock. Wheel scrolling still moves the page. Pausing and keyboard/±15-second seek work: Home + ArrowRight + forward reaches 20 seconds; backward reaches 5. The slider's Home key does not scroll the page (offset remains 18).
- Activating the playing-story metadata while already on that detail also preserves offset 18.
- Instrumentation subclasses the real browser `Audio` constructor without replacing playback. Piquenique → Antônio → the one-second Moonlight Two development fixture uses **one audio instance** and the same mounted dock. Completion exposes replay; replay restarts near zero (sample 0.029 seconds).
- No full-player entry is present in the tested navigation. Normal-session console: **0 errors, 0 warnings**.

### Reduced motion, loading and failure — `inline-player-edge.jsonl`

- With `prefers-reduced-motion: reduce`, all 29 sampled entrance frames are fully visible at translation zero. There is no slide/fade.
- A controlled 900 ms delay holds actual media requests, then continues them to the real backend. The dock displays loading, disables seek until metadata, and recovers to playback.
- A separate controlled abort of Antônio's media request produces the dock's error alert/retry and disabled seek. Removing the interception and activating retry resumes real-backend playback.
- Baseline edge console: **0 errors, 0 warnings**. The injected-failure console contains exactly the expected `net::ERR_FAILED` for the intentionally aborted media URL, with **0 warnings and no uncaught page errors**. This expected network error is not reported as a clean-console run.
- The first delay probe was adjusted to use `page.waitForTimeout` because the MCP sandbox does not expose a bare Node timer; the completed transcript records the passing probe.

### Touch, themes and responsive layout — `inline-player-touch.jsonl`

- Actual MCP touch actions switch to night, open Piquenique and listen in place at 390×844.
- Cover remains x=24/y=162/w=342/h=300; title remains x=24/y=528/w=342/h=42; scroll remains 27 before/after start.
- Detail pause/resume updates the same dock and continues progress (sample 0.437 → 0.937 seconds), rather than restarting or navigating.
- Dock is fixed at y=731/h=113. At widths 320, 390, 768 and 1440, there is no horizontal document overflow; all dock buttons measure at least 44×44 and the slider is 44 pixels high. The single viewport scroller remains full height.
- Adult-login navigation preserves the dock. Its final browse action ends at y=654, above dock top 731. Browse returns to catalog; dock metadata opens the playing story detail, not the large player.
- Touch-session console: **0 errors, 0 warnings**.

## Visual review checklist

- [x] Story artwork/title geometry and reading offset stay stable when listening starts.
- [x] Dock enters from below without a full-screen overlay or blocked page scrolling.
- [x] Day/night composition, contrast, control spacing and small-screen truncation inspected.
- [x] Pause, seek, skip, replay and retry remain available without opening another player.
- [x] Bottom content is reachable above the measured dock; target sizes remain accessible.
- [x] Reduced motion skips the entrance; focus is not automatically transferred.

Screenshots: `inline-player-desktop.png` and `inline-player-mobile-night.png`. The mobile screenshot follows pause/resume and the browser's ordinary scroll-to-control behavior; the separate before/after measurements above establish that the initial listen action itself does not move the page.

## Automated verification

All passed:

- `pnpm --filter @story/mobile typecheck`
- `pnpm --filter @story/mobile lint`
- `pnpm --filter @story/mobile test:unit` — **14 tests**, including seven new action-state cases, five existing playback regressions and two vector-asset checks.
- `pnpm --filter @story/mobile build:web`
- `pnpm --filter @story/mobile exec expo export --platform android --output-dir /tmp/um-conto-inline-android`
- `git diff --check`

## Centered-controls follow-up

The subsequent alignment refinement centers the transport group in the viewport. Desktop uses equal flexible side regions with metadata on the left; below 768 pixels metadata sits above the centered controls to avoid overlap. Actual MCP transcript `centered-dock.jsonl` measures exact control centers 720/384/195/160 at widths 1440/768/390/320, with zero alignment error, no horizontal overflow and all buttons at least 44×44. Dock height is 113 on desktop and 161 on narrow screens; measured bottom reservation still keeps the final login action clear (bottom 606, dock top 683 at 390×844). Play/pause and keyboard/forward seek to 20 seconds passed against real media. Console: 0 errors, 0 warnings. Reviewed `centered-dock-desktop.png` and `centered-dock-mobile.png`. Native-device verification remains pending.

## Pending and boundaries

User visual approval and real Android/iOS development-build verification remain pending. Touch emulation and Android JS/asset export do not validate physical-device animation, software keyboards, safe areas, background audio, lock-screen controls, interruptions or performance. No new authenticated-account or editorial/content-rights acceptance is claimed. This is an uncommitted 8082 preview; 8081 and its existing unrelated deployment work remain untouched.
