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
