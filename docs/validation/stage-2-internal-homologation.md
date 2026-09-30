# Stage 2 internal content homologation

**Verdict:** The [independent Verifier](../../.specs/features/stage-2-internal-homologation/validation.md) passed HOMO-01 through HOMO-04, and the feature completion gate passed.

**Scope:** Antônio and Piquenique are owner-recorded Portuguese audio for internal review. Their text authors and source permissions are unknown. The local manifest uses `DEVELOPMENT_ONLY`, `rightsNote: DEVELOPMENT_ONLY`, and `review.status: PENDING`. No production publication is authorized.

## Media and import

| Local recording  |             Size | FFprobe duration | Codec              | SHA-256                                                            |
| ---------------- | ---------------: | ---------------: | ------------------ | ------------------------------------------------------------------ |
| `Piquenique.m4a` |  2,738,804 bytes |     107.178604 s | AAC, 48 kHz stereo | `3d8e68e2d199a91a6e09ac972642e12b1c5d1fb556f3121fe4fbb5ae44f9308a` |
| `Antooonio.m4a`  | 16,717,496 bytes |     654.507396 s | AAC, 48 kHz stereo | `64f98aed37a226c42e7d1a9ed1c0a08af875563b8e02cbb01e6fd6bd3d5b3de5` |

FFprobe identified both as M4A. The backend image's `ffmpeg -v error -xerror -i ... -f null -` decoded both without error. The recordings and `homologation.local.json` are ignored by Git and omitted from the Docker build context; inspection of `/app/assets/catalog` in the rebuilt API container confirmed the recordings were absent. They were copied to `/tmp` in the isolated `stage2t19` API container for import.

An isolated local ADMIN imported the two-item manifest with `--development-preview`. Both returned `PUBLISHED` in this development database. Repeating the import returned `PUBLISHED` again with unchanged public Story IDs and selected tracks. `GET /api/v1/stories?page=1` returned Antônio (`158c5f19-917e-446f-946b-411445e6de0d`, 654,507 ms) and Piquenique (`39e047f4-bc93-4184-951f-d858131b8f93`, 107,179 ms). Existing synthetic fixtures also remain in this reused isolated database; a fresh database is appropriate for a focused user-test session.

## Gates

| Command                                                                                                                                                       | Result                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:unit`                                                                                    | 37 suites, 237/237 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend test:integration`                                                                             | 19 suites, 105/105 passed |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend typecheck`                                                                                    | Passed                    |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/backend lint`                                                                                         | Passed                    |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile typecheck`                                                                                     | Passed                    |
| `COREPACK_HOME=/tmp/story-corepack pnpm --filter @story/mobile lint`                                                                                          | Passed                    |
| `EXPO_NO_TELEMETRY=1 EXPO_OFFLINE=1 COREPACK_HOME=/tmp/story-corepack EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1 pnpm --filter @story/mobile build:web` | Web bundle exported       |

## Playwright MCP web session

The containerized Playwright MCP browser opened the running Expo web app at `http://localhost:8081` and called the real Compose API at `http://localhost:3000/api/v1`. The `stage2t19` database had preview visibility enabled. A second Expo attempt on port 8082 could not fetch the catalog because the local API CORS list permitted 8081; the final session used 8081 and had no unexpected failed requests.

- The catalog showed both titles, unknown author credit, and durations. `Emoção: Brincalhona` requested `emotion=playful` and showed Antônio; its detail showed the user-provided synopsis, `Fonte do texto não verificada; gravação para homologação interna`, and the localized category.
- Antônio's selected M4A returned HTTP 206 from the real media endpoint. The player showed 10:54, advanced while playing, paused at 0:08, and advanced to 0:23 after the 15-second skip. Back navigation returned to its detail and retained the catalog filter.
- `Emoção: Calma` requested `emotion=calm`; Piquenique appeared, opened with its synopsis and unverified-source text, and played through a second HTTP 206 media response. Its player showed 1:47 and advancing time.
- At 390 × 844, `document.body.scrollWidth` equaled the 390-pixel viewport. The three playback buttons measured 64 × 48, 72 × 72, and 64 × 48 CSS pixels. The final browser session reported zero console errors and one existing `props.pointerEvents` slider deprecation warning.

The provisional categories were chosen for discoverability during internal review. They are not editorial classification. Story text rights, production approval, story-specific artwork, and native playback remain unverified.
