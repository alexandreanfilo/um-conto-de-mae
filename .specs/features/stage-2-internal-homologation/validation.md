# Stage 2 Internal Content Homologation Validation

## Validation: PASS

**Date:** 2026-09-29  
**Spec:** `.specs/features/stage-2-internal-homologation/spec.md`  
**Diff range:** `286df54..c2bb1af`  
**Verifier:** independent sub-agent (author ≠ verifier)  
**Verdict:** PASS — HOMO-01 through HOMO-04 (4/4)

## Spec-anchored outcomes

| Criterion | Expected outcome and evidence | Result |
| --- | --- | --- |
| HOMO-01 | `apps/backend/src/import/starter-manifest.ts:49-55` sets a two-item development minimum and a three-item publication minimum. `apps/backend/src/import/starter-manifest.spec.ts:37-57` asserts acceptance of two development items, rejection of two publication items with `ManifestValidationError('manifest', 'items')`, and rejection of one development item with the same error. `apps/backend/src/import/starter-manifest.ts:114-127` requires pending review for development content. | PASS |
| HOMO-02 | The local manifest specifies both recordings, stable import IDs, `DEVELOPMENT_ONLY` rights, and pending review (`apps/backend/assets/catalog/homologation.local.json:1-31`; file is ignored). `apps/backend/src/import/starter-import.service.ts:28-47` checks ADMIN, validates the manifest, imports final audio, and requires explicit preview. `apps/backend/src/catalog/import/starter-catalog.service.ts:71-92` requires a valid final track and refuses development preview in production. `apps/backend/test/starter-import.integration-spec.ts:71-82` asserts repeated import preserves Story IDs and selected track IDs. The actual two-recording repeat and HTTP catalog durations/IDs are recorded at `docs/validation/stage-2-internal-homologation.md:14-16`. Production visibility is disabled by `apps/backend/src/catalog/catalog.module.ts:27-32` and filtered by `apps/backend/src/catalog/stories/list/prisma-story-list.repository.ts:7-15`, `apps/backend/src/catalog/stories/detail/prisma-story-detail.repository.ts:7-17`, and `apps/backend/src/catalog/publication/catalog-selection-query.ts:12-19`. | PASS |
| HOMO-03 | `apps/mobile/src/locales/pt-BR.ts:1-8,41-48` maps provisional category labels and the internal unverified source prefix to Portuguese review copy. `apps/mobile/src/features/catalog/list/CatalogScreen.tsx:150-162` and `apps/mobile/src/features/catalog/detail/StoryDetailScreen.tsx:101-126` render that copy. The implementer's Playwright MCP record at `docs/validation/stage-2-internal-homologation.md:30-37` documents both filter/detail flows, real API media responses (HTTP 206), playback of each M4A, Antônio pause and seek, back navigation, mobile viewport controls, and console/network observations. I reviewed the record; I did not run a new browser session. | PASS |
| HOMO-04 | `.gitignore:16-18` and `.dockerignore:12-13` exclude the local recordings and `*.local.json` manifest. Fresh `git check-ignore -v` matched all three files, while `git ls-files apps/backend/assets/catalog` listed only README and synthetic fixtures. Fresh `docker exec stage2t19-api-1 find /app/assets/catalog` listed only those four tracked files. The previously rebuilt image inspection is recorded at `docs/validation/stage-2-internal-homologation.md:12`. | PASS |

## Fresh gates and media checks

| Check | Outcome |
| --- | --- |
| `python3 .codex/skills/tlc-spec-driven/scripts/validate_spec.py stage-2-internal-homologation` | 0 errors, 0 warnings |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit` | 37 suites; 237/237 tests passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:integration` | 19 suites; 105/105 tests passed |
| Backend and mobile `typecheck` and `lint` | Passed |
| Expo `build:web` with the local API URL | Exported successfully |
| SHA-256 of both local M4A files | Matches `docs/validation/stage-2-internal-homologation.md:9-12` |
| Container FFprobe of temporary copies | Piquenique 107.178604 s; Antônio 654.507396 s |

The backend unit count increased from 234 before this feature to 237; no tests were removed. The integration suite remained at 105 tests. The host lacks FFprobe, so the fresh probe used the backend container; the earlier full decode result is documented at `docs/validation/stage-2-internal-homologation.md:14`.

## Discrimination sensor

The real tree was clean before and after the sensor. Both mutations ran only in a detached `/tmp` worktree at `c2bb1af`, which was removed after testing.

| Behavior-level mutation | Targeted assertion and result |
| --- | --- |
| Set development minimum from 2 to 1 at `apps/backend/src/import/starter-manifest.ts:49`. | Killed: `apps/backend/src/import/starter-manifest.spec.ts:52-57` failed because one item was accepted. |
| Set publication minimum from 3 to 2 at `apps/backend/src/import/starter-manifest.ts:49`. | Killed: `apps/backend/src/import/starter-manifest.spec.ts:43-49` failed because the error changed from invalid `items` to invalid `review`. |

**Sensor result:** 2/2 killed; 0 survived.

## Quality and limits

The change is scoped to local fixture import count, review copy, exclusion rules, and documentation. The existing ADMIN, media validation, preview, production exclusion, and final-track boundaries remain in use. No new backend path lacks a unit assertion. The Playwright MCP record is observational evidence from the implementer, not a session executed by this Verifier. Piquenique's separate pause/seek sequence, a production-mode endpoint query against a database containing these two rows, native playback, text rights, editorial approval, and artwork approval were not repeated or established here. They do not change the 4/4 internal-preview verdict; production publication remains outside this specification.
