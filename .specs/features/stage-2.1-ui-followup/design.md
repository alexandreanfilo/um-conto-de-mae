# Stage 2.1 UI Follow-up Design

**Spec**: [spec.md](./spec.md)
**Status**: Approved for execution

## Architecture Overview

Keep the existing React Native screens and playback adapter. Add one app-level appearance state and bundled fonts, restyle the screens with shared day/night tokens, and render the dock from `App` so it stays attached to the single `usePlayback` owner while catalog/detail routes change.

```mermaid
graph TD
    App[App and playback owner] --> Theme[Appearance context and font loading]
    Theme --> Catalog[Catalog screen]
    Theme --> Detail[Story detail screen]
    Theme --> Player[Full player screen]
    App --> Dock[Persistent playback dock]
    Dock --> Playback[Existing usePlayback state]
    Catalog --> API[Existing catalog API]
    Detail --> API
```

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| App-level playback owner | `apps/mobile/src/App.tsx` | Keep one `usePlayback()` instance and pass its status/actions to the dock and full player. |
| Catalog API and filters | `apps/mobile/src/services/api/client.ts`, `apps/mobile/src/features/catalog/list/CatalogScreen.tsx` | Preserve query semantics, paging, loading, empty, and retry behavior. |
| Story detail query | `apps/mobile/src/features/catalog/detail/StoryDetailScreen.tsx` | Keep real metadata and existing back/listen behavior. |
| Localized copy | `apps/mobile/src/locales/pt-BR.ts` | Add all new product-facing strings here; no Portuguese literals in app logic. |
| Existing media adapter | `apps/mobile/src/features/player/usePlayback.ts` | Preserve playback status, selection, seek, retry, and single-instance ownership. |

### Integration Points

| System | Integration Method |
| --- | --- |
| Stitch references | Versioned JPEG captures and node IDs in this feature's `references/` directory. |
| Expo fonts | Bundle Google Font package files and load with Expo's `useFonts` at the app root. |
| Catalog API | Continue calling the typed `catalogApi` methods; no API changes. |
| Appearance state | App-level React context, retained for the current app session and read by all screens. |

## Components

### App appearance and typography

- **Purpose**: Provide a shared day/night palette and load the reference typefaces before rendering.
- **Location**: `apps/mobile/src/theme/AppearanceContext.tsx`, `apps/mobile/src/App.tsx`.
- **Interface**: `AppearanceProvider`, `useAppearance()`, `Appearance = 'day' | 'night'`.
- **Dependencies**: `expo-font`, `@expo-google-fonts/plus-jakarta-sans`, `@expo-google-fonts/nunito-sans`.
- **Reuses**: Existing Expo root app.

### Catalog composition

- **Purpose**: Render Stitch's centered welcome, rapid filter chips, featured item, and supporting results in both appearances.
- **Location**: `apps/mobile/src/features/catalog/list/CatalogScreen.tsx`.
- **Interface**: Existing props and `catalogApi`; add an accessible day/night control and use appearance context.
- **Dependencies**: Current public story/category contracts and localized copy.
- **Reuses**: Existing catalog state, paging, and API behavior.

### Story detail and full player

- **Purpose**: Apply the same visual language to story metadata and immersive night listening while retaining current controls.
- **Location**: Existing detail and player screen files.
- **Interface**: Existing screen props and playback callbacks.
- **Dependencies**: Appearance context and the active story response.
- **Reuses**: Existing detail query and `PlaybackStatus` behavior.

### Persistent playback dock

- **Purpose**: Keep compact story identity, progress, and playback controls visible on catalog/detail while a story is selected.
- **Location**: `apps/mobile/src/App.tsx`, `apps/mobile/src/features/player/PlaybackDock.tsx`.
- **Interface**: Receives the selected story and current `PlaybackStatus`; calls existing playback callbacks and opens the full player route.
- **Dependencies**: Existing app-level `usePlayback()` state.
- **Reuses**: Existing playback owner; no second adapter or audio element. The dock occupies normal app-shell layout space below the active route so it does not overlay screen controls.

## Data Models

No API or persistence changes. The app appearance state is an in-memory union:

```typescript
type Appearance = 'day' | 'night';
```

## Visual System

| Token | Day | Night |
| --- | --- | --- |
| Page background | `#FAF7F2` | `#0A0F1D` |
| Deep surface | `#FFFFFF` | `#070A14` |
| Primary text/action | `#243E63` | `#E2E8F0` |
| Accent | `#E88D67` | `#F3C969` |
| Supporting accent | `#89B4A1` | `#52658C` |
| Heading/control font | Plus Jakarta Sans | Plus Jakarta Sans |
| Body font | Nunito Sans | Nunito Sans |
| Desktop width | 1200px maximum | 1200px maximum |
| Mobile gutters | 16px | 16px |
| Artwork/card corners | 32px | 32px |

Use the references' centered editorial spacing, soft story art, pill controls, and compact dock. The catalog keeps its filter semantics; selected filters use the theme accent. Preserve 44px minimum target size and visible keyboard focus. The dock reserves page space and respects the safe-area inset.

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Font load fails | Render with system sans fallbacks. | Screen remains usable. |
| No artwork URL | Render the local original illustration in the same frame. | Card retains the intended visual balance. |
| Catalog request fails | Keep current localized error and retry action within the selected theme. | User can retry without losing filters. |
| Playback loads or fails | Reflect the current `PlaybackStatus` in the dock; do not claim Playing on failure. | User sees an accurate status and can use retry in the full player. |

## Risks & Concerns

| Concern | Location | Impact | Mitigation |
| --- | --- | --- | --- |
| Current `App` conditionally hides/unmounts routes while the playback hook is at the app root. | `apps/mobile/src/App.tsx:14-61` | A dock or route redesign could accidentally create a second playback owner or lose position. | Keep `usePlayback()` at the root and render the dock from the same status/actions; verify navigation and position through Playwright. |
| Imported story fixtures have no authorized artwork. | `apps/mobile/src/features/catalog/list/CatalogScreen.tsx:220-239` | A plain moon placeholder would remain visibly different from the Stitch cards. | Add an original local vector illustration and keep API-provided artwork preferred. |
| There are no frontend component test files or test script. | `apps/mobile/package.json` | A new visual unit-test layer would require introducing an unrelated test framework. | Use required Playwright MCP against the running Expo web app; retain typecheck, lint, and web build gates. |

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Appearance state | App-level React context with an in-memory day/night value | Both themes must survive route navigation without adding storage or preference scope. |
| Font strategy | Bundled Expo Google Font packages loaded with `useFonts` | Matches the confirmed Stitch design system on web and native without runtime font-network requests. |
| Missing story artwork | Original code-native vector artwork | Avoids using unlicensed story art and keeps a lightweight local fallback. |
| Player dock | Render beside the current route from `App` using the existing playback state | Matches the references while preserving the single-player invariant. |
| Appearance selector placement | Keep the day/night selector in the catalog; carry its value through detail and player routes | The supplied references show the selector in the catalog header, and the shared app context keeps downstream screens consistent without duplicating navigation controls. |

Expo documents bundled Google Font packages and the `useFonts` hook for loading fonts across platforms; see [Expo Fonts](https://docs.expo.dev/develop/user-interface/fonts/).
