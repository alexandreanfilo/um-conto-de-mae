# Stage 2 Internal Content Homologation Specification

**Status:** Internal web preview passed [independent validation](validation.md) for all four criteria; production rights and native behavior remain separate gates.
**Scope source:** [ROADMAP.md](../../../ROADMAP.md), stage 2 content review, and the owner's September 29, 2026 description of two recordings for internal homologation.
**Engineering rules:** [AGENTS.md](../../../AGENTS.md).

## Problem Statement

Two owner-recorded Portuguese stories are available for internal testing. Their text authors and source rights are unknown, so they must remain development-only while the local web experience uses real, decodable audio. The existing starter importer requires three items even in development and the app displays category names and internal source identifiers verbatim.

## Goals

- Exercise Antônio and Piquenique in the local catalog and player with their supplied recordings.
- Keep their review pending and exclude their recordings and local manifest from source control and Docker images.
- Show clear Portuguese category and source information during internal review.

## Out of Scope

Production publication, public distribution, text-rights clearance, editorial approval, artwork approval, and native device verification are separate work.

## Assumptions & Open Questions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Recording rights | The owner supplied and recorded both voices for internal tests. | The owner stated this directly. | Yes |
| Text rights | Unknown; both items remain `DEVELOPMENT_ONLY` with pending review. | The owner does not know the text authors and excludes production publication. | Yes |
| Initial category | Piquenique uses `EMOTION:calm`; Antônio uses `EMOTION:playful`. | These provisional filters make both items discoverable without claiming editorial approval. | No; provisional |
| Artwork | Use the existing generic visual placeholder. | No authorized story-specific artwork was supplied. | Yes; existing roadmap direction |

**Open questions:** None blocks internal homologation. Text rights, final categories, and artwork require review before any production proposal.

## User Stories

### Internal listening review

**User Story:** As an internal reviewer, I want to find and play both supplied stories without implying that their texts are cleared for publication.

**Acceptance Criteria**:

1. WHEN a `DEVELOPMENT_ONLY` manifest contains exactly two valid pending-review items THEN the validator SHALL accept it; WHEN the same count is used for `PUBLICATION` or a development manifest has only one item THEN it SHALL reject the manifest. (HOMO-01)
2. WHEN an authenticated ADMIN imports the two supplied M4A files into a local development preview twice THEN the importer SHALL validate decodability, preserve Story IDs and selected final tracks, and keep the items unavailable to production catalog queries. (HOMO-02)
3. WHEN a reviewer uses Expo web against the local API THEN the catalog and detail SHALL show Antônio and Piquenique with localized provisional category and unverified-text-source information, and each selected recording SHALL play through the real media endpoint with pause and seek controls. (HOMO-03)
4. WHILE the supplied recordings and local manifest remain in the workspace, Git and the Docker build context SHALL exclude those files. (HOMO-04)

**Independent Test:** Run unit and integration gates, repeat the local import, inspect Git and image contents, then use Playwright MCP to filter, open, play, pause, seek, and navigate both stories against the real API.

## Requirement Traceability

| Requirement ID | Evidence target | Status |
| --- | --- | --- |
| HOMO-01 | `starter-manifest.ts` and its unit tests | Verified |
| HOMO-02 | Local import and repeat-ID record; catalog and media API | Verified |
| HOMO-03 | Expo web Playwright MCP record and localized resource | Verified |
| HOMO-04 | `.gitignore`, `.dockerignore`, Git status, and runtime image check | Verified |

## Success Criteria

- [x] The independent Verifier confirms HOMO-01 through HOMO-04 and the completion gate passes.

`PUBLISHED` in an isolated development-preview database is a local visibility state only; the recordings remain unapproved for production publication.
