# Application architecture and engineering rules

## Scope and authority

- These rules apply to the entire repository and to every new or modified implementation.
- Read `ROADMAP.md` as the single planning document for product scope, delivery order, and acceptance criteria.
- This file defines implementation constraints. English naming and mandatory testing requirements take precedence over conflicting examples or omissions in that planning document.
- Keep architectural decisions explicit and document material changes in `docs/decisions/`. Do not silently replace required technologies or expand the MVP scope.

## English-only code

- All application code must use English exclusively: directory and file names, identifiers, classes, functions, variables, types, interfaces, DTOs, enum members, constants, routes, API fields, database tables and columns, migrations, configuration keys, comments, documentation strings, logs, error messages, and test descriptions.
- Scripts, fixtures, seed structure, and generated application contracts must follow the same rule. Do not copy non-English technical names from planning documents into the implementation.
- Use consistent domain vocabulary: `Story`, `Category`, `AudioTrack`, `AudioJob`, `UserProfile`, `Publication`, and `Feed`. Database names include `stories`, `categories`, `audio_tracks`, `audio_jobs`, and `user_profiles`.
- Category dimensions are `EMOTION`, `TIME_OF_DAY`, and `CLASSIC_CHARACTER`. Do not introduce translated aliases for the same concept.
- Keep localized product copy in dedicated translation resources and story content in content assets or persisted data, separate from application logic. Resource keys and code remain English; never hardcode Portuguese text in source code.

## Repository and runtime architecture

- Use a TypeScript monorepo with pnpm Workspaces and Turborepo.
- Keep the NestJS backend in `apps/backend`, the React Native Expo application in `apps/mobile`, and transport contracts in `packages/contracts`.
- Run PostgreSQL and the backend through Docker Compose for the local MVP. The backend image must include FFmpeg and ffprobe. Run Expo tooling on the host.
- Keep database data and audio files in persistent Docker volumes. Validate environment configuration at startup and document required variables in `.env.example` without real credentials.
- Use REST under `/api/v1` and maintain OpenAPI contracts. Do not introduce GraphQL, additional infrastructure, or cloud dependencies without a documented product or architectural need.
- Share only transport types, schemas, or generated clients with the frontend. Never expose Prisma models, NestJS providers, server configuration, or provider credentials through shared packages.

## Domain ownership and interactions

| Module | Owns | Public capabilities |
| --- | --- | --- |
| `AuthModule` | Adult identity, credentials, authentication, roles | Authenticate users and expose authenticated actor information. |
| `CatalogModule` | Stories, categories, editorial metadata, publication state | Query the catalog and enforce story ownership and publication rules. |
| `AudioModule` | Audio tracks, processing jobs, media validation, mixing | Submit jobs, query progress, and expose validated track metadata. |
| `StorageModule` | File storage adapters and storage keys | Read, write, stream, and delete objects through the `AudioStorage` interface. |
| `RssModule` | Feed rendering | Read published catalog projections and render RSS. |
| `DatabaseModule` | Prisma connection lifecycle and technical database access | Provide database infrastructure to domain-owned repositories. |

- Organize each module around its own controllers, application services, domain rules, and infrastructure adapters. Introduce abstractions where they isolate a real boundary; avoid empty layers.
- Controllers handle transport concerns: request validation, authenticated actor extraction, response mapping, and status codes. Business rules belong in application services or domain objects.
- Each domain owns writes to its entities. Do not query or mutate another domain's tables directly, even when the same Prisma connection can access them.
- Expose explicit application services, query interfaces, or injection tokens through NestJS module exports. Do not import another module's internal repositories or implementation files.
- Cross-domain workflows belong in an application orchestrator that depends on the participating modules. For example, publication checks audio readiness through an Audio query interface and changes publication state through Catalog capabilities.
- Keep dependencies acyclic. Do not use `forwardRef` to hide an ownership or orchestration problem.
- Use in-process service contracts for synchronous interactions within the backend; do not make HTTP calls to the same application to cross module boundaries.
- Persist long-running processing as jobs with explicit states. If domain events are introduced, define their ownership, payload, delivery behavior, and idempotent consumers; do not depend on an in-memory event for durable work.
- Infrastructure dependencies point toward domain-defined interfaces. Keep ElevenLabs calls in dedicated provider services and FFmpeg execution behind a dedicated adapter.
- Map domain failures to stable English error codes at the API boundary. Do not leak provider responses, filesystem paths, stack traces, or secrets to clients.
- Enforce ownership and role checks in application use cases, including flows invoked by jobs or scripts. Authentication guards alone do not establish resource authorization.

## Persistence, audio, and publication invariants

- Manage PostgreSQL schema changes through versioned Prisma migrations. Keep seed operations repeatable and use English schema names from the first migration.
- Access audio files exclusively through `AudioStorage`. Resolve local storage against `STORAGE_LOCAL_PATH`; persist relative storage keys rather than absolute paths.
- Generate storage names internally, prevent path traversal, stream large files, and publish completed files atomically. Keep temporary files and failed outputs out of public access.
- Validate upload size, actual media type, metadata, duration, and decodability. Reuse media validation for uploads, imports, processed output, and publication.
- Use persistent, queryable audio jobs. Upload processing returns an accepted response and job identifier rather than keeping the request open for the entire pipeline.
- Define legal state transitions, timeouts, concurrency limits, restart recovery, and idempotency. Do not blindly retry paid external operations when their outcome is unknown.
- Apply background attenuation between `-20dB` and `-15dB`, defaulting to `volume=-18dB`. Prepare input levels, explicitly configure mixing normalization, preserve narration duration, and validate output peaks and decodability.
- Keep the roadmap-required `fluent-ffmpeg` implementation isolated. Verify compatibility before relying on it and document any revision to that dependency.
- A ready audio job does not automatically publish a story. Publication requires a validated final track, editorial review, source metadata, and an authorized actor.
- Expose only published stories and their published final tracks publicly. Raw, intermediate, and unpublished files remain private.
- Serve playable media with correct content headers and HTTP Range support. Build RSS from published catalog projections with stable episode identifiers and valid media enclosures.

## Frontend architecture

- Organize the application by features such as `auth`, `catalog`, and `player`. Keep reusable presentation components separate from feature rules and API access.
- Use the typed API boundary for backend interactions. Do not access the database, filesystem storage, or ElevenLabs directly from the frontend.
- Keep one authoritative playback state and one active player across navigation. Represent loading, empty, error, and success states explicitly.
- Use accessible names and semantic controls so navigation is usable and can be tested reliably.
- Store credentials in platform-appropriate secure storage. Never put secrets in client bundles or `EXPO_PUBLIC_*` variables.
- Keep platform-specific audio behavior behind explicit adapters. Preserve a runnable Expo web target for browser validation of shared screens and navigation.

## Mandatory frontend verification with Playwright MCP

- Every frontend implementation or modification must be exercised using **Playwright MCP** before it is considered complete. This includes screens, navigation, components, styling, forms, state management, and frontend behavior affected by shared code changes.
- Start the relevant frontend and backend, open the running application through Playwright MCP, and interact with the affected user flows. Testing only a static mockup or reading source code does not satisfy this requirement.
- Verify entry into the affected screen, forward and back navigation, relevant controls, inputs and validation, observable state changes, and the resulting API behavior. Exercise loading, empty, and failure states where applicable.
- For visual or layout changes, inspect the rendered result at the affected viewport sizes. Check for browser console errors and unexpected failed requests, and fix regressions caused by the change.
- Exercise real backend integration for changed API interactions. Controlled fixtures or mocks may supplement failure-state checks, but must be identified and must not replace validation of the integration being delivered.
- Record the tested flows, environment, outcomes, and relevant evidence under `docs/validation/` or in the delivery report. Do not claim success from a screenshot alone; verify behavior through interaction and observable results.
- Playwright scripts, component tests, builds, and type checks supplement this requirement; they do not replace the actual Playwright MCP session.
- For React Native, use Playwright MCP against Expo web for browser-compatible flows. Additionally validate native-only features, including background playback, lock-screen controls, permissions, and interruptions, in a development build on the affected native platforms. Browser success does not establish native correctness.
- If Playwright MCP, the running application, or a required native environment is unavailable, state the blocker and the unverified scenarios explicitly. Continue independent work, but leave the required verification pending and do not report the affected feature as complete.

## Mandatory backend unit tests

- Every backend functionality must have unit tests. Add or update them with every new feature, behavior change, and bug fix; no functionality is complete without passing unit tests for its behavior.
- Cover application use cases, business rules, authorization, validation, state transitions, transformations, and error handling. Test custom controller, guard, interceptor, repository, and adapter behavior when present; framework boilerplate does not require meaningless tests.
- Cover successful outcomes, relevant invalid inputs, boundary conditions, access denial, and dependency failures. Bug fixes require a regression test that demonstrates the corrected behavior.
- Keep unit tests deterministic and isolated. Mock database, storage, network, clock, randomness, and process boundaries as needed. Unit tests must not require Docker, paid API calls, real credentials, or a live ElevenLabs service.
- Assert observable results, persisted intentions, and domain invariants. Avoid tests that only assert construction, repeat implementation details, or mock the very behavior under test.
- Keep test names and fixtures in English and place unit tests alongside their units as `*.spec.ts`, following a consistent repository convention.
- Add integration tests where correctness crosses real boundaries, including Prisma queries/migrations, storage, FFmpeg output, streaming, and provider contracts. Integration and end-to-end tests supplement rather than replace unit tests.
- Run affected unit suites for each backend change and the backend unit suite before final delivery. Report exact commands, outcomes, and any remaining failures; do not present skipped or unexecuted tests as passing.

## Completion checklist

- Domain ownership, dependency direction, and public contracts are respected.
- All new or modified code uses consistent English terminology.
- Every delivered backend functionality has passing unit tests; relevant integration checks pass.
- Every new or modified frontend flow has been exercised through Playwright MCP, with additional native verification where required.
- Relevant lint, type checking, and build checks pass using the repository's actual scripts.
- Changes to configuration, contracts, schema, architecture, and setup are reflected in the appropriate documentation.
- The delivery report states what changed, what was verified, and what remains blocked or unverified. Documentation-only changes require document review; they do not require inventing application tests or a browser session.
