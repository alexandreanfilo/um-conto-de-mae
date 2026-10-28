# OCI Free Tier deployment

This runbook publishes the existing Expo web export and NestJS API on an OCI VM.
It assumes Docker Engine and Compose v2.24 or later are installed, the VM has a
public IPv4 address, and the operator can edit DNS for `umcontodemae.com.br`.
Run commands from the repository root on the VM unless noted otherwise.

The inspected VM has 1 GB RAM, 2 GB swap, and existing services bound to
`127.0.0.1:3000` and `127.0.0.1:5173`. The production overlay uses a separate
Compose project and does not bind those ports. Ports 80 and 443 were free at
inspection time. They are now used by the interim gateway edge. Plan a deliberate
switch of Caddy routing before deploying this application on the same domain;
do not start a second proxy on ports 80 and 443.

## Network and DNS

1. In OCI, confirm the VM public IP is reserved if the domain must survive VM
   replacement. Allow inbound TCP 80 and 443 in the subnet security list or VM
   network security group, and in the VM firewall. Keep 3000 and 5432 closed.
2. At the current DNS provider, point apex `A` and `www` `A` records to that
   public IPv4 address. Remove stale `AAAA` records unless IPv6 is configured
   and reachable on the VM. Preserve unrelated mail records.
3. Wait until both names resolve to the VM. Caddy needs working DNS and public
   reachability on ports 80 and 443 to issue certificates.

## Configure and build

```sh
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 24
```

Set unique, strong `POSTGRES_PASSWORD` and `JWT_SECRET` values in `.env`; the
second command prints a valid JWT secret and the third prints a URL-safe database
password. Set
`CORS_ORIGINS=https://umcontodemae.com.br` and leave
`STORY_DEVELOPMENT_PREVIEW_CATALOG=false`. Do not store credentials in Git or
in `EXPO_PUBLIC_*` variables.

Install the pinned Node.js/pnpm versions from `package.json`, then export the
web bundle with its public same-origin API URL:

```sh
corepack enable
pnpm install --frozen-lockfile
EXPO_PUBLIC_API_URL=https://umcontodemae.com.br/api/v1 \
  EXPO_NO_TELEMETRY=1 CI=1 pnpm --filter @story/mobile build:web
```

The web export is written to `apps/mobile/dist-web`. It must contain
`index.html` before starting the web service. For the inspected 1 GB VM, build
the web export from the same revision on a larger machine and transfer
`apps/mobile/dist-web` to that path on the VM. Build the backend images off-VM
as well, from the same revision, using the `build` and `runtime` Dockerfile
targets. Transfer the images with `docker save`/`docker load` or an image
registry, using the `um-conto-de-mae-migrate:oci` and `um-conto-de-mae-api:oci`
tags expected by the overlay. The production startup uses `--no-build`.

## Start

```sh
docker compose -f docker-compose.yml -f docker-compose.oci.yml config --quiet
docker compose -f docker-compose.yml -f docker-compose.oci.yml up --no-build --detach --wait
docker compose -f docker-compose.yml -f docker-compose.oci.yml ps
```

The overlay binds the story API to `127.0.0.1:3001`; the host-networked Caddy
reaches it there and the gateway API at `127.0.0.1:3000`. PostgreSQL stays
private. Prepare the gateway bundle as described in
[the domain transition plan](oci-domain-transition.md) before starting Caddy.
Keep both Caddy volumes and the base
Compose volumes across restarts. Never use `down --volumes` for a normal update.

## Verify

```sh
curl --fail --show-error https://umcontodemae.com.br/api/v1/health
curl --fail --show-error --output /dev/null https://umcontodemae.com.br/
curl --head https://www.umcontodemae.com.br/
docker compose -f docker-compose.yml -f docker-compose.oci.yml logs --tail=100 web api migrate
```

The health endpoint must return `{"status":"ok"}`. The `www` response should
redirect to the apex HTTPS URL. In a browser, enter the catalog, navigate to a
story if published content exists, play and pause its audio, and verify the API
requests return successfully. The public catalog may be empty until authorized,
reviewed stories are published. Check the browser console and failed requests.
The login route and API health check alone do not prove catalog and playback.

If HTTPS issuance fails, check DNS, OCI ingress, the VM firewall, and whether
another process owns ports 80 or 443. Caddy's certificate and config state are
stored in the `caddy-data` and `caddy-config` volumes.

## Updates and recovery

Build the web export again for every frontend change or change to
`EXPO_PUBLIC_API_URL`, and load new backend images for backend changes. Then run
the Compose `up` command above. Before a risky update, back up the PostgreSQL
and audio volumes and verify that a restore can be performed. Pin the deployed
Git revision so the VM can be rebuilt consistently.
