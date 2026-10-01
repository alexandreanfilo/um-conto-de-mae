# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Specify/Design)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - Assert every schema uniqueness contract with a duplicate write against the migrated database.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `schema` · harmful: 0
- features: stage-1-foundation
- evidence: validation.md M8 (schema)
- last seen: 2026-09-20T23:52:17Z

### L-002 - Query migrated database metadata to distinguish primary-key contracts from equivalent-looking unique constraints.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `schema` · harmful: 0
- features: stage-1-foundation
- evidence: validation.md M9 (schema)
- last seen: 2026-09-20T23:52:17Z

### L-003 - Validate storage root and ancestor symlinks for reads, writes, metadata, and deletion, and assert outside fixtures remain unchanged.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `storage` · harmful: 0
- features: stage-1-foundation
- evidence: FND-09 node-storage-file-system.ts:124 (storage)
- last seen: 2026-09-21T14:02:56Z

### L-004 - Test deletion of an existing object by asserting it becomes unreadable while another stored object remains unchanged.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `storage` · harmful: 0
- features: stage-1-foundation
- evidence: M5 node-storage-file-system.ts:66 (storage)
- last seen: 2026-09-21T14:02:56Z

### L-005 - Measure audio attenuation on the delivered mixed output rather than an independently filtered auxiliary fixture.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `audio` · harmful: 0
- features: stage-1-foundation
- evidence: M6 container-media-check.cjs:80 (audio)
- last seen: 2026-09-21T14:02:57Z

### L-006 - Verify resource cleanup by closing a Nest application that imports the real module, not only by calling service lifecycle hooks directly.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `database` · harmful: 0
- features: stage-1-foundation
- evidence: FND-07 database-lifecycle.integration-spec.ts:38 (database)
- last seen: 2026-09-21T14:02:57Z

### L-007 - Cover custom filesystem and repository adapter behavior with isolated unit tests in addition to real-boundary integration checks.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `backend` · harmful: 0
- features: stage-1-foundation
- evidence: FND-36 node-storage-file-system.ts:21 prisma-category-seed.repository.ts:11 (backend)
- last seen: 2026-09-21T14:02:57Z

### L-008 - Give container-backed setup an explicit bounded timeout and clean up partially initialized resources when startup fails.
- signal: `gate_fail` · recurrence: 1 feature(s) · scope: `integration` · harmful: 0
- features: stage-1-foundation
- evidence: database-lifecycle.integration-spec.ts:14 (integration)
- last seen: 2026-09-21T14:02:57Z

### L-009 - Assert exact accepted boundary values as well as neighboring rejected values for every input limit
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `auth/provisioning` · harmful: 0
- features: stage-1-foundation
- evidence: M7: apps/backend/src/auth/provisioning/provision-account.service.ts:40 (auth/provisioning)
- last seen: 2026-09-22T12:55:32Z

### L-010 - Assert exact accepted boundary values as well as neighboring rejected values for every input limit
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `auth/provisioning` · harmful: 0
- features: stage-1-foundation
- evidence: FND-16: apps/backend/src/auth/provisioning/provision-account.service.spec.ts:69-101 (auth/provisioning)
- last seen: 2026-09-22T12:55:32Z

### L-011 - Keep cleanup failures inside the generic error boundary and assert that dependency details never reach command output
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `auth/provisioning` · harmful: 0
- features: stage-1-foundation
- evidence: FND-32: apps/backend/src/auth/provisioning/provision-account.ts:62-64 (auth/provisioning)
- last seen: 2026-09-22T12:55:33Z

### L-012 - Give custom command entrypoints isolated unit coverage for argument, exit, output, and cleanup behavior
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `auth/provisioning` · harmful: 0
- features: stage-1-foundation
- evidence: FND-36: apps/backend/src/auth/provisioning/provision-account.ts:38-64 (auth/provisioning)
- last seen: 2026-09-22T12:55:33Z

### L-013 - Assert exact count boundaries with specification-owned test values instead of importing the production limit under test.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `backend-tests` · harmful: 0
- features: stage-1-foundation
- evidence: M1 (backend-tests)
- last seen: 2026-09-26T03:23:40Z

### L-014 - Assert both sides of exact time-window boundaries with specification-owned test values instead of production timing constants.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `backend-tests` · harmful: 0
- features: stage-1-foundation
- evidence: M2 (backend-tests)
- last seen: 2026-09-26T03:23:40Z

### L-015 - Assert timeout boundaries with specification-owned elapsed times instead of advancing clocks by the production timeout under test.
- signal: `surviving_mutant` · recurrence: 1 feature(s) · scope: `backend-tests` · harmful: 0
- features: stage-1-foundation
- evidence: M3 (backend-tests)
- last seen: 2026-09-26T03:23:40Z

### L-016 - For the Expo web player, exercise media load, play, and seek failures separately and verify each retry against the real API.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/mobile/src/features/player` · harmful: 0
- features: stage-2-listening
- evidence: LISTEN-20 (apps/mobile/src/features/player)
- last seen: 2026-09-29T20:53:19Z

### L-017 - Measure keyboard access, accessible names, and hit-box dimensions for every actionable control class in browser flows.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `mobile-ui` · harmful: 0
- features: stage-2.1-ui-followup
- evidence: P2 Accessibility 2 (mobile-ui)
- last seen: 2026-09-30T15:14:33Z

### L-018 - Translate visual-match criteria into measurable layout, color, typography, or screenshot-comparison outcomes.
- signal: `spec_precision_gap` · recurrence: 1 feature(s) · scope: `mobile-ui` · harmful: 0
- features: stage-2.1-ui-followup
- evidence: Browse 1 (mobile-ui)
- last seen: 2026-09-30T15:14:33Z

### L-019 - Custom interactive controls need an explicit visible focus treatment verified in the browser.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `mobile-ui` · harmful: 0
- features: stage-2.1-ui-followup
- evidence: P2 Accessibility 2; PlaybackDock.tsx:111-129 (mobile-ui)
- last seen: 2026-09-30T20:57:15Z

### L-020 - State viewport-specific typography roles in the acceptance criterion before asserting computed fonts
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `mobile` · harmful: 0
- features: stage-2.1-ui-followup
- evidence: UI21-04 (mobile)
- last seen: 2026-10-01T17:30:49Z

### L-021 - Exercise optional catalog artwork with a controlled response fixture and assert both image and fallback rendering
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `mobile` · harmful: 0
- features: stage-2.1-ui-followup
- evidence: UI21-10 (mobile)
- last seen: 2026-10-01T17:30:54Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
