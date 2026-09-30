# Stage 2.1 UI Follow-up Specification

**Parent feature:** [Stage 2 Listening](../stage-2-listening/spec.md)
**Reference source:** Google Stitch project `7311711338158675536`; the four confirmed screens are copied under `references/`.
**Status:** Implementation complete; independent verification is pending.

## Problem Statement

The Stage 2 listening flows work, but their visual hierarchy and playback controls do not match the four confirmed Stitch references. This follow-up rebuilds the catalog and listening presentation around the references' day and night compositions while preserving the existing API, authentication, catalog filters, and single playback owner.

## Goals

- [x] Reproduce the four references' responsive visual hierarchy: desktop and mobile in day and night themes.
- [x] Keep real catalog and playback behavior available through the redesigned screens, including persistent compact playback during catalog/detail navigation.
- [x] Verify the affected flows in a running Expo web app through Playwright MCP at mobile and desktop viewports.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Story generation, prompt submission, or voice input | Roadmap stage 5/6; the Stitch composer is represented by static welcome copy in this follow-up. |
| Ambient audio, sleep timer, blackout overlay, or frequency claims | Not part of Stage 2 functionality and not supported by the existing playback contract. |
| Native background-audio acceptance | Remains tracked by the separate native-listening feature. |
| New catalog, publication, or media API behavior | This is a presentation follow-up using the current API contracts. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Initial appearance | Day theme on first app launch; theme selection remains in memory across navigation. | The user supplied both themes; discovery is the initial screen and day mode is the neutral entry point. | Yes, user authorized implementation against all four references; default is implementation discretion. |
| Stitch composer | Replace it with localized static welcome copy and the existing catalog filters. | Generation and voice input are explicitly outside Stage 2. | Yes, roadmap scope. |
| Story artwork | Use an original local illustration while imported content has no cleared artwork. | Existing preview content has no authorized story-specific art; no Stitch illustration is reused as story content. | Yes, current project context. |
| Playback dock visibility | Show the dock after a story is selected for playback; retain the existing full player route. | Supports the reference and preserves the app's current navigation and one-player behavior. | Yes, implementation decision. |
| Reference capture format | Keep Stitch JPEG captures locally; use dimensions and styling details from MCP metadata/design theme. | MCP exposes stable screenshot URLs and screen metadata, while exported HTML download links are unavailable. | Yes. |

**Open questions:** none.

## User Stories

### P1: Browse stories in the Stitch visual system ⭐ MVP

**User Story**: As a parent and child, I want the catalog to follow the supplied day/night designs so that choosing a story feels calm and recognizable across desktop and mobile.

**Why P1**: The catalog is the main Stage 2 entry point and is the UI mismatch the user asked to fix.

**Acceptance Criteria**:

1. WHEN the catalog loads THEN the system SHALL render the Stitch composition's brand header, centered welcome area, filter chips, featured story card, and supporting story cards using the current catalog response.
2. WHEN the viewport width is below 768 CSS pixels THEN the system SHALL render a single-column mobile composition with controls reachable without horizontal page overflow.
3. WHEN the viewport width is at least 768 CSS pixels THEN the system SHALL render a centered desktop composition with content capped at 1200 CSS pixels.
4. WHEN a category filter is selected THEN the system SHALL request and render matching stories using the existing API query behavior.
5. IF the catalog is empty or fails to load THEN the system SHALL retain the current localized empty/error message and retry/clear-filter actions within the redesigned theme.

**Independent Test**: Open the live catalog at 390 × 844 and 1280 × 800, inspect the hierarchy and viewport fit, select a category, and observe the matching real API response.

### P1: Switch between day and night appearances ⭐ MVP

**User Story**: As an adult or child, I want to choose the day or night appearance so that the interface suits the listening moment.

**Why P1**: The user supplied paired day/night references for both target form factors.

**Acceptance Criteria**:

1. WHEN the user selects the day appearance control THEN the system SHALL apply the day palette and day artwork treatment to the current screen and subsequent screens.
2. WHEN the user selects the night appearance control THEN the system SHALL apply the night palette and night artwork treatment to the current screen and subsequent screens.
3. WHILE either appearance is active THEN the system SHALL expose the selected appearance through an accessible selected state and localized accessible name.
4. The system SHALL use Plus Jakarta Sans for headings and controls and Nunito Sans for body copy.

**Independent Test**: Select day/night in the catalog, verify its accessible selected state and visible palette, then open detail and player to confirm the selected appearance carries across routes. Return to the catalog, switch appearance, and repeat the route check.

### P1: Keep playback available while browsing ⭐ MVP

**User Story**: As a listener, I want a compact player dock to remain available while I browse so that I can control the active story without losing my place.

**Why P1**: The floating dock is a defining shared element in the supplied Stitch references and supports the one-player requirement.

**Acceptance Criteria**:

1. WHEN a story has been selected for playback THEN the system SHALL show a compact dock on catalog and detail screens with story identity, playback state, progress, and a play/pause control.
2. WHEN the user activates the dock's story/open control THEN the system SHALL open the existing full player for the same story and playback owner.
3. WHEN the user navigates between catalog, detail, and full player THEN the system SHALL retain one active playback adapter and its current position.
4. IF media is loading or unavailable THEN the dock SHALL expose the current loading/error state without claiming that playback is active.

**Independent Test**: Open a story, start playback, return to catalog, use dock controls, reopen the full player, and confirm the same track and position remain active.

### P2: Preserve adult and accessibility flows

**User Story**: As an adult user, I want login and accessible controls to remain available after the visual update so that the redesign does not block existing tasks.

**Why P2**: Login is part of the existing Stage 2 contract; visual accuracy must not remove working access or accessible interaction.

**Acceptance Criteria**:

1. WHEN the adult account control is activated THEN the system SHALL open the existing login screen and allow return to the catalog.
2. The system SHALL preserve accessible names, keyboard operation, visible focus, and minimum 44 CSS pixel interactive targets for actionable controls.

**Independent Test**: Use keyboard and Playwright role/name selectors to enter and leave login and activate filters, story actions, the catalog theme controls, and playback controls.

## Edge Cases

- IF the story list is empty THEN the page shows the localized empty state without a fabricated featured story or dock.
- IF there is no selected story THEN the player dock is absent and no playback claim is shown.
- IF story artwork is absent THEN an original local placeholder illustration fills the same artwork frame.
- IF the viewport is narrow THEN filter chips remain reachable and the page does not exceed the viewport width.
- IF the user changes appearance while login or a story is open THEN the selected theme remains applied after returning to the catalog.

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| UI21-01 | P1: Browse stories in Stitch visual system | T4 | Verified |
| UI21-02 | P1: Browse stories in Stitch visual system | T4 | Verified |
| UI21-03 | P1: Switch between day/night appearances | T2–T7 | Verified |
| UI21-04 | P1: Switch between day/night appearances | T1, T3 | Verified |
| UI21-05 | P1: Keep playback available while browsing | T6–T7 | Verified |
| UI21-06 | P1: Keep playback available while browsing | T7 | Verified |
| UI21-07 | P2: Preserve adult and accessibility flows | T4–T10 | Verified |

**Coverage:** 7 total, 7 mapped to execution tasks, 0 unmapped.

## Success Criteria

- [x] All four Stitch references have corresponding Playwright MCP captures at desktop and mobile sizes in day and night themes.
- [x] The real catalog/filter/detail/audio flow works through the redesigned UI.
- [x] No unexpected browser console errors or failed requests occur in the verified flows; controlled rejection tests are identified in the validation record.
