# Gateway API route and initial status latency — 2026-10-29

## Delivered route

The public gateway API base URL is now `https://octoble.com/apigateway/api`.
Caddy strips `/apigateway/api` and proxies the remaining path to the unchanged
gateway service on loopback port 3000. The deployed frontend bundle and the
repeatable bundle adaptation script use the new base URL.

Verified on the actual OCI service:

- Authenticated `GET /apigateway/api/status/pipelines`: HTTP 200, three
  pipelines, 727 bytes, 23,163 ms including reading the response body.
- Playwright MCP: loaded the gateway page, submitted an invalid token and
  observed its request to the new API path, HTTP 401 and the invalid-token UI.
  No unexpected resource or JavaScript errors were observed in that session.
- Regenerated a copy of the original gateway bundle with the adaptation script;
  verified the new URL, absence of `/gateway-api` and the preserved preload prefix.
- Caddy accepted the deployed configuration reload.

Credentials were read at runtime from the gateway container for timing checks;
no credential values were included in diagnostic output or persisted here.

## Findings

The frontend timeout is `DEFAULT_TIMEOUT_MS = 15_000` in
`apps/frontend/src/api/client.ts` of the adjacent `app-api-gateway` repository.
The backend pool has a separate 30-second statement timeout. The frontend stops
waiting before some valid API responses complete.

Sequential baseline timings from the gateway container:

| Request                                   | Status | Full response time | Bytes |
| ----------------------------------------- | ------ | ------------------ | ----- |
| Direct loopback API, original status path | 200    | 19,385 ms          | 727   |
| Public HTTPS, former API path             | 200    | 26,103 ms          | 727   |
| Public HTTPS, new API path                | 200    | 23,163 ms          | 727   |

These sequential measurements are not a controlled estimate of proxy overhead.
The direct request already exceeds 15 seconds, demonstrating that the proxy is
not the sole source of the delay. The small JSON response does not suggest a
payload-size bottleneck.

`StatusService.listPipelines()` requests the latest run and the latest 20 rounds
for each active pipeline concurrently. `StatusRepository.roundsSql()` first
groups all matching pages in the 30-day window and only then applies `LIMIT 20`.
The database contained approximately 575,000 run rows in the October partition,
65,989 distinct round groups in the inspected window and a 294 MB total relation
size for that partition.

A read-only `EXPLAIN (ANALYZE, BUFFERS, TIMING OFF)` of the representative
round-grouping query for one active pipeline showed:

- 337,269 rows entering aggregation; another 237,509 rows rejected by the filter
  during the partition's group-ID index scan.
- 22,198 aggregated groups sorted to return just 20.
- 24,067 buffer reads (about 188 MiB at 8 KiB per page).
- 10,004.995 ms execution time, plus 84.454 ms planning.

The representative query retained the same grouping, first-status ordering and
latest-round selection pattern; it was not a full end-to-end API benchmark.
`pg_stat_activity` also showed concurrent status aggregations waiting on
`DataFileRead`. OCI host contention contributes: two `vmstat` intervals showed
63–67% CPU steal. PostgreSQL is limited to 256 MiB and the entire VM has 952 MiB
RAM; this further limits its ability to cache the run history. The snapshot
does not establish sustained resource saturation over the whole day.

## Optimization experiment and remaining work

A read-only experiment first selected the newest 1,024 pages using the existing
`(pipeline_id, created_at DESC)` index, then aggregated all in-window pages of
the candidate groups using the existing group-ID index. It aggregated 1,035
rows into 76 groups and returned 20 rows. The plan used 16 buffer reads and took
3,299.548 ms, plus 306.408 ms planning. Cache conditions and host contention
varied, so this is evidence for reducing query work, not a guaranteed speedup.

The production query was not changed. A safe implementation should expand the
candidate-page batch until the twentieth complete group's start time is at or
after the candidate cutoff, or until the window is exhausted; otherwise it must
fall back to the complete query. A fixed page limit alone can omit recent rounds
when one round has many pages or when groups overlap. Preserve the existing
one-hour round slack, delivery slack, earliest-page status and complete delivery
counts, and cover those cases in repository integration tests.

This approach can use current indexes without a schema migration. Additional
work on day-history queries may be needed: those intentionally request the
whole window. Benchmark them separately and consider request coalescing only
with explicit freshness and error semantics. Do not treat a larger frontend
timeout as a database optimization.

No gateway source, database schema, index, pipeline definition, delivery state,
or frontend timeout was changed during this investigation. The gateway source
repository remained clean at that point. The query optimization was subsequently
implemented and deployed; see the [follow-up validation](2026-10-29-gateway-status-window.md).
