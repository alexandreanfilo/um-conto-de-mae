# Stage 1 Frontend Validation

## Scope

This record covers the Stage 1 Expo scaffold root screen introduced by T20.

## Environment

- Date: 2026-09-25
- Target: Expo web development server at `http://127.0.0.1:8081`
- Expo: 57.0.24
- React Native: 0.86.3
- React Native Web: 0.21.2
- Playwright MCP: 0.0.82, Chromium from the official Playwright 1.63.0 Noble container
- Native targets built: none

## Completed checks

| Check                                                            | Outcome                                                                                  |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `EXPO_NO_TELEMETRY=1 CI=1 pnpm --filter @story/mobile build:web` | Passed; Metro exported one 331 KB web bundle and the root HTML.                          |
| `pnpm lint`                                                      | Passed for backend, contracts, and mobile.                                               |
| `pnpm typecheck`                                                 | Passed for backend, contracts, and mobile; the contracts import-policy test also passed. |
| `pnpm build`                                                     | Passed for backend, contracts, and mobile.                                               |
| Workspace formatting                                             | Passed.                                                                                  |
| Exported root over local HTTP                                    | Returned HTTP 200 and included the configured application title.                         |
| Exported JavaScript bundle over local HTTP                       | Returned HTTP 200.                                                                       |

## Playwright MCP scenarios

| Scenario         | Outcome                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Direct entry     | Navigating directly to `/` rendered page title `Um Conto de Mãe` and an accessible level-one heading with the same text.                |
| Reload           | Reloading `/` rendered the same visible accessible heading without an unhandled application error.                                      |
| Browser history  | Navigating to `/#history`, going back to `/`, and going forward to `/#history` preserved the visible accessible heading at each return. |
| 390 px viewport  | At 390 x 844, the title was visible and the document had no horizontal overflow.                                                        |
| 1280 px viewport | At 1280 x 720, the title was visible and the document had no horizontal overflow.                                                       |
| Console          | Final inspection reported 0 errors and 0 warnings.                                                                                      |
| Network          | The document and Metro bundle requests returned HTTP 200; no unexpected failed request was observed.                                    |

The configured host connector expected Google Chrome at `/opt/google/chrome/chrome`, which was unavailable. The checks therefore used the same Playwright MCP package through its streamable HTTP transport in the official Playwright container, with the bundled Chromium executable selected explicitly. All browser interactions and inspections above were Playwright MCP tool calls against the running Expo application.

No native target was built. Native startup, background playback, lock-screen controls, permissions, and interruptions remain unverified and are not claimed by T20.
