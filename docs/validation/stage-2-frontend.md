# Stage 2 frontend verification

**Status:** T12–T16 and T19–T20 verified on Expo web with development-only fixtures; the independent web verdict passed 21/21 criteria. T17 native configuration is prepared; device proof remains pending.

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

T19 integrated web acceptance and T20 failure recovery passed [independent verification](../../.specs/features/stage-2-listening/validation.md). Android and iOS development builds are unavailable; native proof is tracked in the separate native feature.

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

## T16 night player

The app now owns one playback adapter above navigation. The web adapter uses one HTML audio element, and the native adapter uses one `expo-audio` player. The latter compiled but has not run on a device. The night screen offers labeled play/pause, 15-second skips, seek, elapsed and total time, an unknown-duration marker, state text, back navigation, and retry.

Playwright MCP entered Moonlight One from the live catalog and detail. The real audio endpoint returned `206 Partial Content`; the synthetic one-second WAV played to completion, and the UI returned to Paused at 0:01. A controlled 30-second WAV with Range responses supplemented the short real file: Playwright observed pause, skip from 0:00 to 0:15 and back, timeline seek to 0:18, and resumed playback at the same position after navigating to detail and back. Opening Moonlight Two replaced the title and reset the timeline to 0:00 with one visible player. These checks used the real catalog/detail API; the long media response was a controlled fixture.

A controlled media request abort showed the localized alert and unknown-duration marker, with no false Playing state. Removing the route control and using retry loaded the real media and cleared the alert. MCP inspected rendered 390 × 844 and 1280 × 800 screenshots; player controls and timeline remained visible and usable. The live run reported zero console errors and one `pointerEvents` deprecation warning from the web slider dependency. The controlled abort produced the expected browser network error. `build:web`, root lint, and root typecheck passed after this implementation.

The unavailable Android and iOS development builds leave actual native playback, interruption, background behavior, and lock-screen controls unverified. Development fixtures provide no publication rights for production stories or artwork.

## T17 native configuration preparation

The Expo audio plugin explicitly enables background playback and disables recording and microphone permissions. `expo config --type introspect --json` showed iOS `UIBackgroundModes: [audio]`, Android `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, and the `AudioControlsService` with `mediaPlayback` foreground type. No Android `RECORD_AUDIO` permission appeared. The native adapter now configures an exclusive `doNotMix` session with background playback, registers the selected story title and author for lock-screen controls, exposes forward/backward seeking, and clears prior controls when replacing or disposing the player.

Mobile web build, root typecheck, and root lint passed. Playwright MCP reloaded the running Expo web app against the real development API, opened Moonlight Two, and obtained its one-second audio duration with no alert or console errors; the same web slider dependency warning remained. This establishes a browser regression check and generated config review only. Android and iOS execution, sustained background playback, lock-screen controls, interruption behavior, and secure storage still require development builds under [stage-2-native-listening](../../.specs/features/stage-2-native-listening/spec.md).
