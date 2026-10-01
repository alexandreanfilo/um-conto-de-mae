# Stage 2.1 UI Follow-up Specification

**Parent feature:** [Stage 2 Listening](../stage-2-listening/spec.md)
**Reference source:** Google Stitch project `7311711338158675536`; screenshots and exported HTML for all four confirmed screens are copied under `references/`. See [reference-audit.md](./reference-audit.md).
**Status:** Reopened for the nine-point Stitch review on 2026-10-01. The previous revised Expo web PASS is archived in [validation-first-review-pass.md](./validation-first-review-pass.md); the new visual and behavior requirements await implementation and independent verification.

## Problem Statement

The Stage 2 listening flows work. The first Stage 2.1 delivery passed its then-current criteria, but the rendered catalog remains materially different from the four Stitch references: the desktop canvas stars and glows, interactive search capsule, illustrated story surface, motion, floating dock, compact mobile composition, and mobile navigation are missing or reduced. The prior criteria accepted a 1200px desktop shell and static welcome copy, so that PASS does not establish visual fidelity. This revision defines the missing behavior and presentation while preserving authentication, published-only catalog rules, and one playback owner.

## Goals

- [x] Deliver the first responsive day/night catalog, detail, player, and dock revision under the original criteria.
- [x] Keep real catalog and playback behavior available through the redesigned screens, including persistent compact playback during catalog/detail navigation.
- [x] Verify the original affected flows in a running Expo web app through Playwright MCP at mobile and desktop viewports.
- [x] Match the four exported Stitch compositions at full-page desktop and mobile sizes, including hierarchy, typography, artwork, glass, glows, background, and dock placement, with the documented original artwork and supported-navigation substitutions.
- [x] Implement the reference's observable motion with reduced-motion behavior and platform-appropriate fallbacks within the verified web scope.
- [x] Make the visible search capsule query the real published catalog and retain filters, pagination, and explicit empty/error states.
- [x] Reverify the changed UI and search API against the live backend, then obtain a new independent verdict.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Story generation and recorded voice input | Roadmap stage 5/6. The visible capsule in this revision performs text search over existing catalog stories. Its microphone icon must remain decorative until a separate voice feature is specified. |
| Ambient audio, sleep timer, blackout overlay, or frequency claims | Not part of Stage 2 functionality and not supported by the existing playback contract. |
| Native background-audio acceptance | Remains tracked by the separate native-listening feature. |
| New publication or media behavior | The only API extension in this revision is published catalog text search. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Initial appearance | Day theme on first app launch; theme selection remains in memory across navigation. | The user supplied both themes; discovery is the initial screen and day mode is the neutral entry point. | Yes, user authorized implementation against all four references; default is implementation discretion. |
| Search capsule | Search published story title and synopsis through the Catalog API; submit by button or Enter, with category filters and paging preserved. | Provides a real Stage 2 action for the reference's input without claiming story generation. | Proposed implementation default. |
| Story artwork | Keep approved story-specific art only where editorial metadata permits it; use a locally bundled, original fallback otherwise. | Existing development fixtures have no cleared Stitch illustration. | Existing rights constraint. |
| Playback dock visibility | Show a paused preview for the first real featured story when results exist; playing starts only after explicit action. Preserve the current full player route and one owner. | The reference shows a populated dock on entry, while the current app hides it before selection. | Proposed implementation default. |
| Mobile navigation | Show only destinations supported by current routes; theme, catalog, player when a story is selected, and adult account can be functional. Unavailable reference destinations require a separate product decision and must not be dead controls. | Stitch includes labels for features beyond Stage 2. | Proposed implementation default. |
| Reference capture format | Keep both Stitch JPEG and HTML exports locally with node IDs and a reference audit. | MCP supplied the exact generated markup, CSS, animation logic, and image URLs. | Confirmed by inspection. |

**Open questions:** none blocking execution. Product review can later decide whether licensed Stitch artwork may be assigned to specific published stories and whether the unsupported mobile navigation destinations should become features. Neither decision changes the Stage 2.1 defaults above.

## User Stories

### P1: Browse stories in the Stitch visual system ⭐ MVP

**User Story**: As a parent and child, I want the catalog to follow the supplied day/night designs so that choosing a story feels calm and recognizable across desktop and mobile.

**Why P1**: The catalog is the main Stage 2 entry point and is the UI mismatch the user asked to fix.

**Acceptance Criteria**:

1. WHEN the catalog loads THEN the system SHALL render the Stitch composition's brand header, centered welcome area, filter chips, featured story card, and supporting story cards using the current catalog response.
2. WHEN the viewport width is below 768 CSS pixels THEN the system SHALL render a single-column mobile composition with controls reachable without horizontal page overflow.
3. WHEN the viewport width is at least 768 CSS pixels THEN the system SHALL render a centered desktop editorial composition around 672 CSS pixels, with the wider viewport reserved for ambient layers and the floating dock.
4. WHEN a category filter is selected THEN the system SHALL request and render matching stories using the existing API query behavior.
5. IF the catalog is empty or fails to load THEN the system SHALL retain the current localized empty/error message and retry/clear-filter actions within the redesigned theme.

**Independent Test**: Open the live catalog at 390 × 844 and 1280 × 800, capture the full page and viewport, measure the editorial column and overflow, select a category, and observe the matching real API response.

### P1: Switch between day and night appearances ⭐ MVP

**User Story**: As an adult or child, I want to choose the day or night appearance so that the interface suits the listening moment.

**Why P1**: The user supplied paired day/night references for both target form factors.

**Acceptance Criteria**:

1. WHEN the user selects the day appearance control THEN the system SHALL apply the day palette and day artwork treatment to the current screen and subsequent screens.
2. WHEN the user selects the night appearance control THEN the system SHALL apply the night palette and night artwork treatment to the current screen and subsequent screens.
3. WHILE either appearance is active THEN the system SHALL expose the selected appearance through an accessible selected state and localized accessible name.
4. The system SHALL use Plus Jakarta Sans for mobile headings and action labels, and Nunito Sans for mobile body copy and the search field. On desktop, the selected editorial heading and search field SHALL use Quicksand and the selected editorial body copy SHALL use Lora, as recorded in `reference-audit.md`; other roles retain the shared type scale.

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

## Reopened Fidelity Requirements

### P1: Match the four Stitch compositions

**User Story**: As a listener, I want the catalog to preserve the supplied desktop and mobile compositions so that the page feels like the selected Stitch design in either appearance.

**Acceptance Criteria**:

1. **UI21-08** — WHEN the catalog is viewed at 1280 CSS pixels THEN the system SHALL center the editorial content in an approximately 672px column while allowing the background and floating dock to use the wider viewport; WHEN viewed at 390 CSS pixels THEN it SHALL use the compact header, prompt, horizontally reachable chips, illustrated feature, dock, and supported navigation without horizontal overflow or hidden controls. Day and night variants SHALL be compared against all four full-page reference exports. The exact frame and spacing inventory is in `reference-audit.md`.
2. **UI21-09** — WHILE the catalog is visible on desktop web THEN the system SHALL render the reference's layered star field, soft glows, glass surfaces, story-art float, active soundwave pulse, and pointer-only cursor effects. WHILE shown on touch/native devices THEN it SHALL provide a lighter star/glow treatment without a custom cursor. IF reduced motion is requested or the page is hidden THEN continuous motion SHALL stop or resolve to a stable frame.
3. **UI21-10** — WHEN an approved local image is available for the displayed story THEN the system SHALL use it in the reference artwork frame and thumbnail; OTHERWISE it SHALL render a branded, original fallback at the same aspect ratio. The header SHALL use the supplied logo treatment. Story-specific art SHALL not imply rights or metadata absent from the catalog record.

**Independent Test**: Inspect full-page day/night screenshots at 1280px and 390px against the four archived exports; inspect computed column/frame bounds, layered surfaces and two frames of each moving element; emulate reduced motion and touch to verify fallbacks.

### P1: Search the existing catalog from the Stitch capsule

**User Story**: As a parent, I want to enter words into the prominent capsule and find existing stories without losing my current filters.

**Acceptance Criteria**:

4. **UI21-11** — WHEN text is submitted by Enter or the visible submit control THEN the system SHALL send a trimmed, bounded `q` query to `GET /api/v1/stories`, combined with active category filters and page 1; WHEN filters change THEN the current query SHALL remain active. The Catalog API SHALL search only eligible published story title/synopsis data and return its normal paginated contract. The catalog SHALL request seven results (one featured plus at most six supporting stories) and SHALL not render pagination controls. IF the query has no matches or fails THEN the screen SHALL show its localized empty or error/retry state. A microphone icon SHALL have no actionable role until voice input is implemented; no prototype-generated story or fabricated result may appear.

**Independent Test**: Submit a matching and unmatched term on the live backend, combine a term with a category, confirm the first seven newest results and absence of pagination controls, use keyboard submission, retry a controlled failure, and inspect the resulting requests and accessibility tree.

### P1: Keep the Stitch playback and navigation affordances functional

**User Story**: As a listener, I want the floating controls to look and behave like part of the reference while keeping my actual playback state.

**Acceptance Criteria**:

5. **UI21-12** — WHEN a featured real story exists but playback has not started THEN the floating dock SHALL show its identity and a paused preview without starting audio; WHEN playback starts THEN its art, progress, timer, play/pause, and supported seek controls SHALL reflect the single app-level playback owner. The dock SHALL remain anchored above the safe area and mobile navigation, without covering story or form controls. IF the catalog is empty THEN it SHALL show no fabricated story or preview.
6. **UI21-13** — WHEN the mobile navigation is rendered THEN every actionable item SHALL lead to a supported route or change the current appearance. Unavailable Stitch destinations SHALL not be exposed as working features or dead links. Forward and back navigation SHALL preserve filters, query, theme, and playback position.
7. **UI21-14** — WHILE interactive effects or glass layers are present THEN the system SHALL retain readable contrast, named controls, visible keyboard focus, minimum 44px touch targets, and a stable layout under reduced motion. The revised implementation SHALL pass live Playwright MCP checks at 390×844 and 1280×800, including full-page captures, relevant interactions, console errors, failed requests, and actual search/media API behavior; backend search behavior SHALL pass unit and integration tests.

**Independent Test**: Navigate catalog → detail → player → catalog, use every supported mobile nav and dock action, exercise seek and pause against real HTTP media, then inspect focus, bounding boxes, errors, and reduced-motion state.

## Second Stitch Review: Nine Visual and Behavior Adjustments

These requirements supersede the corresponding earlier visual details. The four archived HTML and JPEG exports remain the reference. The linked Stitch pages are inaccessible in the current environment; their exported content is available under `references/`.

1. **UI21-15** — WHEN the catalog header renders THEN its logo SHALL be a locally bundled drawing of the mother-and-children house/heart mark shown by Stitch, with an accessible brand name and no runtime dependency on the Stitch image URL. IF the exact exported raster is unavailable THEN an original vector recreation SHALL remain local and documented for replacement when the approved asset is supplied.
2. **UI21-16** — WHEN day or night controls render in the catalog header THEN each SHALL show a sun or moon icon inside a transparent, bordered button; selection SHALL change the icon/text emphasis rather than fill the button background. The selected accessible radio state SHALL still follow the active appearance.
3. **UI21-17** — WHILE the header renders THEN it SHALL omit the top adult-account button. The existing login flow SHALL remain available through a supported route outside that header, including the mobile navigation.
4. **UI21-18** — WHEN the welcome eyebrow “Encontre uma história” renders THEN it SHALL use the same transparent bordered pill treatment as the day/night controls, with readable text in both themes.
5. **UI21-19** — WHEN the search capsule renders THEN a decorative microphone SHALL appear in a bright yellow rounded-square gradient on the left, with no second microphone on the right. The actionable magnifier SHALL remain on the right with a light surface and accent-colored icon; Enter and button submission SHALL keep real catalog search behavior. The microphone SHALL have no button role.
6. **UI21-20** — WHEN category chips render below search THEN they SHALL share the transparent, bordered pill treatment of the appearance controls; selection SHALL change border/text emphasis rather than use a filled background. Their API filter behavior and accessible pressed state SHALL remain intact.
7. **UI21-21** — WHEN a featured story renders THEN its image and copy SHALL be inset from the frame border by visible padding at mobile and desktop widths, without clipping the original fallback or an approved image.
8. **UI21-22** — WHEN the floating dock renders THEN it SHALL be shorter, place the progress track above its content with a white-to-yellow fill, show the thumbnail with story title beneath it, group back/play-pause/forward beside the title, and place an icon-only appearance toggle at the right. The toggle SHALL change the same app-level appearance; playback, seeking, preview, focus, accessibility, and safe-area clearance SHALL remain functional.
9. **UI21-23** — WHEN the supporting-story section renders THEN “Mais histórias pra descobrir” SHALL be centered in the same transparent bordered pill style. The catalog SHALL show only the six most recent eligible supporting stories after the featured story, as returned by the existing publication-date ordering, and SHALL render no pagination controls.

**Independent Test:** Compare day/night Expo web at 390×844 and 1280×800 with the local Stitch exports. Inspect computed border/background and gradient styles, exercise each theme control, Enter/button search, category filters, dock controls and appearance toggle, and inspect API query `page=1&pageSize=7` with no pagination controls. Confirm the seven returned stories are the newest eligible published items and there is no browser overflow or unexpected console/network failure.

## Edge Cases

- IF the story list is empty THEN the page shows the localized empty state without a fabricated featured story or dock.
- IF no playback has been selected but the catalog has a real featured story THEN the dock may show a paused preview and SHALL not request media or claim playback.
- IF no story is eligible THEN the player dock is absent and no playback claim is shown.
- IF story artwork is absent THEN an original local placeholder illustration fills the same artwork frame.
- IF the viewport is narrow THEN filter chips remain reachable and the page does not exceed the viewport width.
- IF the user changes appearance while login or a story is open THEN the selected theme remains applied after returning to the catalog.
- IF reduced motion is requested THEN no starfield, floating art, cursor trail, or soundwave animation continues.
- IF search and category filters produce zero matches THEN the real empty state appears and clearing the query or filters is possible.

## Search Query Semantics

The optional public `q` parameter is a single string. The API trims its ends, collapses internal whitespace, and limits the normalized value to 100 Unicode code points. An omitted or blank value means no text filter. A repeated parameter, control character, or normalized value above the limit returns the existing `400 VALIDATION_ERROR` response. Matching is case-insensitive across published story titles and synopses. Text and category filters compose before eligibility checks and pagination; the response shape and ordering stay unchanged.

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| UI21-01 | P1: Browse stories in Stitch visual system | T4, T11 | Reverified in T11 with live catalog and filter navigation |
| UI21-02 | P1: Browse stories in Stitch visual system | T4, T11 | Reverified in T11 at 390px without horizontal overflow |
| UI21-03 | P1: Switch between day/night appearances | T2–T7 | Verified |
| UI21-04 | P1: Switch between day/night appearances | T1, T3, T18 | Mobile and desktop role-specific fonts measured in T18; independent PASS |
| UI21-05 | P1: Keep playback available while browsing | T6–T7, T16 | Reverified in T16 with paused preview, real playback, seek, and route continuity |
| UI21-06 | P1: Keep playback available while browsing | T7, T16 | Reverified in T16 with live media and single playback owner |
| UI21-07 | P2: Preserve adult and accessibility flows | T4–T10, T17 | Reverified in T17 with mobile nav, real 401 login, focus and control bounds |
| UI21-08 | P1: Match four compositions | T11, T17 | Four revised capture pairs reviewed in T17; approved story art remains unavailable |
| UI21-09 | P1: Match four compositions | T12, T15 | Ambient, pointer, artwork float, and active wave verified; independent PASS |
| UI21-10 | P1: Match four compositions | T15, T18 | Original fallback and controlled approved-image fixture verified in T18; independent PASS |
| UI21-11 | P1: Search existing catalog | T13, T14, T21 | API search and seven-result display cap verified without pagination; independent PASS for web |
| UI21-12 | P1: Playback and navigation | T16 | T16 preview and floating dock verified; independent PASS |
| UI21-13 | P1: Playback and navigation | T17 | Supported mobile actions and route state verified in T17 |
| UI21-14 | P1: Playback and navigation | T11–T18 | Web matrix and repository gates passed; independent PASS for web, native runtime pending separately |
| UI21-15 | Second Stitch review: logo | T23 | Supplied day/night drawings bundled and checked at both widths; independent PASS for web |
| UI21-16 | Second Stitch review: appearance controls | T19 | Live day/night controls and accessible state verified; independent PASS for web |
| UI21-17 | Second Stitch review: adult entry | T19 | Top control removed; mobile nav and approved desktop footer entry verified; independent PASS for web |
| UI21-18 | Second Stitch review: eyebrow | T19 | Transparent bordered pill verified; independent PASS for web |
| UI21-19 | Second Stitch review: search icons | T20 | Left gradient microphone and right named magnifier verified with real search; independent PASS for web |
| UI21-20 | Second Stitch review: category pills | T20 | Transparent selected/unselected chips and real filter verified; independent PASS for web |
| UI21-21 | Second Stitch review: featured padding | T21 | 13px inset measured at both widths; independent PASS for web |
| UI21-22 | Second Stitch review: playback dock | T22 | Compact dock, real media, shared appearance and route continuity verified; independent PASS for web |
| UI21-23 | Second Stitch review: recent stories | T21 | Newest six supporting cards and no pagination verified; independent PASS for web |

**Coverage:** 23 total, 23 mapped to execution tasks, 0 unmapped. The first 14 have a prior independent PASS in [validation-first-review-pass.md](./validation-first-review-pass.md); UI21-11's display behavior and UI21-15 through UI21-23 have a new web PASS in [validation.md](./validation.md). Native development-build verification remains separate.

## Success Criteria

- [x] All four Stitch references have corresponding Playwright MCP captures at desktop and mobile sizes in day and night themes.
- [x] The real catalog/filter/detail/audio flow works through the redesigned UI.
- [x] No unexpected browser console errors or failed requests occur in the verified flows; controlled rejection tests are identified in the validation record.
- [x] Four revised full-page compositions meet the measurable reference audit, including stars, glow, search, artwork, motion, dock, and mobile layout. Original fallback art and supported-only navigation are the documented prototype differences.
- [x] Search uses the real published catalog and keeps filters, pagination, and empty/error behavior.
- [x] Reduced-motion, pointer/touch, keyboard, media, and navigation behavior pass the revised Expo web verification matrix; native development-build checks remain outside this web verdict.
- [x] The first revised requirements received an independent PASS, archived in `validation-first-review-pass.md`.
- [ ] The nine requested follow-up adjustments pass live Playwright MCP checks and a new independent Verifier.
