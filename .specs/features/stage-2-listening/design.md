# Stage 2 Web Catalog and Listening Design

**Specification:** [spec.md](./spec.md). **Context:** [context.md](./context.md).
**Status:** Web implementation and integrated browser acceptance evidence exist; independent re-verification follows T20. Native runtime and real-content user testing have separate gates.

## Chosen Architecture

Use one NestJS modular monolith with Catalog-owned Story and Category projections, Audio-owned track records and public streaming, and a local starter-import orchestrator that calls both domains through exported capabilities. Expo uses a typed REST boundary, one application-level playback owner, and platform audio adapters. The app's public catalog stays readable when an adult token expires.

| Viable approach | Trade-off | Decision |
| --- | --- | --- |
| Domain exports plus local import orchestrator | Explicit boundaries and no in-process HTTP; requires clear contracts for publication readiness | **Chosen** |
| One importer accessing Story and AudioTrack Prisma tables directly | Fewer classes but violates domain write ownership and makes stage 4 publication fragile | Rejected |
| Separate catalog and audio services connected through HTTP | Additional local infrastructure and circular application calls for one MVP process | Rejected |

```mermaid
flowchart LR
  Mobile[Expo app] --> Api[Typed REST client]
  Api --> Catalog[Catalog public controllers]
  Api --> Audio[Audio public media controller]
  Api --> Auth[Auth login]
  Import[Local starter import command] --> Orchestrator[Import orchestrator]
  Orchestrator --> CatalogUse[Catalog draft and publication capability]
  Orchestrator --> AudioUse[Audio final-track import and readiness capability]
  CatalogUse --> CatalogRepo[Catalog repository]
  AudioUse --> AudioRepo[Audio repository]
  AudioUse --> Storage[AudioStorage]
  Audio --> CatalogQuery[Catalog publication query]
  Audio --> AudioRepo
  Audio --> Storage
```

Catalog may reference a published final track ID on Story, but Audio alone creates/updates AudioTrack. The import orchestrator checks Audio readiness before asking Catalog to publish; Catalog's public queries use this recorded, immutable publication selection. The public Audio endpoint asks Catalog whether that exact track ID is selected by a PUBLISHED story and then checks AudioTrack `FINAL` and `VALID`. Later track invalidation must unpublish through an orchestrated operation before changing the selected track; stage 2 does not mutate a published track in place. This keeps module dependencies acyclic: Audio can depend on a Catalog visibility query, while Catalog does not depend on Audio. Stage 4 can reuse the same publication readiness contract. A `PUBLISHED` status alone never makes an arbitrary track public.

## Code Reuse and Research

| Existing component | Reuse |
| --- | --- |
| `apps/backend/src/auth` | Login API, actor type, and role checks for import authorization where applicable. |
| `apps/backend/src/catalog/domain/access/catalog-access-policy.ts` | Owner/admin policy for new Catalog write capabilities. |
| `apps/backend/src/catalog/seeding` | Repeatable category vocabulary and seed conventions. |
| `apps/backend/src/storage/audio-storage.ts` | Stream and stat media without exposing local paths. |
| `apps/backend/src/bootstrap` | `/api/v1`, OpenAPI, stable errors, and request validation. |
| `apps/backend/prisma/schema.prisma` | Existing Story, Category, AudioTrack, status, and validation enums. |
| `packages/contracts` | Transport-only request/response types. |
| `apps/mobile/src/locales/pt-BR.ts` | Localized user copy separate from application logic. |

Research sources: [Expo audio background playback](https://docs.expo.dev/versions/latest/sdk/audio/) documents the config plugin, audio mode, and Android lock-screen control requirement; [Expo secure storage guidance](https://docs.expo.dev/guides/authentication/) notes that SecureStore has no web equivalent; [HTTP Range reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Range) documents 206 and 416 behavior. Verify APIs against the installed Expo 57 package before coding because current documentation can change.

## UX Audience and Responsibilities

**Confirmed audience:** ages 3–6, accompanied by an adult, with recognition of pictures and spoken content preferred over reading. The age range and accompanied use were confirmed by the user on September 28, 2026.

| Action | Child-facing path | Adult path |
| --- | --- | --- |
| Enter account | No child account entry | Sign in with provisioned adult account. |
| Discover | Browse illustrated published cards; tap one card | Review title, synopsis, duration, author, source credit, and category labels; choose filters. |
| Start playback | Large, labeled play action available with the adult present | Confirm a story and start or resume playback. |
| Control listening | Large play/pause and 15-second skip buttons; dark low-stimulus screen | Seek and respond to errors; navigate back to catalog. |
| Manage catalog/content | No write controls | Stage 2 has no editor UI; local import is an operator command. |

```mermaid
flowchart LR
  A[Adult login or public entry] --> B[Catalog]
  B --> C[Story detail]
  C --> D[Night player]
  D --> C
  C --> B
  D --> B
  B --> E[Adult account entry]
  E --> B
```

Catalog/detail/player are public listening routes. The adult account entry is clearly labeled and does not imply an absent biometric or PIN barrier. The child path never advertises editing, import, or publication.

| Screen | Loading | Empty or missing | Error and recovery |
| --- | --- | --- | --- |
| Adult login | Disable duplicate submission and announce progress | Empty credentials stay on the form with validation | Keep entered email and offer another sign-in attempt |
| Catalog | Announce catalog loading | Show no matching stories and a clear-filters action | Preserve filters and page; offer retry |
| Story detail | Announce story loading | Show a neutral missing-story message | Offer retry and back to the same catalog state |
| Night player | Show media loading without a playing claim | Unknown duration is labeled and percentage seek is disabled | Show a recoverable playback error and an explicit retry action |

## Stitch Adaptation and Visual System

The requested source is a **desktop** composition at 2560 × 2048. It contains a centered bedtime headline, featured story card with art and metadata, and a bottom floating dock. Adapt these relationships to portrait phones; do not copy the desktop dimensions or source prototype's fixed layout. The source HTML also contains free-text/voice generation, ambient rain, 15/30/45-minute timer, a blackout overlay, and unsupported audio-frequency claims; none are mapped to stage 2 controls.

| Token / element | Discovery and detail | Night player |
| --- | --- | --- |
| Background | Warm cream `#FAF7F2` from project theme | Midnight `#0A0F1D`; deeper surface `#070A14` |
| Primary text | Midnight blue `#243E63` | Mist `#E2E8F0` |
| Accent | Apricot `#E88D67` from project theme | Starlight `#F3C969` for active playback and focus |
| Typography | Plus Jakarta Sans headings, Nunito Sans body, with system fallback | Plus Jakarta Sans controls/headings; body remains readable at 16 px equivalent |
| Illustration | Licensed or original soft watercolor style; descriptive alternative text | One restrained story artwork; no animated stars required |
| Shapes | Rounded cards, pill filters, clear button boundaries | Rounded player panel and large circular play/pause action |
| Icons | Simple play, pause, back, forward, filter, account; always paired with accessible names | Same icon vocabulary and labels |

Design targets: 44 × 44 logical-pixel minimum interactive areas, visible keyboard focus on web, screen-reader labels, readable text contrast checked against rendered surfaces, and no meaning conveyed by color alone. Use responsive breakpoints by available width rather than relying on a desktop mockup: one column on portrait phones; two-column card/details layouts on wider screens. Night mode reduces bright visual area but makes no claim about physical blue-light emissions. Favor static decoration to avoid stimulation and battery cost.

### Wireframe: Adult Login

```text
+--------------------------------------------------+
| Product mark                          Browse      |
|                                                  |
| Welcome back                                     |
| Email [_____________________________________]    |
| Password [__________________________________]    |
| [ Sign in ]                                      |
| Error: clear text + retry; no credential detail  |
+--------------------------------------------------+
```

Loading disables duplicate submission and exposes progress text. Invalid input stays on the form. A public browse link allows catalog access without credentials. Adult account creation remains the documented local command.

### Wireframe: Catalog

```text
+--------------------------------------------------+
| Product mark                 Adult account        |
| Find a story                                     |
| Emotion [All v]  Time [All v]  Character [All v] |
| [Artwork] Story title   Duration  [Open]          |
| [Artwork] Story title   Duration  [Open]          |
| [Previous]  Page 1 of N  [Next]                  |
| Floating current-story control, if playing       |
+--------------------------------------------------+
```

Cards are recognizable by artwork and title. Loading uses a labeled status. An empty result shows “no matching stories” plus clear filters. A fetch failure shows retry and retains filters. On a small screen, filters stack or scroll accessibly without hiding category names.

### Wireframe: Story Detail

```text
+--------------------------------------------------+
| [Back to catalog]                                |
| [Artwork] Title                                  |
| Duration · category labels                       |
| Synopsis                                         |
| Author · source / rights credit                  |
| [ Listen to this story ]                         |
+--------------------------------------------------+
```

Loading, missing story, and request failure have separate messages. Back preserves catalog filters and page. The play action opens the player without creating a second playback instance.

### Wireframe: Night Player

```text
+--------------------------------------------------+
| [Back]                       Story title          |
|                                                  |
|          [Restrained story artwork]              |
|          Story title / author                    |
|                                                  |
|     Elapsed --[seek bar]-- Total                 |
|       [Back 15s] [Play/Pause] [Ahead 15s]        |
|     Playback status or recoverable error         |
+--------------------------------------------------+
```

The central play/pause is the primary visual action; skip and seek remain fully labeled. Unknown duration disables percentage seek and announces it. Loading and connection failure are visible states. Returning to detail/catalog keeps the same track active through the app-level player owner. On web, a compact dock may appear on catalog/detail; on mobile it respects safe areas and never covers essential controls.

## Components and Interfaces

| Component | Location | Interface / responsibility |
| --- | --- | --- |
| Catalog query service | `apps/backend/src/catalog` | `listPublished(query)`, `getPublished(id)`, `listPublicCategories()`; only Catalog-owned tables and the selected publication record written after orchestrated Audio readiness. |
| Catalog import capability | `apps/backend/src/catalog` | Upsert manifest-owned Story/categories and select published final track after readiness result. |
| Audio import/readiness capability | `apps/backend/src/audio` | Validate and store final media; upsert manifest-owned AudioTrack; report validated metadata. |
| Import orchestrator | `apps/backend/src/import` | For each manifest item: validate rights fields, import media through Audio, link/publish through Catalog, report sanitized per-item outcome. |
| Media controller/service | `apps/backend/src/audio` | GET/HEAD public content; single-range parser; stream via AudioStorage after Catalog visibility query. |
| Transport contracts | `packages/contracts/src` | Public category, story list/detail, pagination, and error types; no Prisma exports. |
| Typed API client | `apps/mobile/src/services` | Base URL from public configuration; typed reads/login; handles HTTP failures. |
| Credential adapter | `apps/mobile/src/features/auth` | Native SecureStore and web in-memory token strategy. |
| Catalog/detail screens | `apps/mobile/src/features/catalog` | Public stateful discovery and detail with preserved filters. |
| Player owner/adapters | `apps/mobile/src/features/player` | One authoritative playback state; native expo-audio adapter and web adapter with matching controls. |
| Theme/translation | `apps/mobile/src/theme`, `apps/mobile/src/locales` | Shared tokens and localized copy; technical names remain English. |

## Data and API Decisions

Add nullable `import_key`, `published_track_id`, `published_at`, `reviewed_by_id`, and `reviewed_at` to `stories`, plus nullable `import_key` to `audio_tracks`, through a versioned migration. Import keys are unique within each table and absent for user-created rows. A Story can be public only with `status=PUBLISHED`, a selected track ID, recorded editorial review by an authenticated ADMIN, a rights/source record, `FINAL`/`VALID` audio metadata, and a stored file. The import manifest uses stable English `importId` values so reruns preserve public IDs. Do not infer storage keys from client input; AudioStorage generates keys. Only imported starter items may be updated by the local import command; the command does not overwrite user-created stories.

The orchestrator validates the manifest and ADMIN actor, upserts a private Catalog draft, asks Audio to validate/store an AudioTrack for that Story ID, then asks Catalog to select/publish it after checking Audio readiness and the review record. A failure before the last step leaves the Story private. On retry, each domain locates its own row by `import_key` and verifies the source checksum before writing new bytes; changing a published item requires another review. The command accepts a masked admin credential or a documented local authenticated actor flow and never accepts an unchecked role flag. The importer's command output includes manifest IDs and sanitized outcomes only.

The synthetic manifest stays private on normal import. An explicit `--development-preview` run in a local `NODE_ENV=development` environment authenticates an ADMIN and records the preview review. Public queries include `DEVELOPMENT_ONLY` rows only when `NODE_ENV` is not production and `STORY_DEVELOPMENT_PREVIEW_CATALOG=true`. This local preview supplies real API responses for browser verification and supports the technical web milestone. It does not satisfy real-content user testing or production publication approval. Real stories and audio will enter during user-test preparation with item-level origin, rights, credits, editorial review, and valid final media; artwork may use the existing placeholder until authorized art is supplied.

`GET /api/v1/stories`: `page` starts at 1, `pageSize` defaults to 12 and is 1–50; one slug per category dimension; order by `publishedAt DESC, id ASC`; response `{ items, page, pageSize, total }`. A filter value not in the category table gives an empty result; malformed input gives 400. `GET /api/v1/stories/:id` uses UUID path IDs. Category response groups categories by English dimension keys. Only transport DTOs enter `packages/contracts`.

Media supports full GET/HEAD and one `bytes=start-end`, `bytes=start-`, or `bytes=-suffix` request. No multipart ranges. Send `Cache-Control` appropriate to immutable selected media, `Content-Type`, `Content-Length`, `Accept-Ranges`, and `Content-Range` for 206/416. Extend the `AudioStorage` interface and local adapter with bounded range reads, so the Audio service never reaches into filesystem paths or buffers a complete file. Missing storage bytes fail closed and do not expose storage keys. Public media IDs are opaque UUIDs, never paths.

Use `expo-audio` after confirming the installed Expo 57 API. Background playback and lock-screen metadata/controls are configured, but their runtime acceptance belongs to [stage-2-native-listening](../stage-2-native-listening/spec.md) when development builds are available. Disable microphone/recording permissions. Web runs an explicit browser adapter for compatible playback, and its browser result does not count as native proof. On interruption or headphone disconnect, pause and require a user resume unless platform behavior forces a stronger policy; record the observed native behavior separately. Replace the current track in the same player owner instead of mounting a new player per screen.

## Verification and Risks & Concerns

| Concern | Mitigation / evidence gate |
| --- | --- |
| No rights-cleared starter media or artwork is currently in the repository | Use synthetic fixtures for deterministic web acceptance. Add real stories and audio with source/rights credits during user-test preparation; keep production publication approval separate. |
| Existing Story has no selected published track field | Add the migration before public queries; test that unselected/private tracks never stream. |
| Existing AudioStorage is private-only infrastructure | Add an Audio-owned visibility gate and Range integration tests; never make raw storage keys routable. |
| Expo app is a single scaffold screen and has no navigation/player or mobile test harness | Build feature modules incrementally; use a real Expo web + API Playwright MCP session for each frontend task; validate native behavior separately. |
| SecureStore lacks a web equivalent | Native encrypted storage; web token lives in memory and is cleared on reload; public listening remains accessible. |
| The Stitch source uses compact text and tiny controls in a desktop viewport | Enforce mobile hit-area, contrast, focus, and responsive checks against rendered screens. |
| Native background playback can stop when controls or session mode are misconfigured | Defer the device proof to the native feature; do not infer it from web playback. |

No new project-level architecture decision supersedes `.specs/STATE.md`; that file currently has no active AD entry. The chosen design conforms to ROADMAP.md and AGENTS.md.
