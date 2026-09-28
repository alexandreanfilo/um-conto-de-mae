# Development starter catalog

`manifest.json`, `synthetic-tone.wav`, and `synthetic-art.svg` are synthetic development fixtures. They are not licensed story content. Every item has `collectionMode: DEVELOPMENT_ONLY`, `rightsNote: DEVELOPMENT_ONLY`, and `review.status: PENDING`. A normal import preserves them as private drafts.

Run `pnpm --filter @story/backend catalog:import -- --email <admin-email> --manifest assets/catalog/manifest.json` from a backend environment with PostgreSQL, `STORAGE_LOCAL_PATH`, and FFmpeg. The command prompts for the ADMIN password, prints only manifest IDs and `DRAFT`/`PUBLISHED`/`FAILED`, and can be repeated without changing Story or AudioTrack IDs. The runtime container includes the fixture assets at `/app/assets/catalog`.

For local browser testing only, start the local Compose API with `NODE_ENV=development` and run the same command with `--development-preview`. This requires the ADMIN password and records that actor as reviewer. The fixture Stories use `PUBLISHED` in that isolated development database so public screens can be exercised; they are not approved content and must not be copied to a production database. A production backend rejects preview publication, and public queries hide `DEVELOPMENT_ONLY` rows in production.

The public collection remains blocked until three to five real stories have documented source permissions, author and language credits, final decodable audio, permitted artwork, and an authenticated ADMIN review record. A future publication manifest must use stable `importId` values and `collectionMode: PUBLICATION`; validation of the manifest does not itself authorize publication. The importer must verify the actor, media bytes, source rights, and review before changing a Story to `PUBLISHED`.
