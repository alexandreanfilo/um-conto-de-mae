# Stage 1 Foundation Design

**Status:** Draft proposal for review. No architecture approval or implementation is implied.
**Specification:** [spec.md](./spec.md). **Context:** [context.md](./context.md).

## Architecture Overview

Use the existing modular-monolith constraints. Compose runs PostgreSQL, a one-shot migration service, and the API. Expo runs on the host. No Redis, external identity provider, or paid API is required.

| Approach | Trade-off | Recommendation |
| --- | --- | --- |
| One-shot migration service before API startup | One additional transient Compose service makes migration failure visible and prevents startup races | Selected planning default |
| Manual migrations before starting the API | Fewer services, but every operator must remember the ordering | Viable alternative if explicitly chosen before execution |
| Migrations inside every API entrypoint | Simple first boot, but couples API lifecycle to schema writes | Not selected |

```mermaid
flowchart TD
    Expo[Expo scaffold on host] --> Contracts[Transport contracts]
    Controllers[HTTP controllers] --> Auth[Auth application services]
    Controllers --> Health[Readiness orchestration]
    Auth --> Accounts[Auth account repository]
    Auth --> Crypto[Password and token adapters]
    Accounts --> Database[DatabaseModule]
    Catalog[Catalog ownership policy] --> Actor[Authenticated actor contract]
    Health --> Database
    Health --> Storage[AudioStorage interface]
    Storage --> Local[Local storage adapter]
    Local --> AudioVolume[Private audio volume]
    Database --> Postgres[PostgreSQL]
    Migrations[Migration service] --> Postgres
```

The scaffold imports transport types but does not introduce a diagnostic product screen or login flow. Future frontend HTTP calls use the typed contracts. Health orchestration depends on Database and Storage capabilities; neither domain depends on Health.

## Code Reuse Analysis

There is no application code or test configuration to reuse. Reuse the conventions from AGENTS.md, the roadmap's module boundaries, and the installed skill's planning validators. Do not modify the skill or its scripts.

## Components

| Component | Location | Interface and responsibility | Dependencies |
| --- | --- | --- | --- |
| Workspace tooling | Repository root | Pin toolchain; workspace scripts; lint, types, build orchestration | pnpm, Turborepo, TypeScript |
| HTTP bootstrap | `apps/backend/src` | Prefix `/api/v1`, DTO validation, error mapping, redacted logs, local OpenAPI | NestJS |
| Configuration | `apps/backend/src/config` | Validate environment before listening | Environment adapter |
| DatabaseModule | `apps/backend/src/database` | Connection lifecycle and readiness probe | Prisma client |
| Account repository | `apps/backend/src/auth/infrastructure` | `findByEmail`, `findById`, `create` for UserProfile | DatabaseModule |
| Password adapter | `apps/backend/src/auth/infrastructure` | `hash`, `verify`; Argon2id with independent salt | Argon2 library |
| Token adapter | `apps/backend/src/auth/infrastructure` | `issue`, `verify` with injectable clock | JWT library, validated config |
| Auth use cases | `apps/backend/src/auth/application` | Provision account, authenticate, load current identity | Auth-owned interfaces |
| Access policy | `apps/backend/src/catalog/domain` | `assertOwnerOrAdmin(actor, ownerId)`, `assertAdmin(actor)` | Actor transport-independent type |
| Local storage | `apps/backend/src/storage` | `write(stream) -> key`, `read(key)`, `stat(key)`, `delete(key)` | Filesystem adapter, validated root |
| Health | `apps/backend/src/health` | Probe database/storage and map readiness result | Public infrastructure capabilities |
| Mobile scaffold | `apps/mobile` | Accessible root screen and web/native build configuration | Expo, contracts |
| Contracts | `packages/contracts` | Login, public profile, health, error transport shapes | No server imports |

Controllers map HTTP data to use cases. Auth owns all UserProfile access. Catalog checks ownership using actor/resource identifiers supplied to its policy; it does not query Auth tables. Stage 1 tests the policy directly instead of adding a fake resource endpoint. Catalog API tests in stage 2 must prove enforcement at the real HTTP boundary.

## Data Models

| Model / table | Initial fields | Constraints and ownership |
| --- | --- | --- |
| UserProfile / `user_profiles` | `id`, `email`, `passwordHash`, `role`, `createdAt`, `updatedAt` | UUID primary key; normalized email unique; role PARENT/ADMIN; Auth owns access |
| Story / `stories` | `id`, `ownerId`, `title`, `synopsis`, `author`, `language`, `sourceUrl`, `rightsNote`, `status`, timestamps | Owner foreign key; status defaults to DRAFT; owner index; Catalog owns writes |
| Category / `categories` | `id`, `name`, `slug`, `dimension` | Unique dimension/slug; three English dimension values; Catalog owns writes |
| StoryCategory / `story_categories` | `storyId`, `categoryId` | Composite primary key and foreign keys |
| AudioTrack / `audio_tracks` | `id`, `storyId`, `kind`, `storageKey`, `mimeType`, `sizeBytes`, `checksum`, nullable `durationMs`, `codec`, `sampleRate`, `validationStatus`, timestamps | Unique relative storage key; Story foreign key; validation defaults PENDING; Audio owns writes |

Use English snake_case physical columns with English camelCase application fields. Restrict deletion of referenced owners/stories; join rows may cascade with their story. Track kind is RAW/VOICE/BACKGROUND/FINAL. Validation status is PENDING/VALID/INVALID. Add job-specific tables and final-publication references with the stage that enforces their workflows; no public catalog is exposed in stage 1.

Seed through a Catalog-owned seeding capability, invoked by the Prisma seed entrypoint. Use transactional upserts keyed by dimension/slug. Seed creates categories only, never accounts or provider-dependent content. Auth repository handles unique-conflict errors at the database boundary; no read-then-write uniqueness guarantee.

## Authentication and API Contract

- Provisioning accepts email and role as options and reads the password from a masked terminal prompt or stdin for automated tests. No plaintext password option or built-in default account.
- Normalize email by trimming and lowercasing; reject invalid syntax or more than 254 characters. Do not trim passwords. Provisioning and login reject passwords outside 12–128 characters.
- Sign HS256 tokens using a secret of at least 32 random bytes, represented by a minimum 64-character hexadecimal configuration value. Fix issuer `story-api`, audience `story-client`, and lifetime 3600 seconds. Verify those claims, algorithm, signature, and expiry; tests control time.
- Resolve the current account when constructing an authenticated actor so current database roles are used. Reject a token whose account has been removed.
- Login errors use the same generic response for unknown email and wrong password. Limit attempts by client IP in single-process memory; do not trust arbitrary forwarded IP headers. Counters reset on restart, a documented local-MVP limitation.
- Request body limit: 16 KiB. Oversized requests return 413/PAYLOAD_TOO_LARGE. Invalid JSON, invalid field types, and unexpected DTO fields return 400/VALIDATION_ERROR. Tests include exact boundaries.

| Endpoint | Access | Response |
| --- | --- | --- |
| `POST /api/v1/auth/login` | Public, throttled | 200 `{ accessToken, tokenType: "Bearer", expiresIn: 3600 }` |
| `GET /api/v1/auth/me` | Authenticated | 200 `{ id, email, role }` |
| `GET /api/v1/health` | Public local readiness | 200 `{ status: "ok" }`, or 503 error |
| `GET /api/v1/openapi.json` | Local development documentation | OpenAPI document for implemented routes |

Errors share `{ code, message }`. Map database unavailability during login/profile retrieval to 503/SERVICE_UNAVAILABLE; other unexpected failures use 500/INTERNAL_ERROR. Never serialize native dependency errors. Public health output does not contain hostnames, paths, or credentials.

## Storage and Runtime

The storage adapter generates opaque keys, writes a temporary file on the same volume, and publishes by rename only after the stream completes. Reject absolute paths, traversal segments, and symlink components. Return STORAGE_NOT_FOUND for absent objects; repeated deletion of an absent key succeeds. Unit tests use a filesystem boundary fake; integration tests use a temporary real directory. Check failed writes and cleanup behavior, not only successful round trips.

Use a non-root backend container with writable ownership on the audio volume. FFmpeg and ffprobe exist in this image. The compatibility check generates synthetic samples, applies the required attenuation through fluent-ffmpeg, and decodes the final MP3; it does not call ElevenLabs. Failure requires resolving the documented compatibility decision before audio work proceeds.

Compose order: PostgreSQL healthy → migration service exits successfully → API starts. Database and audio named volumes survive `down`/`up` without `--volumes`. Test recreation only in an isolated Compose project, never against developer data. The API uses a startup/liveness check until T19 replaces it with full readiness; both have bounded healthcheck timeouts.

| Variable | Stage 1 treatment |
| --- | --- |
| `DATABASE_URL` | Required backend-only PostgreSQL URL |
| `STORAGE_LOCAL_PATH` | Required absolute path; private volume root |
| `JWT_SECRET` | Required validated secret; example has no usable default |
| `PORT` | Default 3000; integer 1–65535 |
| `CORS_ORIGINS` | Explicit local web origins; no wildcard credential configuration |
| `EXPO_PUBLIC_API_URL` | Public host/LAN URL, never Docker's internal hostname |
| `API_BASE_URL`, `RSS_BASE_URL` | Document for later URL generation; no stage 1 runtime dependency |
| `ELEVENLABS_API_KEY`, upload/timeouts | Document as future settings; provider key optional and never public |

Readiness checks database connectivity and storage read/write ability with unique probe keys and cleanup. Each probe has a 2-second timeout; execute them concurrently. Document LAN binding/firewall steps and the difference between container networking, host access, emulator access, and physical-device access.

## Verification Design

Use Jest for isolated backend unit tests and Supertest for HTTP integration checks; this is a proposed tool choice because no runner exists. Unit tests are colocated as `*.spec.ts`. Integration tests use a disposable PostgreSQL database and filesystem roots. Real crypto adapters receive integration tests in addition to unit tests of failure mapping and injected boundaries.

Playwright MCP checks the Expo scaffold at the specified widths, direct entry, reload, browser history return, and console/network failures. Inspect the real running app. Stage 1 has no frontend API interaction to simulate. Verify API/LAN access separately. Record native scaffold startup where native targets are built; the earlier background-playback proof remains an explicitly separate prerequisite.

## Risks & Concerns

| Concern | Evidence | Mitigation |
| --- | --- | --- |
| No runnable baseline or scripts | Repository contains ROADMAP.md and AGENTS.md only outside skill/config files | T1/T2 establish tools; proposed commands are labeled as future commands |
| Unmaintained media wrapper | ROADMAP.md architecture compatibility note | T9 proves the pinned combination; preserve adapter boundary |
| Browser-only verification could be overstated | AGENTS.md native verification rule | Track native prerequisites separately; never infer them from Playwright |
| Playwright MCP is not available in this session | Tool discovery returned no Playwright tools | Obtain capability before T20 verification; do not mark that task complete without evidence |
| Prisma documentation/CLI varies by major | Official migration documentation is version-sensitive | T1 records chosen major; T5/T10 bind scripts to that version and test the migration path |
| Partial storage writes and accidental public exposure | Roadmap private-media invariant | T8 atomic writes; no static public storage mount |
| Framework auth guard alone is insufficient | AGENTS.md use-case authorization rule | T18 domain policy; real endpoint enforcement remains a stage 2 acceptance gate |
| Unit tests could only assert mocks | AGENTS.md observable-outcome requirement | Test spec outcomes and use real-boundary integration tests; final independent verifier checks discrimination |

## Research and Decision Provenance

Codebase scan found no existing implementation; project rules supply the architecture. No prior decisions or confirmed lessons existed in `.specs`. Context7 was unavailable. Official sources were consulted; compatibility has not been experimentally proven during planning.

- [Docker startup ordering](https://docs.docker.com/compose/how-tos/startup-order/) documents health and completed-service dependency conditions used by the proposed migration ordering.
- [Expo monorepos](https://docs.expo.dev/guides/monorepos/) documents workspace support, including pnpm; apply the instructions for the selected SDK.
- [NestJS authentication](https://docs.nestjs.com/security/authentication), [hashing](https://docs.nestjs.com/v11/security/encryption-and-hashing), [configuration](https://docs.nestjs.com/techniques/configuration), and [rate limiting](https://docs.nestjs.com/security/rate-limiting) support the relevant framework integration points. The concrete limits and policies above are project proposals.
- [Prisma migration documentation](https://www.prisma.io/docs/orm/migrations/applying-a-migration) makes the CLI's version dependency explicit. Determine the correct commands for the selected major, expose them through project scripts, and verify on a clean database rather than copying a command from another major.

No new global architectural decision is marked approved. Feature-local defaults remain in spec.md; implementation must record any approved material architecture changes in docs/decisions/ and the decision log when applicable.
