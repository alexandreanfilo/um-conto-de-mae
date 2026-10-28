# OCI single VM hosting

## Context

The web milestone needs a public HTTPS origin. The existing local Compose stack
already owns PostgreSQL, API migrations, and persistent audio storage. Expo web
exports static files, while the API serves REST and media under `/api/v1`.

## Decision

Deploy the existing Compose stack on one OCI Always Free VM, with a production
overlay that adds Caddy. Caddy serves the Expo web export at
`https://umcontodemae.com.br`, proxies `/api/v1` to the private API service, and
redirects `www` to the apex domain. Caddy manages HTTPS certificates and keeps
certificate data in a named volume. The production overlay removes the API's
host port; PostgreSQL already has no host port. Only ports 80 and 443 need public
ingress. Expo's public API URL is baked into the web export at build time.

## Interim gateway hosting

Before deploying the story application, the existing API gateway status frontend
uses the domain. A separate Caddy edge proxies its current frontend and API from
their existing loopback ports. The gateway containers are not restarted. A copy
of the frontend's main bundle changes its embedded API base URL from localhost
to a path on the public domain. When the story application takes over the domain,
the edge routing must be changed deliberately; two Caddy containers cannot both
bind ports 80 and 443 on the same VM.

## Consequences

- The VM must build or receive a fresh web export whenever the public API URL or
  web code changes.
- VM CPU, memory, and disk are shared by PostgreSQL, the API, and Caddy. Check
  the actual VM shape and free disk space before building on the VM.
- A single VM has no high availability. Back up the PostgreSQL and audio volumes
  before upgrades or VM replacement.
- Native application distribution and production content review remain separate
  from this web hosting decision.
