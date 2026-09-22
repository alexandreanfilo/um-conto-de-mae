# Stage 1 Foundation Specification

**Status:** Phases 1 through 3 independently verified. Phase 4 is implemented through T19; T20 verification is blocked by unavailable Playwright MCP capability.
**Scope source:** [ROADMAP.md](../../../ROADMAP.md), stage 1 and deliveries 01–03.
**Engineering rules:** [AGENTS.md](../../../AGENTS.md).

## Problem Statement

The repository has planning documents but no runnable application. Developers need a repeatable local environment with persistent data, private file storage, and authenticated adult accounts before catalog and audio features can be built.

## Goals

- [ ] Start PostgreSQL and the NestJS backend locally with documented commands.
- [ ] Preserve database rows and audio objects across container recreation.
- [ ] Provision adult accounts and verify login, identity, roles, and ownership rules.
- [ ] Establish an Expo scaffold, shared transport contracts, and executable quality gates.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Login screens, catalog screens, player, dark theme | Stage 2 owns product navigation and listening. Stage 1 includes only the app scaffold. |
| Story import, public media routes, HTTP Range | Stage 2 delivers these capabilities. |
| Upload endpoints, processing jobs, ElevenLabs calls | Stage 3 delivers the pipeline; stage 1 only checks container media compatibility. |
| Publication workflow and RSS | Later stages own their behavior; schema preparation does not implement them. |
| Public registration, refresh tokens, password reset, biometric controls | Local account provisioning and expiring access tokens satisfy this stage. |
| Cloud services, subscriptions, child profiles, listening history | Outside the local foundation. |
| Native background playback proof | A roadmap preparation dependency, tracked separately; not silently marked complete by scaffold or browser tests. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Implementation authorization | Implement and commit Phase 1 through Phase 3 tasks locally | The user requested the three phases in sequence | Yes, user request |
| Architecture and test types | NestJS modules, Prisma, local storage, isolated backend unit tests, integration tests, Playwright MCP | Already required by the roadmap and AGENTS.md | Yes, existing documents |
| Session policy | One-hour access JWT; no refresh token | Bounds the local MVP session without adding session persistence | No, proposed default |
| Account provisioning | Local creation command; duplicate email fails without resetting password or role | Prevents rerunning setup from changing existing accounts | No, proposed default |
| Input bounds | Email up to 254 characters; password 12–128 characters; login JSON up to 16 KiB | Makes validation and resource bounds testable | No, proposed default |
| Login throttling | 10 attempts per client IP in 60 seconds, single-process memory store | Local deployment has one API instance and does not need Redis | No, proposed default |
| Schema depth | Four roadmap entities plus the category join table; add audio_jobs in stage 3 | Supports the foundation without premature job implementation | No, proposed default |
| Seed content | calm/EMOTION, bedtime/TIME_OF_DAY, classic-tales/CLASSIC_CHARACTER | One deterministic category per dimension enables repeatable setup | No, proposed default |
| Mobile scope | One root screen with product title; no authentication UI or diagnostic product flow | Retains stage boundaries and still establishes runnable Expo web | No, proposed default |
| Provider configuration | Document future variables; ElevenLabs key stays optional until stage 3 | Local foundation must run without paid provider access | No, proposed default |
| Package versions | Select compatible supported versions in T1 and record exact versions; verify media adapter in T9 | No lockfile exists; this plan does not claim a version matrix was tested | No, implementation verification required |
| Native prerequisites | Preserve the separate native playback proof as pending until device evidence exists | Browser checks cannot establish native playback | Yes, roadmap constraint |

**Open questions:** none left unrecorded; unconfirmed defaults above remain proposals for review, not user approvals.

## User Stories
### P1: Workspace

**User Story:** A developer installs a consistent workspace and receives actionable startup failures.

**Acceptance Criteria**:
1. WHEN a developer installs a clean checkout using the committed lockfile THEN the workspace SHALL resolve the backend, mobile, and contracts packages without modifying that lockfile. (FND-01)
2. The implementation SHALL use English technical vocabulary and the domain boundaries defined in AGENTS.md. (FND-02)
3. WHEN the backend starts with a missing or invalid required environment value THEN the process SHALL exit with code 1 before accepting HTTP requests. (FND-03)
4. WHEN ELEVENLABS_API_KEY is absent THEN the stage 1 backend SHALL start without making an ElevenLabs request. (FND-04)

**Independent Test:** Execute the workspace scenarios mapped below with isolated fixtures and required dependencies.

### P1: Persistence

**User Story:** A developer stores relational data and audio objects without coupling domains to infrastructure.

**Acceptance Criteria**:
5. WHEN initial migrations run on an empty PostgreSQL database THEN the database SHALL contain user_profiles, stories, categories, story_categories, and audio_tracks with the constraints defined in the design. (FND-05)
6. WHEN the category seed runs twice or concurrently THEN the database SHALL contain exactly one row for each seeded dimension/slug pair. (FND-06)
7. WHEN the NestJS application closes THEN DatabaseModule SHALL release its database connections. (FND-07)
8. WHEN bytes are written and streamed through AudioStorage using a generated key THEN the returned bytes SHALL equal the input bytes. (FND-08)
9. IF a storage key is absolute, contains traversal segments, or resolves through a symbolic link THEN AudioStorage SHALL reject access without changing any file outside its configured root. (FND-09)
10. IF a storage write fails before completion THEN AudioStorage SHALL leave no readable final object for that new key. (FND-10)
41. IF AudioStorage reads a key with no stored object THEN it SHALL return the domain error STORAGE_NOT_FOUND. (FND-41)
42. WHEN AudioStorage deletes an already absent key THEN it SHALL complete successfully without changing other objects. (FND-42)

**Independent Test:** Execute the persistence scenarios mapped below with isolated fixtures and required dependencies.

### P1: Runtime

**User Story:** A developer starts the local services and retains data when recreating containers.

**Acceptance Criteria**:
11. WHEN the container media compatibility check runs THEN the image SHALL produce a decodable MP3 from synthetic inputs through fluent-ffmpeg with volume=-18dB applied to the background. (FND-11)
12. WHILE PostgreSQL is unhealthy or the migration job has not succeeded the Compose application SHALL keep the API service from starting. (FND-12)
13. WHEN Compose services are removed and recreated without deleting volumes THEN the application SHALL retain the test account and the stored audio checksum. (FND-13)

**Independent Test:** Execute the runtime scenarios mapped below with isolated fixtures and required dependencies.

### P1: Accounts

**User Story:** An operator creates parent and administrator accounts without exposing credentials.

**Acceptance Criteria**:
14. WHEN the password adapter hashes the same password twice THEN it SHALL produce two different salted hashes that both verify against the original password. (FND-14)
15. WHEN an account is created with surrounding email whitespace or uppercase letters THEN the account repository SHALL persist the trimmed lowercase email as its unique identity. (FND-15)
16. WHEN local provisioning receives a valid email, a password of 12 to 128 characters, and PARENT or ADMIN THEN it SHALL create one account with a password hash and the requested role. (FND-16)
17. IF provisioning targets an existing normalized email THEN the command SHALL exit with code 1 and leave the existing account unchanged. (FND-17)
18. IF provisioning receives an invalid email, a password outside the allowed range, or an unsupported role THEN it SHALL exit with code 1 without creating an account. (FND-18)
19. WHEN concurrent provisioning requests target the same normalized email THEN the repository SHALL allow exactly one account creation. (FND-19)

**Independent Test:** Execute the accounts scenarios mapped below with isolated fixtures and required dependencies.

### P1: Authentication

**User Story:** An adult authenticates and retrieves their identity through the API.

**Acceptance Criteria**:
20. WHEN valid credentials are posted to /api/v1/auth/login THEN the API SHALL return HTTP 200 with accessToken, tokenType equal to Bearer, and expiresIn equal to 3600. (FND-20)
21. IF a login email is unknown or its password is wrong THEN the API SHALL return HTTP 401 with the same INVALID_CREDENTIALS code and message for both cases. (FND-21)
22. IF the login request violates its DTO contract THEN the API SHALL return HTTP 400 with code VALIDATION_ERROR. (FND-22)
23. IF a bearer token is missing, expired, malformed, incorrectly signed, or has an invalid issuer, audience, or algorithm THEN a protected endpoint SHALL return HTTP 401 with code UNAUTHORIZED. (FND-23)
24. WHEN /api/v1/auth/me receives a valid token for an existing account THEN the API SHALL return HTTP 200 containing only id, email, and role from that account. (FND-24)
25. IF the account referenced by a valid token no longer exists THEN /api/v1/auth/me SHALL return HTTP 401 with code UNAUTHORIZED. (FND-25)
26. WHEN a client exceeds 10 login attempts in a 60-second window THEN the login endpoint SHALL reject further attempts with HTTP 429 and code RATE_LIMITED until that window expires. (FND-26)
39. IF a login request body exceeds 16 KiB THEN the API SHALL return HTTP 413 with code PAYLOAD_TOO_LARGE. (FND-39)
40. IF the account database is unavailable during login or profile retrieval THEN the API SHALL return HTTP 503 with code SERVICE_UNAVAILABLE. (FND-40)

**Independent Test:** Execute the authentication scenarios mapped below with isolated fixtures and required dependencies.

### P1: Authorization

**User Story:** A domain use case enforces ownership and administrator privileges.

**Acceptance Criteria**:
27. WHEN a PARENT actor requests access to its own resource THEN the ownership policy SHALL allow the operation. (FND-27)
28. IF a PARENT actor requests access to another owner resource or an ADMIN-only operation THEN the authorization policy SHALL reject the operation with FORBIDDEN. (FND-28)
29. WHEN an ADMIN actor requests an operation allowed to administrators THEN the authorization policy SHALL allow the operation. (FND-29)

**Independent Test:** Execute the authorization scenarios mapped below with isolated fixtures and required dependencies.

### P1: Operations

**User Story:** A developer diagnoses readiness and reproduces the complete setup.

**Acceptance Criteria**:
30. WHEN the database is reachable and local storage passes its read/write probe THEN GET /api/v1/health SHALL return HTTP 200 with status equal to ok. (FND-30)
31. IF either readiness probe fails or exceeds its 2-second timeout THEN GET /api/v1/health SHALL return HTTP 503 with code SERVICE_UNAVAILABLE. (FND-31)
32. The backend SHALL exclude passwords, password hashes, JWTs, connection strings, and provider keys from HTTP error bodies and application logs. (FND-32)
33. WHEN a developer follows the README from a clean checkout THEN the documented workflow SHALL reach successful readiness, provisioning, login, and authenticated profile retrieval. (FND-33)

**Independent Test:** Execute the operations scenarios mapped below with isolated fixtures and required dependencies.

### P1: Mobile

**User Story:** A frontend developer opens a verified Expo scaffold.

**Acceptance Criteria**:
34. WHEN Expo web opens or reloads the root route THEN the scaffold SHALL render the same accessible application title without an unhandled application error. (FND-34)
35. WHEN Playwright MCP exercises direct entry, reload, and browser back/forward return to the root route THEN the scaffold SHALL remain usable at 390px and 1280px viewport widths. (FND-35)

**Independent Test:** Execute the mobile scenarios mapped below with isolated fixtures and required dependencies.

### P1: Quality

**User Story:** A maintainer has testable contracts and evidence for every delivered feature.

**Acceptance Criteria**:
36. The backend SHALL include passing isolated unit tests for every implemented functionality and each applicable acceptance criterion. (FND-36)
37. The frontend deliverable SHALL include evidence from an actual Playwright MCP session for every created or changed screen. (FND-37)
38. The application SHALL expose an OpenAPI document for the implemented login, profile, and health routes without exporting Prisma types into packages/contracts. (FND-38)

**Independent Test:** Execute the quality scenarios mapped below with isolated fixtures and required dependencies.

## Edge Cases

The numbered criteria cover missing configuration, repeated/concurrent seed and account creation, storage traversal/symlinks, partial writes, invalid credentials, malformed/expired tokens, absent accounts, unauthorized ownership, dependency timeouts, and container recreation. Tests must assert the exact outcome defined by each criterion.

## Implicit-Requirement Dimensions

| Dimension | Resolution |
| --- | --- |
| Input validation and bounds | FND-03, FND-09, FND-18, FND-22; explicit email/password/body limits above. |
| Failure and partial failure | FND-10, FND-12, FND-17, FND-31. |
| Idempotency and duplicates | FND-06, FND-17, FND-19. |
| Auth boundaries and rate limits | FND-20 through FND-29. |
| Concurrency and ordering | FND-06, FND-12, FND-19; generated storage keys avoid shared-key overwrites. |
| Lifecycle and expiry | FND-07, FND-13, FND-23; no automated deletion in stage 1. |
| Observability | FND-30 through FND-33; structured redacted logs and readiness only. |
| External dependency failure | FND-31 for database/storage; paid API failure is N/A because no provider call is in scope. |
| State-transition integrity | FND-10, FND-12; audio/publication transitions are N/A because their workflows ship later. |

## Requirement Traceability

| Requirement ID | Story | Tasks | Phase | Status |
| --- | --- | --- | --- | --- |
| FND-01 | P1: Workspace | T1, T2, T4, T20 | Phase 1 | Implementing |
| FND-02 | P1: Workspace | T1, T4, T18 | Phase 4 | Implemented |
| FND-03 | P1: Workspace | T3 | Phase 1 | Verified |
| FND-04 | P1: Workspace | T3 | Phase 1 | Verified |
| FND-05 | P1: Persistence | T5 | Phase 1 | Verified |
| FND-06 | P1: Persistence | T7, T27 | Phase 2 | Verified |
| FND-07 | P1: Persistence | T6, T26 | Phase 2 | Verified |
| FND-08 | P1: Persistence | T8 | Phase 2 | Verified |
| FND-09 | P1: Persistence | T8, T24 | Phase 2 | Verified |
| FND-10 | P1: Persistence | T8 | Phase 2 | Verified |
| FND-11 | P1: Runtime | T9, T25 | Phase 2 | Verified |
| FND-12 | P1: Runtime | T10 | Phase 2 | Verified |
| FND-13 | P1: Runtime | T10 | Phase 2 | Verified |
| FND-14 | P1: Accounts | T11 | Phase 3 | Verified |
| FND-15 | P1: Accounts | T12 | Phase 3 | Verified |
| FND-16 | P1: Accounts | T13 | Phase 3 | Verified |
| FND-17 | P1: Accounts | T13 | Phase 3 | Verified |
| FND-18 | P1: Accounts | T13 | Phase 3 | Verified |
| FND-19 | P1: Accounts | T12, T13 | Phase 3 | Verified |
| FND-20 | P1: Authentication | T14, T16 | Phase 4 | Implemented |
| FND-21 | P1: Authentication | T16 | Phase 4 | Implemented |
| FND-22 | P1: Authentication | T16 | Phase 4 | Implemented |
| FND-23 | P1: Authentication | T14, T15 | Phase 3 | Verified |
| FND-24 | P1: Authentication | T17 | Phase 4 | Implemented |
| FND-25 | P1: Authentication | T17 | Phase 4 | Implemented |
| FND-26 | P1: Authentication | T16 | Phase 4 | Implemented |
| FND-27 | P1: Authorization | T18 | Phase 4 | Implemented |
| FND-28 | P1: Authorization | T18 | Phase 4 | Implemented |
| FND-29 | P1: Authorization | T18 | Phase 4 | Implemented |
| FND-30 | P1: Operations | T19 | Phase 4 | Implemented |
| FND-31 | P1: Operations | T19 | Phase 4 | Implemented |
| FND-32 | P1: Operations | T2, T3, T13, T16, T17, T19 | Phase 4 | Implemented |
| FND-33 | P1: Operations | T21 | Planning | Pending |
| FND-34 | P1: Mobile | T20 | Phase 4 | Implemented |
| FND-35 | P1: Mobile | T20 | Planning | Pending |
| FND-36 | P1: Quality | T2, T3, T6, T7, T8, T11, T12, T13, T14, T15, T16, T17, T18, T19, T23, T24, T25, T26, T27 | Phase 4 | Implemented |
| FND-37 | P1: Quality | T20 | Planning | Pending |
| FND-38 | P1: Quality | T4, T16, T17, T19 | Phase 4 | Implemented |
| FND-39 | P1: Authentication | T2, T16 | Phase 4 | Implemented |
| FND-40 | P1: Authentication | T16, T17 | Phase 4 | Implemented |
| FND-41 | P1: Persistence | T8 | Phase 2 | Verified |
| FND-42 | P1: Persistence | T8 | Phase 2 | Verified |

**Coverage:** 42 requirements, 42 mapped to tasks, 0 unmapped. Requirements completed wholly by Phases 1 through 3 are verified; requirements that also depend on Phase 4 remain Implementing or Pending.

## Success Criteria

- [ ] All requirement outcomes are verified with recorded evidence.
- [ ] Relevant unit, integration, build, lint, and type checks pass.
- [ ] The mandatory Playwright MCP scaffold checks have actual evidence.
- [ ] The implementation receives an independent verifier report after the final task commit.
- [ ] Outstanding native preparation dependencies remain visible instead of being counted as successful checks.
