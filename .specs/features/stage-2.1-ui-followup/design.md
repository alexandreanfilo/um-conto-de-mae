# Stage 2.1 UI Follow-up Design

**Spec**: [spec.md](./spec.md)
**Status**: Reopened; revision below is the design for T11–T17. Earlier sections describe the T1–T10 baseline and are superseded where they conflict.

## Reopened Fidelity Design

The [reference audit](./reference-audit.md) records exact screen IDs, exported markup, proportions, animation sources, and current gaps. Implement the composition with React Native/Expo components and platform adapters. The four HTML files are inspection references only.

### Responsive composition

`CatalogScreen` keeps its existing data, pagination, filters, empty/error handling and route callbacks. At desktop web width, place the editorial stack in an approximately 672px centered column; render ambient background independently across the viewport. At 390px, use a compact approximately 64px header, prompt before chips and featured art, a bottom navigation region, and enough bottom inset for the floating dock. Use the corresponding day/night HTML and screenshots for tokens and dimensions. Preserve the existing StoryDetail and Player routes and their selected theme.

The desktop heading and selected story typography add bundled Quicksand and Lora roles alongside Plus Jakarta Sans; mobile keeps the exported Plus Jakarta/Nunito roles. Background, glass, blur, border and glow tokens vary by appearance and platform. Use transparent or blurred native-compatible surfaces where supported, with an opaque contrast-safe fallback.

### Ambient scene and motion

Create an ambient layer with a web canvas implementation behind catalog content. Use the reference's approximate 95 night / 65 day star count as a benchmark, cap particles, handle pixel ratio and resize, cancel animation frames and listeners on unmount, and pause while the page is hidden. Desktop fine-pointer cursor glow/trail lives in a separate web-only component. Touch and native targets receive CSS/native stardust and gradients without a custom pointer. Art float, active soundwave and small icon/hover pulses use shared motion tokens. `prefers-reduced-motion` and the platform accessibility setting disable continuous animation and leave a stable visible frame. Motion must not change hit target geometry or block keyboard focus.

### Catalog text search

The capsule is a labeled text input plus submit control. Extend the public `GET /api/v1/stories` query with bounded, trimmed `q`, updating the typed transport contract, OpenAPI description, Catalog parser, repository query and frontend API client. Catalog alone owns the lookup. Search title and synopsis on eligible published stories, combine `q` with existing category filters before pagination, and return the existing response shape. Reject malformed/oversized input with the stable validation error. Preserve `q` during paging/filter changes; reset to page 1 on a new submitted term. Keep loading, empty and retry states tied to the submitted query. Do not copy the HTML prototype's hard-coded story rotation or fake microphone delay. Display a microphone glyph only as non-actionable decoration until voice input is specified.

### Artwork and floating controls

Bundle approved brand imagery in the mobile asset tree. Story art is selected by trusted catalog metadata only when rights and mapping are established; otherwise the existing original illustration is refined to the reference frame. Avoid assigning a Stitch character/story illustration to a development fixture based only on visual similarity.

The floating dock remains connected to the single `usePlayback()` instance in `App`. When the catalog has a real featured item and no selection, it can display paused preview metadata without creating an audio adapter, loading media, or claiming playback. Selection through play opens the existing owner. Position the dock fixed/absolute above safe-area and mobile navigation in a stacking order that does not obscure the search, cards or controls. Render only supported skip, seek, play/pause and route actions. A mobile navigation component exposes current routes and appearance actions; unsupported Stitch destinations have no actionable placeholder.

### Implementation and verification boundaries

The frontend uses typed API access only. Backend search gets deterministic parser/use-case/repository unit tests and an integration check against published-only data. Each UI task includes Playwright MCP interaction with the running Expo web app and live backend, including viewport inspection at 390px and 1280px. The final evidence compares full-page captures and motion frames for all four variants, reduced motion and touch behavior, focus, navigation, console/request failures, and actual media/search responses. Native-only playback behavior stays in the separate native-listening feature.

**Resolved defaults for execution:** text search replaces the prototype's story-generation submit; microphone decoration is non-interactive; a real featured item supplies the initial paused dock preview; unsupported mobile destinations are omitted from the actionable tree. Product review of image rights and future destinations is tracked in the spec and does not authorize fabricated content.

## Architecture Overview

The T1–T10 baseline kept the existing React Native screens and playback adapter, added one app-level appearance state and bundled fonts, and rendered the dock from `App` so it stayed attached to the single `usePlayback` owner. The reopened revision below changes catalog composition, adds catalog text search, and floats that same dock.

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
| Stitch references | Versioned JPEG and HTML exports, node IDs, and `reference-audit.md` in this feature directory. |
| Expo fonts | Bundle Google Font package files and load with Expo's `useFonts` at the app root. |
| Catalog API | Continue calling typed `catalogApi` methods; extend the public list query with bounded `q` search. |
| Appearance state | App-level React context, retained for the current app session and read by all screens. |

## Components

### App appearance and typography

- **Purpose**: Provide a shared day/night palette and load the reference typefaces before rendering.
- **Location**: `apps/mobile/src/theme/AppearanceContext.tsx`, `apps/mobile/src/App.tsx`.
- **Interface**: `AppearanceProvider`, `useAppearance()`, `Appearance = 'day' | 'night'`.
- **Dependencies**: `expo-font`, `@expo-google-fonts/plus-jakarta-sans`, `@expo-google-fonts/nunito-sans`, `@expo-google-fonts/quicksand`, and `@expo-google-fonts/lora`.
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
- **Reuses**: Existing playback owner; no second adapter or audio element. The reopened revision positions the dock above the safe area with page spacing that prevents overlap.

## Data Models

The reopened revision adds the optional `q` catalog-list query; it makes no persistence schema change. The app appearance state is an in-memory union:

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
| Desktop editorial width | approximately 672px | approximately 672px |
| Mobile gutters | 16px | 16px |
| Artwork/card corners | 32px | 32px |

Use the references' centered editorial spacing, soft story art, pill controls, and compact dock. The catalog keeps its filter semantics; selected filters use the theme accent. Preserve 44px minimum target size and visible keyboard focus. The floating dock reserves safe-area and navigation clearance.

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
