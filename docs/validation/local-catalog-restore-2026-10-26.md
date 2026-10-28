# Local catalog restoration — 2026-10-26

The local API at `http://localhost:3000/api/v1` initially hid three persisted synthetic stories because it ran in production mode. The untracked local `.env` now enables `NODE_ENV=development` and `STORY_DEVELOPMENT_PREVIEW_CATALOG=true`. PostgreSQL and the API run through Docker Compose; Expo web runs at `http://localhost:8081`.

The existing official importer, authenticated as a newly provisioned local ADMIN, imported `homologation.local.json` and its two local recordings. Both `internal-piquenique` and `internal-antonio` returned `PUBLISHED` for development preview. The manifest remains `DEVELOPMENT_ONLY` with pending review; this operation does not approve production publication. Recordings and credentials were not added to source control.

`GET /api/v1/stories?page=1` returned five items: Antônio (654507 ms), Piquenique (107179 ms), Moonlight One, Moonlight Two, and Moonlight Three. The existing synthetic records were preserved.

Playwright MCP exercised the running Expo web app against the real API:

- Opened Antônio details, started playback, and observed elapsed time advance. Paused at 0:21, advanced to 0:36 with the 15-second control, resumed, and paused again.
- Returned through story details to the catalog, opened Piquenique, and observed playback advance with a duration of 1:47. Paused at 0:16, advanced to 0:31, resumed, and paused again.
- Returned to the catalog with the paused Piquenique dock retained. Selected the Brincalhona filter; the real `emotion=playful` request returned HTTP 200 and the catalog displayed Antônio alone. Removed the filter after verification.
- Both real audio requests returned HTTP 206. Category, catalog, and detail requests returned HTTP 200. The browser reported zero console errors and two warnings.

No application code changed. Unit suites and native playback were not run for this local data and environment operation. Browser observations establish web playback behavior, not native background playback or editorial approval.
