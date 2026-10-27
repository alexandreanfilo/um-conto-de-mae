# Picture-book catalog increment: implementation and verification

## Verdict

Implementation is available for review at `http://localhost:8081/`, but acceptance is **pending**. The mandatory Playwright MCP connector is not available in this session. Integrated-browser CDP checks below supplement verification; they do not satisfy that repository requirement. Android/iOS device validation was not performed.

## Delivered scope

- Semantic day/night tokens and Fredoka Medium headings with Nunito Sans body/action labels.
- Shared `ActionButton` with 44 px compact targets, selected/expanded state and visible focus styling.
- Shared `StoryCover` with local concept art, remote-image precedence, fallback handling and motion limited to active/visible non-thumbnail images. Reduced motion and background visibility suspend the camera; pause freezes it.
- Responsive catalog: discovery/supporting stories on the left and feature on the right at >=1100 px, a stacked layout below that, maximum shell width 1240 px.
- Search without a decorative microphone, grouped dimension filters, clear action and real API integration.
- Distinct loading, request error, unfiltered empty catalog and no-match states. Seven-result API ordering and development fixture visibility are preserved.
- Local concept art for the existing `Piquenique` and `Antônio` titles. No backend images, story metadata, publication state or media data were changed.

The detail, full player, login, playback dock and mobile navigation have NOT received the final structural redesign in this increment. Their existing shared-token consumers inherit palette/heading changes. The legacy preview dock/navigation remain visible, including duplicate theme actions; the legacy dock/detail/player still use their old fallback artwork. These known differences must not be presented as a completed final redesign.

## Environment

- Repository: `/home/alexandreanfilo/um-conto-de-mae`, Debian WSL.
- Node 24.20.0; pnpm 10.34.5; existing Expo 57 application and backend.
- Source working tree initially had unrelated deployment/README/gitignore changes. Those were preserved.
- Existing Expo process was restarted with a clean cache on port 8081 after its cached module graph continued serving the old catalog. A temporary 8082 preview was stopped: the backend did not accept that origin. Backend CORS/configuration and processes were not modified.
- `@expo-google-fonts/fredoka` is pinned to 0.4.1 in the application dependency manifest/lockfile.

## Commands executed successfully

From the repository root with the WSL Node/pnpm bin directories on PATH:

```sh
pnpm --filter @story/mobile typecheck
pnpm --filter @story/mobile lint
pnpm --filter @story/mobile build
pnpm --filter @story/mobile build:web
git diff --check
```

Prettier was run on changed application code and the design decision. Web static export succeeded with the new fonts and local image assets. No backend code changed; backend unit suites were not run.

## Supplemental integrated-browser checks

### Actual backend integration

- Catalog loaded against the real categories/stories API with five eligible records. Both concept images loaded successfully.
- Theme toggled between day and night with the same layout. Computed heading family was `Fredoka_500Medium`.
- Opened the Emotion group, selected Calma, and observed `GET /stories?page=1&pageSize=7&emotion=calm`; the button exposed `aria-pressed=true` and the UI reported two matches.
- Entered Piquenique and submitted search, retaining Calma. Observed `emotion=calm&q=Piquenique` and one matching result. Input and Enter were exercised with DOM input/keyboard events through CDP; this is not a full physical-keyboard or screen-reader test.
- Searched `zzzz-sem-historia` against the real API. Observed the localized no-match state and clear action. Clearing restored the unfiltered query.
- Opened the real Piquenique detail, activated its existing listening action and observed playback advance from 0:03 to 0:04 with duration 1:47.
- Returned using the existing Histories navigation. Playback advanced to 0:10, and the catalog retained the Piquenique search and selected Calma filter. Paused through the existing dock after verification.
- Entered the existing adult login from the new catalog header and returned to the catalog. No authentication attempt or form submission was performed.

### Controlled UI states (not backend failures)

For these checks only, `window.fetch` in the current browser page was temporarily replaced and restored afterward. No repository API mock, server configuration or backend record was changed.

- Rejected only story-list requests: the connection-failure panel and alert were visible.
- Restored real fetch and activated Retry: real Piquenique results recovered.
- Returned an empty successful story-list response with no filters: the unfiltered `Nosso livro está chegando` state appeared, rather than the no-match message.
- Deferred the story response: `Carregando catálogo…` appeared in a polite live region. Resolved the request through the real fetch afterward.

### Layout, motion and focus

- Reviewed day/night mobile and desktop screenshots in the integrated browser against the final design direction. The actual newest story is Antônio; it remains the feature instead of reordering data to match the Piquenique mockup.
- Checked layouts at 1440x1040, 390x844, 768x1024 and 320x800. Observed no horizontal document overflow. At the checked 390/768/320 layouts, no visible button measured less than 44 px in either dimension.
- Corrected an initial 390 px header wrap by reducing the mobile brand width. The final mobile header fits on one row at 390 px; smaller screens may wrap intentionally.
- With actual playback active in the catalog, emulated `prefers-reduced-motion: reduce`. The concept image camera resolved to no transform. Restored the media preference after the test.
- A synthetic focus event on the search button exposed the 2 px lilac focus border (#634C71). Full Tab traversal remains pending Playwright MCP/manual keyboard verification.
- A page-level `error`/`unhandledrejection` collector reported no application errors during the subsequent real filter/search/playback/navigation checks. This collector was attached after page load and is not a complete initial-console or network audit.

## Remaining acceptance work

1. Run the required Playwright MCP session, including physical keyboard navigation, input submission, focus, console/failed-request inspection and saved screenshots at both appearances and viewport sizes.
2. Add native development-build verification where platform-specific behavior is involved. No lock-screen/background-audio claim follows from web checks.
3. Implement/review the other final screens and replace the legacy dock/navigation. Preserve one playback owner throughout.
4. Verify image failure, offscreen motion, source changes, amplified text, and screen-reader announcements comprehensively.
5. Confirm the editorial use of concept art and replace development fixtures through an authorized workflow. This increment deliberately does not alter catalog eligibility or hide fixtures by name.
6. Implement narrative scene markers only when approved audio markers exist; the present camera is not a separate narration clock.

See `docs/decisions/0003-picture-book-catalog.md` for design sources and the staged implementation decision.
