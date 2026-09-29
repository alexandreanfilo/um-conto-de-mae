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

T14–T18 have not been verified. Android and iOS development builds are unavailable.

## T13 adult login

The same containerized Playwright MCP session exercised the live Expo web app and Compose API at 390 × 844 and 1280 × 800. The form remained legible and its controls were visible at both widths.

- Entered the adult screen from public catalog, then returned through both `Voltar ao catálogo` and `Explorar sem entrar`.
- Submitted invalid credentials. `POST /api/v1/auth/login` returned 401 and the form kept its values while showing a localized alert. Retrying with the provisioned development ADMIN returned 200 and the catalog showed `Acesso do responsável ativo`.
- During a controlled 1.2-second request delay, the loading label was visible and submit was disabled. A controlled request abort showed a recoverable localized error while keeping the login screen. These route controls supplemented the real 401/200 integration.
- Browser `localStorage` and `sessionStorage` had no keys after successful login. A page reload cleared the signed-in state, while the public catalog remained available. The sole console error in the real login run was the expected 401 response; the controlled abort produced an expected network error.

Expo SecureStore `~57.0.4` was installed using the Expo 57 version resolver. The native branch is typechecked, but storage and session behavior on Android and iOS have not been exercised in a development build. No native claim is made.
