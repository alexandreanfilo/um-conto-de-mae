# Stage 2 Web Catalog and Listening Specification

**Status:** Web implementation and T19 integrated acceptance evidence are committed. T20 closes the first Verifier's LISTEN-20 gap; independent re-verification remains pending. Native device proof and real-content user testing have separate gates.
**Scope source:** [ROADMAP.md](../../../ROADMAP.md), stage 2 and deliveries UX/UI, 04, and 05.
**Engineering rules:** [AGENTS.md](../../../AGENTS.md).
**Visual reference:** Stitch project `7311711338158675536`, screen `2f55da705c844e2e99d0caa0a352ede8` (desktop night sanctuary and floating player, consulted September 28, 2026).

## Problem Statement

The foundation supports adult authentication and private storage, but families need a complete path to find and listen to a story on the web. Stage 2 provides a safe catalog import path, a development-only preview collection, and a calm browser listening experience. Real stories and audio enter during user testing; device lock-screen behavior has a separate native acceptance track.

## Goals

- [ ] Document the target audience, adult and child responsibilities, navigation flows, four wireframes, and visual system before screen implementation.
- [ ] Import a repeatable starter catalog with rights/source checks and expose only eligible stories and their selected valid final audio; use synthetic preview items for local web acceptance.
- [ ] Complete login, discovery, story detail, and listening on Expo web against the real local API, including errors, navigation continuity, and one player.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Free-text or voice story generation, AI recommendations, microphone capture | The Stitch screen suggests these interactions, but roadmap stages 5 and 6 own generation and recording. |
| Sleep timer, ambient rain, claims about 432 Hz, physical blue-light reduction | The Stitch mockup contains these elements; they are not stage 2 requirements or supported product claims. |
| Public account registration, child profiles, biometric or PIN gate | Adult local provisioning exists; advanced parental controls belong to stage 7. |
| Upload, processing jobs, ElevenLabs, audio mixing | Stage 3 owns the pipeline. |
| Editorial publication endpoint, RSS, automated revalidation of later uploads | Stage 4 and delivery 08/09 own these workflows. Starter content is imported through a controlled local command. |
| Cloud hosting, listening history, favorites, offline download | Outside the local MVP stage 2 scope. |
| Android/iPhone runtime proof | [Stage 2 native listening](../stage-2-native-listening/spec.md) owns device builds, background playback, lock-screen controls, interruptions, and secure-storage runtime proof. |
| Real-content user testing and production collection approval | Histories and audio will be supplied during user-test preparation; source, rights, credits, editorial review, and final-media validation remain required before publication. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Primary audience | Children aged 3–6 with an adult present; low reading ability | The user selected this range and accompanied use on September 28, 2026. | Yes; user response |
| Roles in the listening session | Parent signs in, chooses or confirms the story, and manages adult actions; child may choose a recognizable card and use large play/pause controls | Keeps the session simple without claiming child authentication or a security gate. | No; proposed default |
| Public catalog access | Published catalog, story detail, and final media are readable without a token; login is needed for adult account entry, not for listening | Matches ROADMAP.md public-read contract and avoids blocking child listening on token expiry. | Yes; roadmap |
| Initial catalog size | Three to five short items when real rights-cleared assets are available; synthetic samples remain development fixtures | ROADMAP.md sets this target. The user confirmed on September 28, 2026 that no authorized assets were available and on September 29 that real stories and audio will be supplied during user testing. | Yes; user responses, public assets pending |
| Filter semantics | OR within one dimension, AND across dimensions; initial UI selects at most one category per dimension | Makes cross-dimension discovery predictable with the existing three category dimensions. | No; proposed default |
| Publication during import | A local import command requires an authenticated ADMIN, recorded editorial review and credits, and a validated final track before selecting/publishing a starter item; repeat import preserves identifiers and does not rewrite user-owned items | Delivers an initial public catalog without bypassing the repository's publication invariants. | No; proposed default |
| Delivery order | Complete the web experience first; defer Android and iPhone device proof to a separate native feature | The user chose this order on September 29, 2026 because development builds are unavailable. | Yes; user response |
| Stitch visual scope | Adapt the desktop dark palette, story card, and dock to responsive screens; remove generation, timer, ambient audio, and unsupported marketing claims | Uses the supplied reference without expanding the roadmap MVP. | No; proposed default |

**Open questions:** None unrecorded. Unconfirmed defaults above remain proposals for review.

## User Stories

### P1: Audience and interaction plan

**User Story:** As a family, we need separate, understandable child and adult paths so the first listening session is usable without advanced reading or adult controls in the child flow.

**Acceptance Criteria**:

1. The stage 2 UX plan SHALL state one primary age range, expected reading ability, whether use is accompanied, and who chooses, starts, and controls playback. (LISTEN-01)
2. The stage 2 UX plan SHALL include child and parent navigation flows plus wireframes for login, catalog, story detail, and player, each showing loading, empty, and error states where applicable. (LISTEN-02)
3. The stage 2 visual plan SHALL specify colors, typography, illustration treatment, icons, control sizes, accessible names, focus/contrast checks, and responsive behavior for mobile and web. (LISTEN-03)

**Independent Test:** Review the design document against the three criteria and trace every screen/state to a planned browser or native flow.

### P1: Safe starter catalog

**User Story:** As a parent, I want trustworthy story information and filters so I can choose suitable audio before handing over playback.

**Acceptance Criteria**:

4. WHEN the starter import runs twice with the same manifest THEN the system SHALL keep one Story, one selected FINAL AudioTrack, and the same public Story ID per manifest item. (LISTEN-04)
5. IF a manifest item lacks a required source, rights note, title, author, language, category, recorded editorial review, authorized ADMIN actor, or decodable final audio THEN the import SHALL leave that item unpublished and report a sanitized error. (LISTEN-05)
6. WHEN a client requests `GET /api/v1/categories` THEN the API SHALL return categories grouped by the existing `EMOTION`, `TIME_OF_DAY`, and `CLASSIC_CHARACTER` dimensions without unpublished-story data. (LISTEN-06)
7. WHEN a client requests `GET /api/v1/stories` with a valid page and dimension filters THEN the API SHALL return only published stories with a selected valid FINAL track, the matching total count, and order `publishedAt DESC, id ASC` with a default page size of 12. (LISTEN-07)
8. IF `page` is below 1, `pageSize` is outside 1–50, or a dimension filter is malformed THEN the API SHALL return HTTP 400 with `VALIDATION_ERROR`. (LISTEN-08)
9. WHEN a client requests `GET /api/v1/stories/:id` for a public story THEN the API SHALL return synopsis, author, categories, duration, source credit, and final media ID. (LISTEN-09)
10. IF a client requests an unpublished, archived, or unknown story THEN the API SHALL return HTTP 404 without indicating whether a private record exists. (LISTEN-10)

**Independent Test:** Reimport a controlled manifest and exercise the public endpoints against published and private fixtures.

### P1: Public final-media streaming

**User Story:** As a listener, I want the story audio to seek and play reliably without exposing drafts or source recordings.

**Acceptance Criteria**:

11. WHEN a client requests `GET` or `HEAD /api/v1/audio/:id/content` for the selected published FINAL track THEN the API SHALL return the stored media type, exact byte length, `Accept-Ranges: bytes`, and the correct body behavior for the method. (LISTEN-11)
12. WHEN a client requests a satisfiable single byte range for public final media THEN the API SHALL return HTTP 206 with the exact requested bytes and correct `Content-Range` and `Content-Length`. (LISTEN-12)
13. IF a client requests an unsatisfiable or multipart byte range for public final media THEN the API SHALL return HTTP 416 with `Content-Range: bytes */<full length>`. (LISTEN-13)
14. IF a requested track is raw, intermediate, unselected, unpublished, unknown, or missing from storage THEN the public media endpoint SHALL return HTTP 404 without a storage key or filesystem path. (LISTEN-14)

**Independent Test:** Stream a known fixture in full, with HEAD, with a valid range, and with an invalid range; attempt every private track type.

### P1: First listening experience

**User Story:** As a parent and child, we want a calm path from catalog to playback in the browser.

**Acceptance Criteria**:

15. WHEN an adult submits valid credentials in the Expo web login screen THEN the app SHALL open the catalog and keep the token in memory until the page reloads. (LISTEN-15)
16. IF login fails or the catalog request fails THEN the app SHALL show a localized, actionable error and allow retry without losing the current navigation context. (LISTEN-16)
17. WHEN a listener opens the catalog THEN the app SHALL show loading, an explicit empty result when no stories match, or cards for published stories; changing a dimension filter SHALL update the visible results. (LISTEN-17)
18. WHEN a listener opens a story card THEN the app SHALL show the selected story detail with credits and a route back to the same catalog filter state. (LISTEN-18)
19. WHEN a listener starts a selected story on Expo web THEN one authoritative player SHALL expose play/pause, 15-second skip back/forward, elapsed and total time, and seek while preserving playback across navigation. (LISTEN-19)
20. IF media loading, playback, seeking, or connectivity fails on Expo web THEN the player SHALL show a localized recoverable error and SHALL not display a false playing state. (LISTEN-20)
21. WHILE the Expo web player is visible in night mode the app SHALL provide accessible names and at least 44 × 44 CSS-pixel hit areas for play, pause, skip, seek, and back controls, with text and state labels that do not rely on color alone. (LISTEN-21)

**Independent Test:** Use Expo web with the real local API for login, catalog, detail, and playback. Controlled fixtures may supplement failure and long-media scenarios; the real API path must be exercised.

## Edge Cases

| Case | Spec-defined outcome |
| --- | --- |
| Empty catalog or filter result | Explicit empty message and a clear-filter action; no fabricated story card. |
| Expired adult token | Adult action requests return to login; public catalog and playback stay available. |
| Asset is unavailable at import | Item remains unpublished, and the import reports which manifest ID failed. |
| Import fails after draft creation | Draft stays private; retry resumes by stable import ID without creating a second Story or AudioTrack. |
| Range has multiple segments | Reject with HTTP 416; stage 2 supports one byte range only. |
| Duration unknown | Show an unknown-duration label and disable percentage seek until duration is known; playback remains possible. |
| Play another story | Replace the active track in the same player instance; old playback stops. |

## Implicit Requirement Dimensions

| Dimension | Resolution |
| --- | --- |
| Input validation and bounds | Pagination, category filters, manifest fields, and Range syntax are bounded in design and tested under LISTEN-05/08/13. |
| Failure and partial failure | Import leaves invalid items unpublished; API and player errors are explicit under LISTEN-05/16/20. |
| Idempotency and retry | Reimport preserves IDs under LISTEN-04; retries of reads/playback do not create writes. |
| Authentication and authorization | Public reads expose only published selected final media; login and adult action context remain separate. |
| Concurrency and ordering | Stable pagination and one active player under LISTEN-07/19. |
| Data lifecycle | Starter import updates its own manifest IDs; deletion and editorial archival remain later work. |
| Observability | Import reports item IDs and sanitized failures; API uses existing stable error boundary. |
| External dependencies | The media is local; no paid provider is used in stage 2. |
| State transitions | Import moves eligible starter items to PUBLISHED only after validation; playback exposes truthful loading/playing/error states. |

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| LISTEN-01 | Audience and interaction plan | UX/UI | Documented in T1 |
| LISTEN-02 | Audience and interaction plan | UX/UI | Documented in T1 |
| LISTEN-03 | Audience and interaction plan | UX/UI | Documented in T1 |
| LISTEN-04 | Safe starter catalog | Catalog | Stable IDs in T4–T6; repeatable local orchestration and retry in T7; T19 repeated the development-preview import with the same three IDs and count |
| LISTEN-05 | Safe starter catalog | Catalog | Validation, Audio decode, ADMIN review, sanitized failures, and private partial import in T4–T7; T19 preview import used an authenticated ADMIN and valid synthetic media |
| LISTEN-06 | Safe starter catalog | Catalog | Contract in T2; grouped public route, empty response, failure mapping, and OpenAPI in T8 |
| LISTEN-07 | Safe starter catalog | Catalog | Contract in T2, schema in T3, publication in T6, filtered valid FINAL list and stable pagination in T9; T19 real preview API returned only imported selected FINAL stories and matching filtered results |
| LISTEN-08 | Safe starter catalog | Catalog | Page, pageSize, and dimension validation with HTTP 400 in T9 |
| LISTEN-09 | Safe starter catalog | Catalog | Contract in T2; credits, categories, duration, and selected media detail in T10 |
| LISTEN-10 | Safe starter catalog | Catalog | Uniform 404 for drafts, archives, invalid selected media, and unknown IDs in T10 |
| LISTEN-11 | Public final-media streaming | Media | Selected-track schema in T3; exact full GET/HEAD headers and bytes in T11 |
| LISTEN-12 | Public final-media streaming | Media | Bounded single-range 206 responses and byte-exact storage reads in T11 |
| LISTEN-13 | Public final-media streaming | Media | Unsatisfiable and multipart 416 with total-size header in T11 |
| LISTEN-14 | Public final-media streaming | Media | Audio import failures private in T5; selected-public FINAL gate, missing-byte and private denials in T11 |
| LISTEN-15 | First listening experience | App | Typed login boundary in T12; real Expo web login and in-memory session in T13 |
| LISTEN-16 | First listening experience | App | Real category-request failure and retry in T12; login failure and retry in T13; catalog error and retry in T14 |
| LISTEN-17 | First listening experience | App | Category load and retry in T12; real published story list, filters, loading, empty, failure/retry, and controlled pagination in T14 |
| LISTEN-18 | First listening experience | App | Typed story-detail boundary in T12; real detail, credits, listen route, and preserved catalog filter in T15 |
| LISTEN-19 | First listening experience | App | T16 Expo web: one app-level player, real media playback, controlled 30-second fixture for pause, seek, skips, navigation continuity, and story replacement |
| LISTEN-20 | First listening experience | App | T16 media abort and retry; T20 Expo web controlled play rejection and seek setter failure each showed localized error, no false playing state, and recovery against real HTTP 206 media |
| LISTEN-21 | First listening experience | App | T14 catalog and T16 night-player controls have accessible names and at least 44-pixel targets on Expo web |

**Coverage:** 21 web criteria, 21 mapped to planned tasks, 0 unmapped. Native criteria moved to [stage-2-native-listening](../stage-2-native-listening/spec.md).

## Success Criteria

- [ ] An approved UX/UI plan covers both audiences, all four screens, and the requested Stitch adaptation before app implementation.
- [ ] The starter import is repeatable with development fixtures, rejects incomplete rights/source or invalid media, and exposes only eligible selected final tracks in the local preview.
- [ ] Expo web completes the real login-to-listening flow through the backend, verified with Playwright MCP.
- [ ] The independent Verifier confirms the 21 web criteria and the feature completion gate passes for this web scope.

Real stories and audio supplied for user testing require a separate content review before publication. Android and iPhone device behavior is accepted under the native feature, not this web completion gate.
