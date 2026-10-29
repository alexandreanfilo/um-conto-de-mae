# Gateway two-hour dashboard deployment — 2026-10-29

## Delivered behavior

The authenticated gateway at `https://octoble.com/apigateway/` now loads each
pipeline's 120 one-minute slots using one precise two-hour request:
`/apigateway/api/status/pipelines/:id/rodadas?from=<UTC>&to=<UTC>`.
The interval is start-inclusive and end-exclusive. The API rejects missing,
malformed, reversed, oversized, future or out-of-history bounds and combinations
of interval bounds with `dia`. Daily history and round-detail links still work.

The interval request has no 20-round limit. It returns all matching rounds,
subject to the existing defensive repository cap. Slots can contain zero, one,
or several rounds. During the initial production measurement each pipeline
returned 119 rounds, and the UI correctly retained 120 slots per pipeline.

The summary preserves its existing 20-round status rule but uses an adaptive
candidate-page lookup through existing indexes. Complete candidate groups are
aggregated; the batch expands when the cutoff cannot establish completeness,
with a full-query fallback after bounded attempts. Latest-run lookup explicitly
uses creation-time ordering and one row. No schema, index, pipeline configuration
or delivery-state change was introduced. The 15-second client timeout remains.

## Artifacts and deployment

- Source repository: `/home/alexandreanfilo/app-api-gateway`, commit `55849a6`.
  The image was built from the implementation before that commit was recorded.
- Backend image: `app-api-gateway:status-window-20261029`.
- Image identity: `sha256:2bb50adafe9445138b0c30c5c73daf94d200003569c8519d471c4a021888422a`.
- Compiled repository SHA-256 matched locally and in the deployed container:
  `434e0be793dabcc85bce4190c9a9bd8a73da804245186a6f298acae020bfcd29`.
- Built with the repository's existing backend Dockerfile and pinned lockfile.
- Gateway Compose project: `app-api-gateway-prod` in `/opt/app-api-gateway`.
- Only the gateway service was recreated with `up --detach --no-deps --no-build gateway`.
- Frontend built directly from source with `VITE_API_BASE_URL=https://octoble.com/apigateway/api`
  and Vite `--base=/apigateway/`; main bundle `index-B5dPZR0i.js`.
- Frontend assets were copied first; `index.html` was replaced atomically in
  `/home/ubuntu/story-deploy/deploy/oci/gateway-web`. Existing hashed assets were retained.
- Previous gateway deployment configuration:
  `/opt/app-api-gateway/.env.before-status-window-20261029`.
- Previous frontend index:
  `/home/ubuntu/story-deploy/gateway-web-index.before-status-window-20261029.html`.

Rollback restores the previous Compose `.env`, recreates only the gateway
service with the command above, and restores the saved frontend index. Existing
database/Redis volumes and pipeline configuration mounts are retained.

## Automated checks

Commands ran in the gateway repository:

- `npm run check`: backend typecheck, Biome and dependency boundaries; frontend
  typecheck, ESLint, formatting and all 336 frontend tests passed.
- `npm test -w app-api-gateway-backend -- --runInBand`: 495 tests in 29 suites passed.
- `npm run test:integration -w app-api-gateway-backend`: 91 tests in six suites passed,
  using disposable PostgreSQL containers and real migrations.
- `npm run build -w app-api-gateway-backend` and the backend Docker build passed.
- Production frontend build with the public API URL and subpath passed.

Regression cases include overlapping groups, hundreds of pages per round,
candidate-cutoff equality, batch expansion, complete-query fallback, first-page
status and page totals, interval boundaries, midnight, invalid queries,
authorization, database failure, polling, and preserving old data after failure.

## Production measurements

Authenticated requests ran from the gateway container through the public HTTPS
origin. Credential values and response bodies were not printed.

| Measurement                                     | Summary  | Three bars concurrently |
| ----------------------------------------------- | -------- | ----------------------- |
| First successful measured cycle after readiness | 5,610 ms | 4,590 ms total          |
| Immediate repeat                                | 707 ms   | 501 ms total            |

All requests returned HTTP 200. The initial-request investigation had measured
23,163 ms for the summary at the same public route before optimization. These
are point-in-time observations with different cache and host-load conditions,
not a sustained latency guarantee. VM contention remains an infrastructure limit.

## Playwright MCP verification

Used the real production frontend and backend with an authenticated session:

- The dashboard rendered three pipelines, three bars and 360 slots in 1,774 ms
  in the measured browser load. No unavailable rows or console errors occurred.
- Network verification showed one summary request and exactly three requests
  with the aligned `from`/`to` interval, all HTTP 200; no day-history request was
  needed for initial dashboard rendering.
- A populated slot opened its real round detail, including the collection and
  delivery sections. The Status breadcrumb returned to the three bars.
- A slot linking to day history opened the real daily table, and its breadcrumb
  returned to the dashboard. The day table contained more than 120 rounds,
  confirming it retained full-day behavior.
- Without further interaction, two polling cycles advanced the UTC bounds by
  one minute and preserved all 360 slots without unavailable rows.
- Controlled browser-only fixtures supplemented those real-integration checks:
  a delayed empty response showed three loading bars followed by 360 empty
  slots; an HTTP 500 for ADM alone showed one unavailable row while the other
  two pipelines retained 240 slots. Removing the fixture restored all 360 slots
  from the real API. No production data was modified by these fixtures.

Final checks confirmed gateway health `healthy` with zero restarts, HTTP 200 for
the gateway page, and HTTP 200 with `{"status":"ok"}` for the story API. The
validation session was logged out and its session-storage credential was cleared.

The validation credential was transferred through a one-request loopback helper
without printing its value. The temporary credential file was deleted by that
helper. No credentials were added to source, reports, URLs or bundles.
