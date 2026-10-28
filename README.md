# Um Conto de Mãe

Local TypeScript monorepo for the Um Conto de Mãe story application. Stage 1 provides PostgreSQL, the NestJS API, private local audio storage, adult account authentication, and a minimal Expo scaffold.

## Prerequisites

- Node.js 24.20.x
- pnpm 10.34.5 through Corepack
- Docker Engine with Docker Compose v2
- `curl` for the API checks below

Expo runs on the host. PostgreSQL and the backend run through Docker Compose.

For a public web deployment on an existing OCI Free Tier VM, follow the
[OCI deployment runbook](docs/deployment/oci-free-tier.md).

## Configure the local environment

Create the untracked local environment file:

```sh
cp .env.example .env
```

Set a strong local `POSTGRES_PASSWORD`. Set `JWT_SECRET` to at least 64 hexadecimal characters; `openssl rand -hex 32` generates a valid value. The Compose services inject their own internal `DATABASE_URL` and `STORAGE_LOCAL_PATH`; do not replace those container paths with host paths.

`ELEVENLABS_API_KEY` is optional in Stage 1. Never put secrets in `EXPO_PUBLIC_*` variables because Expo embeds those values in the client bundle.

## Install and start

Install the pinned workspace without changing the lockfile:

```sh
corepack enable
pnpm install --frozen-lockfile
```

Build and start PostgreSQL, run the versioned Prisma migrations, and start the API:

```sh
docker compose up --build --detach --wait
```

Compose starts services in this order: healthy PostgreSQL, successful one-shot migration, then the API. Confirm readiness and inspect the OpenAPI document:

```sh
curl --fail http://localhost:3000/api/v1/health
curl --fail http://localhost:3000/api/v1/openapi.json
```

The health response is `{"status":"ok"}` only when both PostgreSQL and private storage pass their readiness probes.

## Seed categories

Run the Catalog-owned repeatable seed inside the API container:

```sh
docker compose exec api node dist/catalog/seeding/seed.js
```

Running the command again is safe. It upserts the configured category dimensions and slugs without creating accounts or stories.

## Provision a local adult account

Provision a parent or administrator from an interactive terminal:

```sh
docker compose exec api node dist/auth/provisioning/provision-account.js --email parent@example.com --role PARENT
```

Use `ADMIN` instead of `PARENT` for a local administrator. The command reads a 12–128 character password from a masked prompt. It does not accept a password argument, log the password, or replace an existing account.

## Verify authentication

Log in with the provisioned credentials:

```sh
curl --fail-with-body \
  --request POST \
  --header 'Content-Type: application/json' \
  --data '{"email":"parent@example.com","password":"replace-with-your-password"}' \
  http://localhost:3000/api/v1/auth/login
```

A successful response contains `accessToken`, `"tokenType":"Bearer"`, and `"expiresIn":3600`. Copy the returned token and request the current profile:

```sh
curl --fail-with-body \
  --header 'Authorization: Bearer replace-with-access-token' \
  http://localhost:3000/api/v1/auth/me
```

The profile contains only `id`, `email`, and `role`. An unknown email or wrong password returns the same `INVALID_CREDENTIALS` response and does not reveal whether the account exists.

## Run Expo

Start Expo web on the host:

```sh
pnpm --filter @story/mobile web
```

Open the URL printed by Expo. Stage 1 contains only the accessible root scaffold; login, catalog, and player screens belong to Stage 2.

## Verify persistent volumes

Compose uses the named volumes `postgres-data` and `audio-data`. A normal stop and restart preserves both:

```sh
docker compose down
docker compose up --detach --wait
```

After restart, repeat the login request to verify the provisioned database account remains available. The readiness endpoint verifies that the audio volume is writable and readable. The isolated Compose integration suite additionally writes a storage marker, recreates the services, and compares its checksum:

```sh
pnpm --filter @story/backend test:compose
```

Do not add `--volumes` to `docker compose down` unless permanent local database and audio data should be deleted.

## LAN access and diagnostics

A phone cannot use `localhost` to reach the development machine. Find the host LAN address and confirm the API is reachable through it:

```sh
hostname -I
curl --fail http://replace-with-host-lan-ip:3000/api/v1/health
```

Set these local values before starting Expo for LAN access:

```sh
EXPO_PUBLIC_API_URL=http://replace-with-host-lan-ip:3000/api/v1 \
  pnpm --filter @story/mobile exec expo start --web --host lan
```

Add the actual Expo origin to `CORS_ORIGINS` in `.env`, separated by a comma, then recreate the API when that value changes:

```sh
docker compose up --detach --wait --force-recreate api
```

If LAN access fails:

1. Confirm the phone and host are on the same network and client isolation is disabled.
2. Confirm `curl http://localhost:3000/api/v1/health` succeeds on the host.
3. Confirm the host firewall permits the configured API and Expo ports on the trusted LAN.
4. Check `docker compose ps` and `docker compose logs api migrate postgres`.
5. Confirm `EXPO_PUBLIC_API_URL` uses the host LAN address, not `localhost` or the Compose service name.

Native development builds, background playback, lock-screen controls, permissions, and interruption handling are not delivered or validated by Stage 1.

## Quality gates

Run the static workspace gates:

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm format:check
EXPO_NO_TELEMETRY=1 CI=1 pnpm --filter @story/mobile build:web
```

Run backend unit and real-boundary suites:

```sh
pnpm --filter @story/backend test:unit
pnpm --filter @story/backend test:integration
pnpm --filter @story/backend test:schema
pnpm --filter @story/backend test:image
pnpm --filter @story/backend test:compose
```

The integration, schema, image, and Compose suites require Docker. They use disposable or isolated resources and do not require a paid provider or real credentials.

## Stop and inspect

Stop the local services without deleting persistent data:

```sh
docker compose down
```

Useful diagnostics:

```sh
docker compose ps
docker compose logs api migrate postgres
```

Application failures use stable English error codes. Client responses and logs must not expose credentials, provider responses, filesystem paths, or stack traces.
