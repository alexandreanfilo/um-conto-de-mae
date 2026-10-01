# Stage 2.1 UI Follow-up Validation

## T4: Responsive themed catalog

**Environment**: Expo web at `http://localhost:8081`, backend API at `http://localhost:3000/api/v1`, Chromium through the Playwright MCP server in the official Playwright container. Viewports: 390×844 and 1280×800 CSS pixels.

| Flow                                                     | Outcome                                                                                                                                                                                                                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Load the catalog and categories from the running backend | Passed. `GET /categories` and `GET /stories?page=1` returned HTTP 200; real catalog items rendered.                                                                                                                                                                             |
| Day/night controls and accessibility state               | Passed. Playwright located `Modo diurno` and `Modo noturno` radio controls in the `Aparência` group. Selecting each control changed the rendered palette and welcome copy; the selected radio reports `aria-checked="true"`, and its peer reports `false`.                      |
| Responsive layout                                        | Passed. Reviewed screenshots at both viewports in day and night modes. `document.documentElement.clientWidth`, `scrollWidth`, and `document.body.scrollWidth` were all 390 at the mobile viewport.                                                                              |
| Category filtering                                       | Passed. Selecting `Brincalhona` requested `emotion=playful`; selecting `Calma` then `Noite` requested `emotion=calm&timeOfDay=night`. The backend returned the empty state for that combination. Clearing filters restored the catalog.                                         |
| Failed request and retry                                 | Passed with a controlled browser route that aborted the first stories request and let the retry reach the real backend. The error alert and retry control appeared; retry rendered the real featured story. The intentionally aborted request logged one browser network error. |
| Story navigation entry                                   | Passed. `Ver detalhes` opened the existing real story detail screen for Antônio.                                                                                                                                                                                                |
| Browser console                                          | No application console errors during normal catalog, filter, theme, and story navigation flows. The controlled request failure above generated its expected network error.                                                                                                      |

### Screenshots

- `validation/stage-2.1-ui-followup/catalog-day-desktop.png`
- `validation/stage-2.1-ui-followup/catalog-night-desktop.png`
- `validation/stage-2.1-ui-followup/catalog-day-mobile.png`
- `validation/stage-2.1-ui-followup/catalog-night-mobile-viewport.png`
- `validation/stage-2.1-ui-followup/catalog-night-mobile.png` (full-page capture)

These screenshots are compared visually with the four supplied local Stitch exports under `.specs/features/stage-2.1-ui-followup/references/`.

## T5: Story detail

**Environment**: Same running Expo web app, backend API, containerized Playwright MCP, and 390×844 / 1280×800 CSS-pixel viewports as T4.

| Flow                                          | Outcome                                                                                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open the featured story from the live catalog | Passed. The detail screen rendered the backend title, synopsis, 11-minute duration, author, source credit, and category.                                               |
| Day and night responsive presentation         | Passed. Reviewed screenshots at both viewports and both appearances. Both themes use the selected appearance tokens and shared story artwork.                          |
| Return to catalog                             | Passed. The `playful` filter remained selected after opening and returning from the story detail.                                                                      |
| Detail failure states                         | Passed. A controlled abort exposed the themed error and retry; retry succeeded against the real detail API. A controlled HTTP 404 exposed the localized missing state. |
| Listen action                                 | Passed. `Ouvir esta história` was activated for the same selected story and entered the app's full player screen.                                                      |
| Browser console                               | No application errors in the successful detail flow. Controlled abort checks generated expected network errors.                                                        |

Screenshots:

- `validation/stage-2.1-ui-followup/detail-day-desktop.png`
- `validation/stage-2.1-ui-followup/detail-night-desktop.png`
- `validation/stage-2.1-ui-followup/detail-day-mobile.png`
- `validation/stage-2.1-ui-followup/detail-night-mobile.png`

## T6: Full player

**Environment**: Same running Expo web app and backend, Chromium through Playwright MCP, with 390×844 and 1280×800 CSS-pixel viewports.

| Flow                            | Outcome                                                                                                                                                                                                               |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Play selected story from detail | Passed. The player showed the selected Antônio story and reported `Reproduzindo`.                                                                                                                                     |
| Real audio delivery             | Passed. Backend media returned HTTP 206 with `Content-Type: audio/mp4` for byte ranges `0-` and `16351232-`; the latter followed a seek.                                                                              |
| Player controls                 | Passed. Play/pause changed the announced playback state, the 15-second skip moved the displayed time from `0:01` to `0:16`, and clicking the timeline moved playback to `6:34`.                                       |
| Loading, error, and retry       | Passed. Live audio surfaced loading before playback. A controlled first request abort exposed the error and retry controls; retry then played the real backend audio.                                                 |
| Day/night at mobile and desktop | Passed. Reviewed screenshots for both appearances at 390×844 and 1280×800. Mobile document and body widths matched the 390px viewport.                                                                                |
| Browser console                 | No errors in the real playback/control flow. The controlled abort produced its expected network error; one React Native Web `pointerEvents` deprecation warning was observed from the current player dependency path. |

Screenshots:

- `validation/stage-2.1-ui-followup/player-day-desktop.png`
- `validation/stage-2.1-ui-followup/player-night-desktop.png`
- `validation/stage-2.1-ui-followup/player-day-mobile.png`
- `validation/stage-2.1-ui-followup/player-night-mobile.png`

## T7: Persistent playback dock

**Environment**: Expo web with the real backend and audio storage, Chromium through the Playwright MCP server, and 390×844 / 1280×800 CSS-pixel viewports.

| Flow                             | Outcome                                                                                                                                                                                                                    |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before and after story selection | Passed. The dock is absent on first catalog entry. Starting a story adds it to the detail and catalog routes.                                                                                                              |
| Shared playback state            | Passed. After returning from the player, the dock announced `0:04 de 10:54`; opening the full player showed `0:04`. The number of audio responses remained 2 across dock-to-player navigation, so playback did not reload. |
| Dock controls and status         | Passed. 48px play/pause and full-player controls worked. The accessible progressbar reports elapsed/duration. A controlled audio failure displayed `Áudio indisponível`; dock retry recovered using the real backend.      |
| Route layout                     | Passed. At 390×844 the detail listen button ends at y=735px and the dock begins below it; no page or document horizontal overflow. The desktop dock uses normal layout space below the active screen.                      |
| Day/night and viewports          | Passed. Reviewed catalog and detail dock captures in day and night modes on mobile and desktop.                                                                                                                            |
| Browser console                  | No errors in the real integrated playback flow. A controlled media abort logged its expected request error; one pre-existing React Native Web `pointerEvents` deprecation warning remains in the slider dependency path.   |

Screenshots:

- `validation/stage-2.1-ui-followup/dock-day-desktop.png`
- `validation/stage-2.1-ui-followup/dock-night-desktop.png`
- `validation/stage-2.1-ui-followup/dock-day-mobile.png`
- `validation/stage-2.1-ui-followup/dock-night-mobile.png`
- `validation/stage-2.1-ui-followup/dock-day-detail-desktop.png`
- `validation/stage-2.1-ui-followup/dock-day-detail-mobile.png`
- `validation/stage-2.1-ui-followup/dock-night-detail-desktop.png`
- `validation/stage-2.1-ui-followup/dock-night-mobile-catalog.png`

## P2: Adult login and keyboard access

Playwright opened the adult account screen by its accessible name. The email and password fields expose their localized labels; Tab moved focus from email to password, and Enter submitted the form. The real API returned HTTP 401 for the invalid test account and the existing localized invalid-credentials message appeared. Returning to the catalog retained the night appearance. The 401 produced one expected browser console error entry; no credentials or account state were changed.

The day/night radio controls also received keyboard focus in order and exposed the browser's visible 1px focus outline.

## T8: Theme propagation verification clarification

The only appearance selector is in the catalog, matching the supplied Stitch header. Playwright toggled each radio and read `aria-checked="true"`; the catalog title computed to `PlusJakartaSans_700Bold`. After opening detail and player, the night artwork computed to `rgb(16, 27, 52)` and the day artwork to `rgb(221, 234, 240)`. Navigation back to the catalog retained the selected appearance. The test verifies propagation from the supplied catalog selector instead of expecting duplicate controls on detail/player screens. The flow logged no browser errors.

## T9: Story card focus and action targets

**Environment**: The freshly exported Expo web app was served from `apps/mobile/dist-web` at localhost:8081, with the live backend at localhost:3000. Chromium interacted through Playwright MCP at 390×844 and 1280×800.

At 390×844, Playwright focused the Piquenique story card. Its computed border changed from a neutral 1px border to a 3px accent border (`rgb(232, 141, 103)`), and its measured target remained 358×266px. Enter opened that story's detail view. Both bundled fonts loaded; a normal catalog visit produced no console errors.

The mobile detail actions measured 185×44px for Back and 324×52px for Listen. The player actions measured 165×44px for Back, 76×48px for each skip, and 72×72px for play/pause. After returning to detail, the dock's play/pause and full-player actions each measured 48×48px. At 1280×800, all 23 catalog buttons and appearance radios measured at least 44px on each axis; the smallest height was 44px. The theme and filter controls were also keyboard-activated in the independent replay, with a visible browser focus outline.

## T10: Playback dock focus

Playwright MCP focused both dock actions after selecting a real story and returning from the full player. In day mode, the play/pause control gained a 3px `rgb(36, 62, 99)` border and the open-player control gained a 3px `rgb(232, 141, 103)` border. In night mode, those borders were 3px `rgb(226, 232, 240)` and 3px `rgb(243, 201, 105)`. Every measured dock button stayed 48×48px. Enter on play/pause changed its accessible action to `Reproduzir história`; Enter on the open-player control returned to the full player.

The standalone static export requests `/favicon.ico`, which is absent from the export and yields a 404 console entry. The server log identified this exact URL. A media range request may also be canceled during route navigation; live playback and the player action remained functional.

## T11: Responsive Stitch composition

**Environment:** Fresh Expo web export at `http://localhost:8081`, live Catalog API at `http://localhost:3000/api/v1`, Chromium through the existing containerized Playwright MCP server. Tested at 1280×800 and 390×844 CSS pixels. The app uses an internal scroll view, so full-content captures temporarily expanded the viewport height to 2200px on desktop and 3100px on mobile; the companion viewport captures show the actual target heights.

| Spec outcome                                                     | Playwright MCP observation                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI21-08: centered 672px desktop editorial column                 | At 1280px, the heading's editorial parent measured `x=304, width=672`. `document.documentElement.scrollWidth === innerWidth === 1280`.                                                                                                                                                                                                                              |
| UI21-02/UI21-08: compact mobile order and no horizontal overflow | At 390px, the header measured 64px high; hero, prompt, one scrollable chip row, then featured art appeared in that order. Featured art began at y=386 in day and y=418 in night. `document.documentElement.scrollWidth === innerWidth === 390`.                                                                                                                     |
| UI21-14: reachable controls                                      | Visible catalog action buttons measured 44px or 48px high. The theme radios retained accessible names and `aria-checked`; the night radio returned `true` after selection.                                                                                                                                                                                          |
| UI21-01: live catalog/filter navigation                          | Categories and unfiltered stories returned HTTP 200. Selecting `Emoção: Brincalhona` sent `GET /api/v1/stories?page=1&emotion=playful` and returned HTTP 200. The filtered story opened its real detail response (HTTP 200). Back navigation retained `aria-pressed="true"` on the filter and `aria-checked="true"` on night. Toggling the chip cleared the filter. |
| UI21-14: browser health                                          | The final export reported zero browser console errors or warnings during normal app interaction.                                                                                                                                                                                                                                                                    |

The eight [T11 captures](stage-2.1-ui-followup-revision/) cover day and night at both widths, as full content and target viewport images. Against the four archived Stitch exports, the centered editorial width, compact header, hero, prompt, chips, and featured card order are aligned. Ambient stars and glows, functional search, illustrated story art, the floating dock, and mobile navigation remain assigned to T12–T17; these captures document the T11 baseline rather than claiming final visual fidelity.

**Gate:** `pnpm --filter @story/mobile typecheck`, `pnpm --filter @story/mobile lint`, and `EXPO_NO_TELEMETRY=1 pnpm --filter @story/mobile build:web` passed on the final T11 code.

## T12: Ambient scene and accessible motion

**Environment:** Fresh Expo web export and live backend at the T11 URLs. The [Playwright MCP check](stage-2.1-ui-followup-revision/t12-ambient-check.js) ran inside Chromium against the served app; a separate touch context used `hasTouch: true` and `isMobile: true`. Four [viewport captures](stage-2.1-ui-followup-revision/) show the day/night background at 1280×800 and 390×844.

| UI21-09/UI21-14 outcome            | Spec-derived assertion and result                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Visible, bounded desktop animation | `t12-ambient-check.js:21` requires different star image and glow transforms across 500ms; both changed. Line 24 requires canvas width and document width of 1280; both were 1280. The web adapter caps stars at 95 night and 65 day, with one scheduled animation frame.                                                                                                       |
| Fine-pointer trail                 | `t12-ambient-check.js:47` requires a local alpha increase and later fade. The final run measured `0 → 310 → 16` near the pointer; a previous run returned to 0 after the underlying stars moved.                                                                                                                                                                               |
| Reduced motion                     | `t12-ambient-check.js:56` requires identical star image and glow transform across 300ms after emulating reduced motion; both stayed stable.                                                                                                                                                                                                                                    |
| Hidden page and route              | `t12-ambient-check.js:71` requires stable image/glow after a controlled `visibilitychange`; line 87 requires a stable image after hiding the catalog surface. Both passed. The visibility override is a controlled fixture, not an actual tab switch.                                                                                                                          |
| Touch fallback                     | `t12-ambient-check.js:128` requires a coarse pointer, 390px page width, no overflow, and no cursor alpha after pointer movement. The touch context returned `fine=false`, `coarse=true`, `width=390`, `overflow=390`, `cursorAlphaBefore=0`, `cursorAlphaAfter=0`. Native renders a static `View` fallback, but no native development build was run for this visual treatment. |
| Existing catalog behavior          | Selecting the real `playful` category after ambient mounting returned HTTP 200 from `GET /api/v1/stories?page=1&emotion=playful`. The normal session reported zero browser console errors. Canvas readback during the test caused one Chromium performance warning; the app itself does not read canvas pixels.                                                                |

The assertion blocks above map only to UI21-09 and UI21-14. None tests unrelated browser or library behavior. The Playwright MCP session also inspected the rendered captures and verified that the ambient layer stays behind named controls and the existing story card.

**Gate:** `pnpm --filter @story/mobile typecheck`, `pnpm --filter @story/mobile lint`, and `EXPO_NO_TELEMETRY=1 pnpm --filter @story/mobile build:web` passed on the final T12 code.

## T13: Published catalog text search

The public `GET /api/v1/stories` endpoint now accepts `q` for case-insensitive title and synopsis search. The server trims and collapses whitespace, accepts at most 100 Unicode code points, treats blank input as an unfiltered list, and returns the existing `400 VALIDATION_ERROR` shape for repeated, control-character, or oversized input. Search stays inside Catalog's published-story query and composes with category filters; the existing audio-readiness and development-fixture restrictions remain in force before the list is paginated. The response contract is unchanged, and the new parameter appears in the typed transport contract and OpenAPI.

| Check                                                                                                                                                                                                        | Outcome                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend exec jest --config jest.unit.config.cjs --runInBand src/catalog/stories/list/story-list-query.spec.ts` | Passed: 22 tests. Parser normalization, bounds, malformed input, and forwarding the normalized query to the Catalog repository were exercised.                                                                                                                                                                                                                 |
| `node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend exec jest --config jest.integration.config.cjs --runInBand test/story-list.integration-spec.ts`        | Passed outside the sandbox with Docker access: 28 tests against real PostgreSQL, Prisma migrations, Nest HTTP, and OpenAPI. Tests assert title/synopsis matches and no matches, filters, pagination, excluded stories, invalid input, and normal list shape. The initial sandbox run could not access the Testcontainers runtime; the authorized rerun passed. |
| `node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend test:unit`                                                                                             | Passed: 37 suites, 243 tests.                                                                                                                                                                                                                                                                                                                                  |
| `node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend typecheck` and `--filter @story/contracts typecheck`                                                   | Passed.                                                                                                                                                                                                                                                                                                                                                        |
| `node /home/alexandreanfilo/.cache/node/corepack/v1/pnpm/10.34.5/bin/pnpm.cjs --filter @story/backend lint` and `--filter @story/contracts lint`                                                             | Passed after correcting a control-character regex lint issue.                                                                                                                                                                                                                                                                                                  |

The real HTTP integration test is the API evidence for T13. The live Expo web search capsule is covered separately in T14.

## T14: Live search capsule

**Environment:** Fresh Expo web export at `http://localhost:8081`, rebuilt backend at `http://localhost:3000/api/v1`, and Chromium through the containerized Playwright MCP. The backend used its existing persistent PostgreSQL catalog and development preview fixtures. The [mobile](stage-2.1-ui-followup-revision/t14-search-mobile-final.png) and [desktop](stage-2.1-ui-followup-revision/t14-search-desktop-final.png) captures show the rendered capsule at 390×844 and 1280×800.

| Flow                                 | Playwright MCP result                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Enter and real match                 | Typing `  piquenique  ` and pressing Enter sent `GET /api/v1/stories?page=1&q=piquenique`; HTTP 200 returned one `Piquenique`, which appeared on the page. The input showed the trimmed term.                                                                                                                                                                                                    |
| Combined filter and route continuity | Selecting `Emoção: Brincalhona` sent `page=1&emotion=playful&q=piquenique`; HTTP 200 returned zero for the current catalog and the localized empty state appeared. Removing that filter restored one real match. Opening the result and returning to the catalog retained the query.                                                                                                             |
| Button and no match                  | The search button sent `q=no+matching+story+982713`; the real API returned total 0 and the localized empty state. `Limpar busca` removed `q`, reset the input, and fetched the real list.                                                                                                                                                                                                        |
| Failure and retry                    | A Playwright request route aborted one search request. The alert and retry control appeared. Removing the route and clicking retry fetched `q=Ant%C3%B4nio` from the real API with HTTP 200 and one result. The controlled abort accounts for the expected console error during this check.                                                                                                      |
| Paging                               | The live catalog had fewer than 13 matches. A supplemental Playwright fixture seeded from the real `q=Long` response returned 13 distinct visible items so the UI exposed page 2. Clicking `Próxima` requested `page=2&q=Long`; entering a new term requested `page=1&q=piquenique`. This fixture verifies client state only; T13's real PostgreSQL integration test verifies server pagination. |
| Layout and browser health            | At 390px and 1280px, the search button measured 44×48px and document width matched viewport width. The final normal navigation session reported zero console errors and warnings. The microphone glyph is decorative in the accessibility tree; the input and submit button have names.                                                                                                          |

**Gate:** `@story/contracts build`, `@story/mobile typecheck`, `@story/mobile lint`, and `@story/mobile build:web` passed on the final T14 code. The preview server responded with 204 for its favicon request during the final normal session.

## T15: Original artwork and motion

**Environment:** Fresh Expo web export and live backend at the T14 URLs, Chromium through Playwright MCP. The [day desktop](stage-2.1-ui-followup-revision/t15-desktop-day.png), [night desktop](stage-2.1-ui-followup-revision/t15-desktop-night.png), and [active mobile](stage-2.1-ui-followup-revision/t15-mobile-active.png) captures show the real `Antônio` story's original fallback illustration. The reference's remote story images remain unapproved prototype assets, so none were assigned to catalog fixtures. The same code-native scene fills each art frame and the dock thumbnail; approved image URLs use `cover` inside the same clipped frame.

| UI21-09/UI21-10/UI21-14 check | Playwright MCP result                                                                                                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Featured float                | The labeled featured art moved from y=461.92 to y=459.24 over 1.2 seconds. Emulating reduced motion returned it to y=462 and kept it there across 500ms.                                                                                                                       |
| Active wave                   | After opening the real `Antônio` detail and starting playback, the catalog showed five soundwave bars for the active story. The first bar's computed transform changed from scaleY 0.605 to 1.111 over 300ms. With reduced motion, it stayed at 0.6; pausing removed the bars. |
| Identity, media, and frame    | The live catalog and detail returned HTTP 200; the actual media stream returned HTTP 206 Partial Content. At 390px, the featured illustration measured 356×184px and document width remained 390px. No Stitch story artwork or fictional title replaced the API identity.      |
| Console                       | The first animation export warned that `useNativeDriver` is unavailable on web. The implementation now uses the JS driver on web, and the final session reported zero errors or warnings.                                                                                      |

**Gate:** `@story/mobile typecheck`, `@story/mobile lint`, and `@story/mobile build:web` passed after the animation driver correction. Native motion uses the platform accessibility setting and app active state, but a native development build was unavailable for runtime verification.

## T16: Floating playback dock

**Environment:** Fresh Expo web export and rebuilt live backend from T14, with Chromium through Playwright MCP. The [mobile](stage-2.1-ui-followup-revision/t16-mobile-final.png) and [desktop](stage-2.1-ui-followup-revision/t16-desktop-final.png) captures show the paused preview. The first mobile capture revealed that the dock covered the featured card; the route now reserves 164px below its scroll viewport, and the final capture shows the dock starting at y=684 below the scroll region. The five-icon navigation planned for T17 is not present in these captures.

| UI21-05/UI21-06/UI21-12/UI21-14 flow | Playwright MCP result                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Paused preview                       | A real `Antônio` summary from the list populated the dock with `Pronto para ouvir`, 0:00, 10:54 and a progressbar. No audio endpoint was requested before a user action. An unmatched live search removed the dock.                                                                                                                                                                                                                                                                           |
| Real playback and seek               | The preview play action fetched story detail with HTTP 200 and audio with HTTP 206. Playing state appeared. The dock's 15-second skip changed its progress label to `Reprodução 0:15 de 10:54`. Pausing and opening the full player retained one playback owner and a seekable slider.                                                                                                                                                                                                        |
| Preview open and failure             | Opening a fresh preview's full player fetched the story and stayed paused. A controlled detail request abort showed `História indisponível`; retry fetched the actual detail with HTTP 200 and recovered. The abort was the only expected console error in that fixture session.                                                                                                                                                                                                              |
| Reachability and size                | The mobile dock measured x=11.7, y=684, width=366.6, height=148 in a 390×844 viewport; the desktop dock measured x=256, y=640, width=768, height=148 at 1280×800. Chromium computed `blur(24px)` on its translucent surface. The search remained above it. After scrolling, the featured details action, pagination, and the active detail listen action were reachable above the dock. Both documents matched viewport width. The final normal session had zero console errors and warnings. |

**Gate:** `@story/mobile typecheck`, `@story/mobile lint`, and `@story/mobile build:web` passed on the final T16 code. Native runtime, including lock-screen and background playback, remains unverified without a native development build.

## T17: Supported mobile navigation and revised Stitch comparison

**Web verdict: PASS for the implemented Stage 2.1 flows.** The final Expo web export ran at `http://localhost:8081` with the rebuilt API and persistent PostgreSQL catalog at `http://localhost:3000/api/v1`. Chromium interacted through Playwright MCP. The reproducible [final assertion script](stage-2.1-ui-followup-revision/t17-final-check.js) returned `searchStatus=200`, `loginStatus=401` for invalid credentials, `mediaStatus=206`, `seekProgress="Reprodução 0:15 de 1:47"`, `smallControls=0`, and `unexpectedConsoleErrors=0`. Its assertions cover mobile typography (lines 18–38), preview/media separation (line 39), dock/navigation clearance (line 44), width and 44px controls (lines 45–54), keyboard focus (line 58), reduced motion (lines 60–69), search/filter (lines 71–93), appearance/account/route continuity (lines 95–113), real playback and seek (lines 114–133), and desktop typography/column/three-card composition (lines 135–164). The expected login 401 is excluded from the unexpected-console count by URL; no other console error or warning occurred in the final normal capture session.

| Archived Stitch export | Final viewport and full-content evidence                                                                                                                      | Comparison                                                                                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop day            | [1280×800 viewport](stage-2.1-ui-followup-revision/t17-desktop-day-viewport.png), [full content](stage-2.1-ui-followup-revision/t17-desktop-day-full.png)     | Centered 672px editorial column, warm ambient stars/glow, 3-card supporting row, Quicksand titles, Lora italic editorial copy, live search and 768px translucent dock. |
| Desktop night          | [1280×800 viewport](stage-2.1-ui-followup-revision/t17-desktop-night-viewport.png), [full content](stage-2.1-ui-followup-revision/t17-desktop-night-full.png) | Dark layered scene, gold accents, matching editorial width and anchored glass dock.                                                                                    |
| Mobile day             | [390×844 viewport](stage-2.1-ui-followup-revision/t17-mobile-day-viewport.png), [full content](stage-2.1-ui-followup-revision/t17-mobile-day-full.png)        | Compact header, prompt and horizontal chips, featured frame, 366.6px dock, and supported bottom navigation. Dock bottom y=760; navigation top y=776.                   |
| Mobile night           | [390×844 viewport](stage-2.1-ui-followup-revision/t17-mobile-night-viewport.png), [full content](stage-2.1-ui-followup-revision/t17-mobile-night-full.png)    | Same mobile order and clearance with dark palette, gold accents and retained contrast.                                                                                 |

The captures use real API titles and the original boat fallback. Stitch's remote watercolor story art and detailed logo image remain prototype assets without recorded approval; they were not assigned to real catalog stories. The reference's five-icon mobile bar contains unsupported destinations, so the delivered bar exposes three supported actions before a story is selected and four afterward. The fixed dock reserves scroll space; cards and form actions remain reachable above it. These are intentional differences from the prototype, not hidden or inactive buttons. The final full-content captures use a tall viewport because Expo web scrolls inside its app surface; each corresponding viewport capture shows actual 1280×800 or 390×844 framing.

The final implementation passed `pnpm lint`, `pnpm typecheck`, `pnpm build`, `@story/mobile build:web`, and the backend unit suite (37 suites, 243 tests). The published-search HTTP/Prisma integration suite passed 28 tests in T13. No new backend behavior was added after that suite. Expo web validates browser-compatible navigation and media behavior; native lock-screen/background playback and native visual runtime still require a development build on the affected platforms.

## T18: Resolve independent verification gaps

The first independent Verifier report found two evidence gaps: UI21-04's original font wording did not describe the desktop editorial roles recorded in the Stitch audit, and UI21-10's approved-image branch had no runtime assertion. The [specification](../../.specs/features/stage-2.1-ui-followup/spec.md) now names mobile Plus Jakarta Sans action/headline roles, mobile Nunito body/search roles, and desktop Quicksand/Lora editorial roles. The rerun of [the final Playwright MCP script](stage-2.1-ui-followup-revision/t17-final-check.js) measured `PlusJakartaSans_700Bold` for the mobile heading, `PlusJakartaSans_600SemiBold` for a mobile action, `NunitoSans_400Regular` for mobile body/search, `Quicksand_700Bold` for the desktop heading, `Quicksand_500Medium` for desktop search, and `Lora_400Regular_Italic` for desktop editorial copy. Search HTTP 200, expected invalid-login HTTP 401, media HTTP 206, 15-second seek, and zero unexpected console errors still passed.

The [controlled artwork script](stage-2.1-ui-followup-revision/t17-approved-artwork-fixture.js) fetched the real catalog response (HTTP 200) and supplied a simple inline SVG URL only to the first response item through Playwright routing. It asserted that both the featured frame (356×184px) and dock thumbnail (52×52px) loaded that exact URL, used `background-size: cover`, and filled their frames. Removing the route and reloading restored the original fallback in both places. This fixture supplements the real catalog flow; it does not assign artwork rights or change persisted story data. The [independent re-verification](../../.specs/features/stage-2.1-ui-followup/validation.md) passed all 14 revised web criteria, the repository gates, 243 backend unit tests, 28 catalog integration tests, and two isolated fault mutations.

## T19: Header controls and welcome eyebrow

The exported Expo web app and real backend ran at `localhost:8081` and `localhost:3000/api/v1` through containerized Playwright MCP. The [T19 assertion script](stage-2.1-ui-followup-revision/t19-header-check.js) selected day and night at 390×844, measured transparent button backgrounds, 1px borders, sun/moon icons, selected text colors, a 44px minimum target, visible keyboard focus, and the bordered transparent “Encontre uma história” pill. The selected accessible radio state followed each theme. The top adult button was absent; the mobile navigation opened and left login. At 1280×800, a discreet footer link opened and left login. Both documents matched their viewport widths. The normal session had no console errors; Chromium logged its existing verbose warning about the login password field outside a form. [Mobile night](stage-2.1-ui-followup-revision/t19-mobile-night.png) and [desktop day](stage-2.1-ui-followup-revision/t19-desktop-day.png) captures were inspected.

Mobile typecheck, lint, and Expo web export passed. The desktop footer link was explicitly accepted by the user as the way to preserve login after removing the top control.

## Full repository gates

| Command                                                                                                                                        | Outcome                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `COREPACK_HOME=/tmp/story-corepack pnpm lint`                                                                                                  | Passed across backend, contracts, and mobile.                     |
| `COREPACK_HOME=/tmp/story-corepack pnpm typecheck`                                                                                             | Passed across backend, contracts, and mobile.                     |
| `EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile build:web` | Passed; Expo exported the web app and bundled both fonts.         |
| `COREPACK_HOME=/tmp/story-corepack pnpm exec prettier --check ...`                                                                             | Passed after formatting the edited TypeScript and Markdown files. |
