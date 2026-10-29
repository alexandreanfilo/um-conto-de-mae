# OCI domain transition preparation

The intended routing is `https://umcontodemae.com.br/` for the story web app,
`/api/v1` on that origin for its API, and `https://octoble.com/apigateway/`
for the existing gateway. Preserve the current gateway database and volumes.
The gateway API is exposed at `https://octoble.com/apigateway/api`.
`contodemae.com.br`, `umcontodemae.com`, and `contodemae.com` permanently
redirect to the corresponding path and query on `umcontodemae.com.br`.

## Observed starting point

The inspected VM runs a host-networked Caddy container owning the public edge.
It proxies the gateway frontend at `127.0.0.1:5173` and API at
`127.0.0.1:3000`. Its configuration and overridden frontend bundle live under
`/opt/app-api-gateway/oci/current-gateway`. The story application's OCI overlay
also binds ports 80 and 443, so both edge containers cannot run simultaneously.

Record the exact revision to deploy before building. The current
roadmap describes a web milestone, not the completed MVP, and the public catalog
requires appropriately reviewed and authorized content.

## Work required before switching traffic

1. Build the current gateway frontend from its source repository with
   `VITE_API_BASE_URL=https://octoble.com/apigateway/api npm run build -w app-api-gateway-frontend -- --base=/apigateway/`.
   Stage its `dist/` and publish assets before replacing `deploy/oci/gateway-web/index.html`.
   The `prepare-gateway-bundle.py` script is a fallback for the original legacy
   bundle only; do not run it on a source build. Account for existing gateway
   clients before changing any public API URL.
2. Verify DNS for both domains and `www.umcontodemae.com.br`, HTTPS issuance,
   gateway authentication redirects, cookies, and any CORS or callback URLs.
3. Build the story web export and backend images from the chosen revision as
   described in [the OCI runbook](oci-free-tier.md). Provision production
   configuration and persistent volumes, and verify backup and restore.
4. The prepared Caddy configuration serves both domains using host networking;
   the story API is exposed only on `127.0.0.1:3001` and the existing gateway API
   remains on `127.0.0.1:3000`. Validate and test it before replacing the
   existing edge. Preserve the gateway edge configuration and certificate data
   for rollback. Do not start the story overlay's web service while the current
   edge owns ports 80 and 443.
5. After a coordinated switch, test both HTTPS origins, gateway deep links,
   assets, authentication and API calls, story catalog and playback, media
   Range requests, and logs. Roll back the edge configuration if either service
   fails. Record the deployed revision and verification evidence.

The traffic switch was completed on 2026-10-28. The active Compose project is
`story-live` under `/home/ubuntu/story-deploy`. See the
[deployment validation report](../validation/2026-10-28-oci-deployment.md).
