# Visual polish verification — redesign preview on 8082

> Historical checkpoint record. Current persistent-worktree restoration and fresh verification are documented in [restored-refinements-8082.md](restored-refinements-8082.md). Earlier temporary paths, test counts and preview status below describe that earlier checkpoint.


## Environment and isolation

- Branch: `ui/redesign-pendev`; baseline commit `258e762`.
- Worktree: `/tmp/um-conto-de-mae-ui-redesign-pendev`.
- App: `http://localhost:8082/`; actual API/media: `http://localhost:3000/api/v1`.
- Legacy worktree `/home/alexandreanfilo/um-conto-de-mae` and its port 8081 process were left intact. Only the 8082 Expo process was restarted to install/read the new SVG dependency and clear its stale module cache.
- Verification used the installed official `@playwright/mcp` stdio server through JSON-RPC, not a substitute assertion based on screenshots or direct Playwright scripts alone. The server reported Playwright `1.64.0-alpha-1789764292000`. A separate session enabled mobile/touch emulation.

## Changes delivered for review

1. A viewport-filling sky with softly animated day sun/clouds, night crescent/stars and colored atmospheric glow. The player uses a quieter sky. The web canvas caps device resolution and redraw frequency; the native counterpart uses lightweight SVG decoration.
2. A local, sharp SVG brand mark (mother, child, book, crescent and star) with a legible two-line wordmark. Generated in the Pen design, then exported as vector paths. The old logo files remain available but are not rendered by the new header.
3. Colored SVG icon medallions with measured hover tilt/scale/lift, discrete press compression, and preserved accessible labels, including player and dock controls. Filter buttons use a stacked icon/label layout.
4. Borderless normal field surfaces and transparent inner text inputs; focus and validation states remain visible. The password visibility action uses an icon and accessible label.
5. Fixed-frame cover hover motion (scale, slight tilt and translation) for featured stories, supporting cards and generic fallback artwork. Cover movement does not reflow the surrounding UI.

These are frontend-only changes. No story metadata, account, database, authentication contract or media ownership was changed. Background art and icons do not represent new product features.

## Actual MCP results

Evidence directory: `docs/validation/evidence/visual-polish/`.

### Main verification (`verified.jsonl`)

- Real catalog loaded. The header contained the new SVG and no raster Stitch logo. Desktop had 21 SVG elements including iconography.
- Day canvas pixel frames differed after 650 ms, confirming actual movement rather than a static screenshot. Night frames also differed.
- Hovering the Emotion button changed its icon transform from identity to approximately `matrix(1.08646, -0.172078, 0.172078, 1.08646, 0, 0)`. The adjacent heading's Y coordinate did not change.
- Featured and supporting illustration transforms changed from identity to approximately `matrix(1.03984, -0.0181505, 0.0181505, 1.03984, -0.0544515, -3.11952)` after hover.
- With reduced motion emulated, the night canvas frames stayed identical and a hovered cover stayed at the identity matrix.
- Search input computed border and outline were `0px`, with a transparent input background. The surrounding capsule retained its independent state styling.
- Real Enter submission and Calma selection requested `emotion=calm&q=Piquenique`; one actual result opened through detail into playback.
- Real audio played and paused. Keyboard Home/ArrowRight and the forward control reached 20 seconds, preserving the existing seek behavior. The play control rendered a real SVG, not a text glyph.
- Navigating back to the catalog retained the dock. Adult login remained reachable; its normal email border was transparent and its focused border was `rgb(234, 220, 244)` in night mode. Empty submission exposed both expected validation alerts.
- Catalog widths 320, 390, 768 and 1440 px had no horizontal page overflow and no measured visible button smaller than 44×44 px.
- `verified-console.txt`: zero errors and zero warnings. `verified-network.txt` records the actual requests.

### Touch emulation (`touch.jsonl`)

- Fine-pointer media query was false. Forcing hover over a cover left its transform at identity: no sticky mobile hover.
- Actual tap actions opened Emotion, selected Calma and navigated Piquenique through detail into real playback/pause.
- Player widths 320, 390 and 768 px had no horizontal overflow.
- `touch-console.txt`: zero errors and zero warnings.

### Final smoke (`final.jsonl`)

- Generic fallback artwork (Moonlight Two) also responded to hover after the common-layer refinement.
- The full-player play icon animated on hover.
- Reduced motion again produced identical canvas frames.
- `final-console.txt`: zero errors and zero warnings.

### Intermediate findings fixed

- The initial preview used a stale Metro transform; restarting only 8082 loaded the changes.
- An initial SVG accessibility prop leaked an unsupported boolean attribute to web; this was replaced with the appropriate hidden decoration attribute. A deprecated pointer-events prop was moved into style. Both issues are absent from verified/final console logs.
- One reference screenshot request initially targeted a path outside the MCP allowed root and was corrected. This was a test-harness path issue, not an application error.
- The public Airbnb capture shows a loading/skeleton page, not a verified reproduction of Airbnb motion. No proprietary reference asset is bundled in the app.

## Automated verification

Executed in the redesign worktree:

- `pnpm --filter @story/contracts build` — passed, preparing the worktree's generated contract declarations.
- `pnpm --filter @story/mobile test:unit` — seven tests passed (five existing audio-adapter checks plus two generated-vector parity/locality checks).
- `pnpm --filter @story/mobile typecheck` — passed.
- `pnpm --filter @story/mobile lint` — passed.
- `pnpm --filter @story/mobile build:web` — passed.
- `pnpm --filter @story/mobile exec expo export --platform android --output-dir /tmp/um-conto-polish-android` — passed as a JS/asset export only.
- `git diff --check` — passed for tracked source changes. Generated raw MCP console logs may preserve original console whitespace; they are evidence, not application source.

## Still pending

- User review of the new logo, intensity of the sky, icon sizes and hover taste.
- Real Android/iOS runtime checks, performance/battery measurements on lower-powered phones, reduced-motion settings and foreground/background behavior on devices. Android export and browser touch emulation do not establish these.
- Comprehensive screen-reader and system-font enlargement audit; the checks here cover named controls, measured targets, keyboard seek/focus and empty login validation.
- Story/cover editorial approval and any authorized fixture cleanup remain separate from this visual increment.
- No commit, push or deployment was performed for this refinement; changes remain on the redesign worktree for review.
