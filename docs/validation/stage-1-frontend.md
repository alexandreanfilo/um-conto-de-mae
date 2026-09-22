# Stage 1 Frontend Validation

## Scope

This record covers the Stage 1 Expo scaffold root screen introduced by T20. It deliberately distinguishes completed static/runtime checks from the mandatory Playwright MCP session.

## Environment

- Date: 2026-09-22
- Target: Expo web
- Expo: 57.0.24
- React Native: 0.86.3
- React Native Web: 0.21.2
- Native targets built: none

## Completed checks

| Check                                      | Outcome                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `pnpm --filter @story/mobile build:web`    | Passed; Metro exported one 331 KB web bundle and the root HTML.                                        |
| Workspace lint                             | Passed for backend, contracts, and mobile after generated `dist-web` was excluded from source linting. |
| Workspace typecheck                        | Passed for backend, contracts, and mobile.                                                             |
| Workspace build                            | Passed for backend, contracts, and mobile.                                                             |
| Workspace formatting                       | Passed.                                                                                                |
| Exported root over local HTTP              | Returned HTTP 200 and included the configured application title.                                       |
| Exported JavaScript bundle over local HTTP | Returned HTTP 200.                                                                                     |

## Mandatory checks still pending

Playwright MCP was not exposed by the available tool set. The following scenarios were therefore not executed and must not be inferred from the successful build or HTTP checks:

- direct entry to the root route;
- reload with the same accessible application title;
- browser back and forward return to the root route;
- rendered layout at 390 px and 1280 px viewport widths;
- browser console inspection for application errors;
- browser request inspection for unexpected failures.

T20 remains blocked until an actual Playwright MCP session records these interactions. No native startup, background playback, lock-screen, permission, or interruption validation is claimed.
