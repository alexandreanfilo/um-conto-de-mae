# Stage 2 frontend verification

**Status:** T12 verified on Expo web. T13 and later frontend tasks remain pending.

## Environment and completed checks

- September 28, 2026: Expo 57 web started on `http://localhost:8081` with `EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1`.
- The local Compose API and PostgreSQL were healthy. An authenticated development ADMIN imported the three synthetic manifest items with `--development-preview`; the command returned `PUBLISHED` for each item. These fixtures are development-only and do not establish public content rights.
- `EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 COREPACK_HOME=/tmp/story-corepack EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 pnpm --filter @story/mobile build:web` passed and exported one web bundle.
- `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck` passed.
- `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile lint` passed.
- `COREPACK_HOME=/tmp/story-corepack pnpm lint` and `COREPACK_HOME=/tmp/story-corepack pnpm typecheck` passed after the T12 browser session.

## T12 Playwright MCP session

The configured MCP server first failed because system Chrome was absent. A fresh `@playwright/mcp@0.0.82` server ran in a local Playwright container with host networking. The MCP JSON-RPC session used `browser_navigate`, `browser_snapshot`, `browser_network_requests`, `browser_console_messages`, and `browser_click` against the running Expo web app.

- Navigation opened `http://localhost:8081/` with title `Um Conto de Mãe`. The live app rendered `Catálogo disponível` after `GET http://localhost:3000/api/v1/categories` returned 200. A later navigation repeated that result; MCP reported zero browser console errors or warnings.
- During a controlled API outage, the app showed the localized category error and a retry button. After restarting the API, MCP clicked retry and the ready state returned. The connection-refused console entry during the outage was expected. This was a real backend failure, not a mocked response.
- The three imported stories are synthetic development previews. No public-content or native-device acceptance is claimed.

T16–T18 have not been verified. Android and iOS development builds are unavailable.

## T13 adult login

The same containerized Playwright MCP session exercised the live Expo web app and Compose API at 390 × 844 and 1280 × 800. The form remained legible and its controls were visible at both widths.

- Entered the adult screen from public catalog, then returned through both `Voltar ao catálogo` and `Explorar sem entrar`.
- Submitted invalid credentials. `POST /api/v1/auth/login` returned 401 and the form kept its values while showing a localized alert. Retrying with the provisioned development ADMIN returned 200 and the catalog showed `Acesso do responsável ativo`.
- During a controlled 1.2-second request delay, the loading label was visible and submit was disabled. A controlled request abort showed a recoverable localized error while keeping the login screen. These route controls supplemented the real 401/200 integration.
- Browser `localStorage` and `sessionStorage` had no keys after successful login. A page reload cleared the signed-in state, while the public catalog remained available. The sole console error in the real login run was the expected 401 response; the controlled abort produced an expected network error.

Expo SecureStore `~57.0.4` was installed using the Expo 57 version resolver. The native branch is typechecked, but storage and session behavior on Android and iOS have not been exercised in a development build. No native claim is made.

## T14 public catalog

The Playwright MCP session opened the running Expo web app against the real development-preview API. The initial `GET /api/v1/categories` and `GET /api/v1/stories?page=1` returned 200 and displayed three synthetic cards. Each filter dimension was exercised against the real API: `emotion=calm` showed Moonlight One, `timeOfDay=night` showed Moonlight Two, and `classicCharacter=fox` showed Moonlight Three. Combining calm and night showed an explicit empty result; its clear action restored all three cards. A delayed real request exposed the loading state.

A controlled request abort produced the localized catalog error. After removing that route control, MCP clicked retry and the three real cards returned. A separate controlled 13-item list response exercised next and previous page controls: page 2 showed item 13 and disabled Next; Previous restored page 1. These controlled responses supplement the real backend requests because the development manifest has only three items.

MCP inspected 390 × 844 and 1280 × 800 rendered layouts. The phone showed one card column and wrapped filters; desktop showed two card columns. Cards use a decorative placeholder when the API has no artwork URL. The fixture collection has no authorized story-specific art. Network logs showed the expected query parameters and 200 responses; the only browser console error was the intentionally aborted request.

## T15 story detail

With the real API, MCP selected the Calm filter, opened Moonlight One, and observed `GET /api/v1/stories/:id` return 200. Detail displayed synopsis, author, duration, source credit, category, and a labeled listen control. Listen selected that API detail and entered the player route; Back returned to detail, then catalog with the Calm filter and Moonlight One result intact. Playback controls are T16 work; the T15 player route is a selection entry only.

Controlled responses supplemented the real detail request: 404 showed the missing-story state; an aborted request showed the localized failure state; retry after removing the abort restored the real story. A delayed real request exposed loading. MCP inspected phone 390 × 844 and desktop 1280 × 800 layouts, corrected desktop artwork sizing, and confirmed zero console errors on a fresh real-detail navigation. The only errors during controlled checks were the expected 404 and aborted request.
