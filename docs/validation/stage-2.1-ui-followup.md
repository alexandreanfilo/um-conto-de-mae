# Stage 2.1 UI Follow-up Validation

## T4: Responsive themed catalog

**Environment**: Expo web at `http://localhost:8081`, backend API at `http://localhost:3000/api/v1`, Chromium through the Playwright MCP server in the official Playwright container. Viewports: 390×844 and 1280×800 CSS pixels.

| Flow | Outcome |
| --- | --- |
| Load the catalog and categories from the running backend | Passed. `GET /categories` and `GET /stories?page=1` returned HTTP 200; real catalog items rendered. |
| Day/night controls and accessibility state | Passed. Playwright located `Modo diurno` and `Modo noturno` radio controls in the `Aparência` group. Selecting each control changed the rendered palette and welcome copy; the selected radio reports `aria-checked="true"`, and its peer reports `false`. |
| Responsive layout | Passed. Reviewed screenshots at both viewports in day and night modes. `document.documentElement.clientWidth`, `scrollWidth`, and `document.body.scrollWidth` were all 390 at the mobile viewport. |
| Category filtering | Passed. Selecting `Brincalhona` requested `emotion=playful`; selecting `Calma` then `Noite` requested `emotion=calm&timeOfDay=night`. The backend returned the empty state for that combination. Clearing filters restored the catalog. |
| Failed request and retry | Passed with a controlled browser route that aborted the first stories request and let the retry reach the real backend. The error alert and retry control appeared; retry rendered the real featured story. The intentionally aborted request logged one browser network error. |
| Story navigation entry | Passed. `Ver detalhes` opened the existing real story detail screen for Antônio. |
| Browser console | No application console errors during normal catalog, filter, theme, and story navigation flows. The controlled request failure above generated its expected network error. |

### Screenshots

- `validation/stage-2.1-ui-followup/catalog-day-desktop.png`
- `validation/stage-2.1-ui-followup/catalog-night-desktop.png`
- `validation/stage-2.1-ui-followup/catalog-day-mobile.png`
- `validation/stage-2.1-ui-followup/catalog-night-mobile-viewport.png`
- `validation/stage-2.1-ui-followup/catalog-night-mobile.png` (full-page capture)

These screenshots are compared visually with the four supplied local Stitch exports under `.specs/features/stage-2.1-ui-followup/references/`.

## T5: Story detail

**Environment**: Same running Expo web app, backend API, containerized Playwright MCP, and 390×844 / 1280×800 CSS-pixel viewports as T4.

| Flow | Outcome |
| --- | --- |
| Open the featured story from the live catalog | Passed. The detail screen rendered the backend title, synopsis, 11-minute duration, author, source credit, and category. |
| Day and night responsive presentation | Passed. Reviewed screenshots at both viewports and both appearances. Both themes use the selected appearance tokens and shared story artwork. |
| Return to catalog | Passed. The `playful` filter remained selected after opening and returning from the story detail. |
| Detail failure states | Passed. A controlled abort exposed the themed error and retry; retry succeeded against the real detail API. A controlled HTTP 404 exposed the localized missing state. |
| Listen action | Passed. `Ouvir esta história` was activated for the same selected story and entered the app's full player screen. |
| Browser console | No application errors in the successful detail flow. Controlled abort checks generated expected network errors. |

Screenshots:

- `validation/stage-2.1-ui-followup/detail-day-desktop.png`
- `validation/stage-2.1-ui-followup/detail-night-desktop.png`
- `validation/stage-2.1-ui-followup/detail-day-mobile.png`
- `validation/stage-2.1-ui-followup/detail-night-mobile.png`

## T6: Full player

**Environment**: Same running Expo web app and backend, Chromium through Playwright MCP, with 390×844 and 1280×800 CSS-pixel viewports.

| Flow | Outcome |
| --- | --- |
| Play selected story from detail | Passed. The player showed the selected Antônio story and reported `Reproduzindo`. |
| Real audio delivery | Passed. Backend media returned HTTP 206 with `Content-Type: audio/mp4` for byte ranges `0-` and `16351232-`; the latter followed a seek. |
| Player controls | Passed. Play/pause changed the announced playback state, the 15-second skip moved the displayed time from `0:01` to `0:16`, and clicking the timeline moved playback to `6:34`. |
| Loading, error, and retry | Passed. Live audio surfaced loading before playback. A controlled first request abort exposed the error and retry controls; retry then played the real backend audio. |
| Day/night at mobile and desktop | Passed. Reviewed screenshots for both appearances at 390×844 and 1280×800. Mobile document and body widths matched the 390px viewport. |
| Browser console | No errors in the real playback/control flow. The controlled abort produced its expected network error; one React Native Web `pointerEvents` deprecation warning was observed from the current player dependency path. |

Screenshots:

- `validation/stage-2.1-ui-followup/player-day-desktop.png`
- `validation/stage-2.1-ui-followup/player-night-desktop.png`
- `validation/stage-2.1-ui-followup/player-day-mobile.png`
- `validation/stage-2.1-ui-followup/player-night-mobile.png`
