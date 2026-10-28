# Pen FINAL redesign: listening and adult-access validation

## Delivered scope

The four redesigned screens are implemented in `apps/mobile`, preserving the existing typed REST boundary and one global playback owner:

- Responsive catalog and grouped real filters/search from increment one.
- Arched watercolor detail with real synopsis, duration, categories and secondary credits.
- Full player, accessible platform-specific seek, pause/resume, fifteen-second controls, explicit completion and replay.
- Minimal persistent dock after selection, without a second theme toggle, seek controls or redundant bottom navigation.
- Themed adult login with email/password validation, visibility control, errors and public browsing.
- Audio-position-driven cosmetic cover movement, pause/visibility suspension and reduced-motion static frame.

Use the Pen `FINAL` frames. The two local illustrations remain conceptual development assets; neither backend artwork nor publication rights were changed. All five API items, including the three fixtures, remain under existing server eligibility/order rules. No production deployment or database writes were performed.

## Environment and method

Verified in WSL Debian against Expo `http://localhost:8081/` and the real backend `http://localhost:3000/api/v1`, using system Chromium in headless mode. Main viewport sizes were 1440×1040 and 390×844; selected overflow/target checks also used 320, 768 and 1440 px widths.

The integrated Pen browser capture became stuck. An installed official `@playwright/mcp` 0.0.82 server (reported Playwright `1.64.0-alpha-1789764292000`) was therefore launched over stdio. A JSON-RPC client initialized the server and called its actual `browser_navigate`, `browser_snapshot`, `browser_resize`, `browser_run_code_unsafe`, `browser_take_screenshot`, console and request tools. Three completed review MCP sessions plus a final smoke session provide the evidence below. Early syntax/timer mistakes in the state-review harness were corrected and that session rerun; these were not application failures.

This resolves the earlier report's MCP-unavailable blocker for the web flows actually listed here. It is not a native acceptance or an independent user-design signoff.

## Functional results

### Core session — `mcp-session.jsonl`

- Initial catalog had no dock or allocated preview playback.
- Theme alternation and layout retained the same structure. Day/night screenshots captured for catalog, detail/player/login coverage supplemented by the edge session.
- Real grouped Emotion selection and Enter submission requested `emotion=calm&q=Piquenique`, showing one story. Opening its detail showed the actual source warning and synopsis.
- Real Piquenique media played; the range exposed duration `107.178604`, current position and value text. No timer simulation supplied the progress.
- Keyboard Home then ArrowRight sought to 5 seconds; the forward control moved to 20; backward returned to 5.
- Returning to the catalog preserved playing state and an advancing position. Pausing through the dock and reopening retained approximately 6.7 seconds.
- Keyboard End while playing reached `História concluída`, both `1:47` labels, the replay action and catalog return. Replay restarted near zero (observed 0.04 s in that run).
- Empty login submission announced both field validation messages. Night login heading was `rgb(255, 241, 212)`, replacing the unreadable legacy dark text.
- Core session console report contained **zero errors**.

### Edge session — `mcp-edge-session.jsonl`

- Wrapped the real `Audio` constructor with an observation-only Proxy before navigation. Piquenique playback, source replacement with Antônio during active playback, and media retry used **one** HTML audio instance. The inspected instance had one source and one active playing element; this was not a mock audio implementation.
- Cover transform changed during playback from approximately `1.00058` to `1.00274`. After pausing, both sampled transforms remained `1.00375`.
- Emulating reduced motion while audio continued produced two identical identity matrices. No chapter animation is claimed.
- A browser-local intercepted 401 tested login failure with dummy credentials, preserving the email field. No real account authentication was attempted.
- An intercepted aborted media request showed the audio alert and retry action. Removing interception and retrying recovered real playback on the same adapter.
- Mobile and desktop detail, player and login were captured in both themes. Mobile completion was captured in both themes.
- Login overflow checks at 320, 768 and 1440 px returned false.
- The two error console entries in this session correspond to the deliberately intercepted 401 and aborted media request. They must not be reported as unexpected production errors or as a zero-error negative-test session.

### State session — `mcp-state-session.jsonl`

- Real Moment and Character groups sent `timeOfDay=bedtime` and `classicCharacter=fox`. Resetting and an unmatched query produced the no-results state.
- Controlled empty API response without filters showed `Nosso livro está chegando`, distinct from search no-results.
- Controlled request abort showed `A conexão tirou uma pausa`. Delaying then restoring the real request exposed loading and recovered the actual catalog.
- At 320, 768 and 1440 px, the checked catalog had no horizontal page overflow and no visible button smaller than 44×44 px.
- With Antônio playing, browsing Piquenique and reopening the dock did not retarget playback; `Voltar à história` returned to Antônio's actual detail.
- After scrolling the adult form, the public-browse action's bottom was 767 px and the dock open-area top 780 px. The dock did not cover the tested action.
- The state session's one error log entry is the explicitly aborted catalog request, not an unexpected application exception.

## Evidence

Directory: `docs/validation/evidence/final-redesign/`.

- `mcp-session.jsonl`, `mcp-edge-session.jsonl`, `mcp-state-session.jsonl`: real MCP calls and results, including the exact test code.
- `catalog-{desktop,mobile}-{day,night}.png`
- `detail-{desktop,mobile}-{day,night}.png`
- `player-{desktop,mobile}-{day,night}.png`
- `login-{desktop,mobile}-{day,night}.png`
- `completed-mobile-{day,night}.png`
- `login-mobile-validation.png`, `audio-unavailable.png`, `catalog-no-results.png`
- Console and network text logs, snapshots and server-saved session files.

Captures were visually inspected for hierarchy, image loading and text contrast. Screens taller than the viewport intentionally scroll; screenshots are viewport captures, not proof that below-fold controls are missing.

## Final smoke

After the last copy/deprecation cleanup, a fourth actual MCP session reopened the real Piquenique detail, started media and paused through the full player. See `mcp-final-smoke.jsonl` and `final-console-errors.txt`: zero errors and zero warnings in that session. No intercepted responses were used in this smoke.

## Automated checks

- `pnpm --filter @story/mobile test:unit`: five passing isolated adapter tests (single allocation/source replacement, web completion/replay, seek/disposal, loading/error and native completion/replay with a double).
- `pnpm --filter @story/mobile typecheck`: passed.
- `pnpm --filter @story/mobile lint`: passed after adding the explicit Node URL import in the test harness.
- `pnpm --filter @story/mobile build:web`: passed after the final changes.
- `git diff --check`: passed.

No backend implementation changed, so backend test suites are not claimed as run for this UI revision.

## Still pending / limitations

- Real Android/iOS development-build validation, system font enlargement, screen readers, lock-screen/background audio, interruptions and permissions.
- Authenticated success against a real approved test account. Negative UI handling was tested with a controlled 401 only.
- Full accessibility audit, browser/platform matrix and persisted theme/system-theme behavior (theme selection currently remains in memory across navigation).
- Offscreen/background animation suspension is implemented but was not exhaustively sampled; verified motion checks cover active playback, pause and reduced motion.
- Approved artwork mapping, text/audio attribution and removal of development fixtures through the authorized editorial process.
- No authored narrative markers exist: current motion is a slow camera phase driven by the audio's elapsed time, not character animation or scene changes tied to story events.
- Final user review against the design remains necessary; this record is implementation verification, not a claim of independent approval.
