# STATE

## Decisions

No new project-level decisions have been approved. `AGENTS.md` and `ROADMAP.md` remain authoritative. Stage 1 planning defaults are recorded in the feature specification for review.

## Handoff

- **Feature**: `stage-2-internal-homologation`; Stage 1 and the 21-criterion Stage 2 web scope remain independently verified.
- **Phase / Task**: The two-recording internal preview follow-up is implemented; independent verification is pending. Former T18 native device proof remains in a separate feature.
- **Completed**: Two owner-recorded M4A files pass FFmpeg decoding and appear in the isolated local preview with pending review, stable Story/final-track IDs, and real HTTP 206 playback. Two-item development import and localized web metadata were exercised with Playwright MCP; backend unit, integration, lint, typecheck, and Expo web build passed. User recordings and the local manifest are ignored by Git and excluded from Docker images.
- **In-progress**: Dispatch an independent Verifier for HOMO-01 through HOMO-04 and run the feature completion gate.
- **Next step**: After the internal-preview verdict, prepare text rights and editorial metadata if production publication is ever proposed. Validate native behavior when Android and iPhone development builds become available. Continue later MVP stages according to `ROADMAP.md`.
- **Blockers**: Text authors and source permissions are unknown, so these two stories are internal-only. Android and iOS development builds are unavailable for the separate native feature. Neither blocks internal web homologation.
- **Uncommitted files**: None after the follow-up implementation commit; the two M4A files and `*.local.json` manifest are intentionally ignored.
- **Branch**: `main`
