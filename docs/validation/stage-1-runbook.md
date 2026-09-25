# Stage 1 Runbook Validation

## Verdict

PASS. The T21 runbook was rehearsed from an isolated clean worktree and the complete Stage 1 release gate passed.

## Environment

- Date: 2026-09-25
- Base commit: `a26ad29`
- Worktree: detached clean checkout under `/tmp`
- Runtime: Node.js 24.20.x, pnpm 10.34.5, Docker Compose v2
- Compose project: isolated from developer services and volumes

## Clean-checkout rehearsal

| Step                      | Evidence                                                                                                                                                                        | Outcome |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Frozen install            | `pnpm install --frozen-lockfile` installed all four workspace projects without changing the lockfile.                                                                           | PASS    |
| Compose build and startup | `docker compose up --build --detach --wait` built both backend targets, applied the versioned migration, and reported PostgreSQL and API healthy.                               | PASS    |
| Configuration guard       | A non-hexadecimal JWT secret stopped API startup with `Invalid environment configuration: JWT_SECRET`; the runbook was corrected to require at least 64 hexadecimal characters. | PASS    |
| Readiness and OpenAPI     | `/api/v1/health` returned `{"status":"ok"}`; `/api/v1/openapi.json` returned the login, profile, and health paths.                                                              | PASS    |
| Category seed             | The container seed command succeeded twice against the same database.                                                                                                           | PASS    |
| Account provisioning      | The interactive command created `parent@example.com` with role `PARENT`.                                                                                                        | PASS    |
| Authentication            | Valid credentials returned a Bearer token with `expiresIn` equal to 3600; `/api/v1/auth/me` returned only `id`, `email`, and `role`.                                            | PASS    |
| Invalid credentials       | A wrong password returned HTTP 401 with code `INVALID_CREDENTIALS`.                                                                                                             | PASS    |
| Database persistence      | Login for the provisioned account still succeeded after `docker compose down` followed by `docker compose up --detach --wait`.                                                  | PASS    |
| Audio-volume persistence  | A synthetic marker read as `stage-1-persistence` after the same service recreation.                                                                                             | PASS    |

The rehearsal used synthetic local credentials and an isolated Compose project. It did not read, modify, or delete developer data.

## Release gate

| Command                                                          | Outcome                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| `docker compose config --quiet`                                  | PASS                                                          |
| `pnpm lint`                                                      | 3/3 package tasks passed                                      |
| `pnpm typecheck`                                                 | 3/3 package tasks passed; contracts import-policy test passed |
| `pnpm build`                                                     | 3/3 package tasks passed                                      |
| `pnpm format:check`                                              | PASS                                                          |
| `EXPO_NO_TELEMETRY=1 CI=1 pnpm --filter @story/mobile build:web` | PASS; one 331 KB JavaScript bundle exported                   |
| `pnpm --filter @story/backend test:unit`                         | 24 suites, 135 tests passed                                   |
| `pnpm --filter @story/backend test:integration`                  | 13 suites, 62 tests passed                                    |
| `pnpm --filter @story/backend test:schema`                       | 1 suite, 12 tests passed                                      |
| `pnpm --filter @story/backend test:image`                        | 1 suite, 4 tests passed                                       |
| `pnpm --filter @story/backend test:compose`                      | 1 suite, 4 tests passed                                       |

The first sandboxed image-suite attempt could not validate Docker Hub TLS. The unchanged suite passed outside the network sandbox with all four assertions. No test was skipped, deleted, or weakened.

## Explicit limitations

- No native mobile target was built.
- Background playback, lock-screen controls, permissions, and interruption handling remain outside Stage 1 validation.
- `ELEVENLABS_API_KEY` remains optional because Stage 1 does not call the paid provider.
- LAN reachability depends on the host network and firewall; the runbook provides diagnostics but does not claim validation on a physical phone.
