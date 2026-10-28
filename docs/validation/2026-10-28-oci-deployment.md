# OCI deployment validation — 2026-10-28

Application revision: `1d2e540dea25d1aebadd3dbc65dfb66b0458c04e`, plus the
deployment configuration and gateway adaptation in this working tree.
Active project: `story-live`, directory `/home/ubuntu/story-deploy` on the OCI VM.

## Result

- Story web app is served over HTTPS at `umcontodemae.com.br`.
- API health returns HTTP 200 and `{"status":"ok"}`; PostgreSQL and API are healthy.
- Both Prisma migrations completed successfully.
- Gateway frontend is served at `https://octoble.com/apigateway/`; its existing
  containers and data remain in their original project.
- All three aliases return HTTP 301 over HTTP and HTTPS to the canonical story
  origin, preserving `/check?source=validation`.
- Certificates were issued by Caddy. The previous edge container is stopped and
  retained for rollback; its original configuration was copied to
  `previous-gateway-Caddyfile` in the deployment directory.

## Browser verification

Used Playwright MCP against the real HTTPS services. Verified catalog loading
and empty state, theme switching, responsible-adult entry and return to catalog,
and invalid login with the real API. Catalog and categories returned HTTP 200;
invalid credentials produced the expected rejection. No playback verification
was possible because the production catalog has no published stories.

Gateway entry, password visibility and invalid-token submission were exercised.
Its API request reached `/apigateway/gateway-api/status/pipelines` and returned
the expected HTTP 401 with the invalid-token message. Authenticated dashboard
behavior remains unverified because no valid dashboard token was used.
After correcting dynamic preload paths, no unexpected missing resources were
observed. Checked widths of 390 and 1365 pixels; no horizontal document overflow
was detected. Native behavior was not part of this infrastructure deployment.

## Corrections and operational notes

The first web export retained a cached localhost API URL. Re-exporting with
`expo export --platform web --output-dir dist-web --clear` produced the correct
production URL. Caddy now sends `Cache-Control: no-cache` for revalidation.
The gateway uses hash routing, which is preserved; its HTML resource paths,
API base URL and Vite preload helper were adapted from the deployed bundle.

Image extraction was slow and a parallel decompressor remained blocked. A
temporary gzip fallback allowed extraction to finish. The original `unpigz`
binary was restored afterward. Initial projects `um-conto-de-mae-oci` and
`story-production` have unused resources from failed starts; they were retained
without deleting volumes. Future operations must use the `story-live` project.

Prisma emitted an OpenSSL detection warning but migrations completed. The local
Dockerfile now installs OpenSSL and CA certificates in the build stage for
future builds; the deployed images predate that warning correction.

Rollback: stop `story-live-web-1`, then start
`um-conto-de-mae-gateway-edge-edge-1`. This restores the former gateway domain
routing, so coordinate rollback with users of the new domains.

## Automated checks

`COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit`
passed: 37 suites, 243 tests. Compose configuration validation and Caddy
configuration validation passed. The production Expo web export with `--clear`
completed successfully. The Dockerfile OpenSSL correction has not been rebuilt
or deployed in this session.
