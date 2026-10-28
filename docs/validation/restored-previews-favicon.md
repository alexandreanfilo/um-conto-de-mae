# Persistent previews and branded favicon

> Historical checkpoint record. Current persistent-worktree restoration and fresh verification are documented in [restored-refinements-8082.md](restored-refinements-8082.md). Earlier temporary paths, test counts and preview status below describe that earlier checkpoint.


## Running versions

- `http://localhost:8081/`: main `dc2b8de`, from `/home/alexandreanfilo/um-conto-de-mae`. No tracked or untracked source changes were made in main.
- `http://localhost:8082/`: recovered `ui/redesign-pendev` base `258e762`, from `/home/alexandreanfilo/um-conto-de-mae-ui-redesign-pendev`, plus the favicon configuration/assets and checks. Later lost visual/navigation refinements were not reconstructed by this startup task.
- Existing PostgreSQL/API containers were restarted, preserving their volumes and configuration. API health returns `{"status":"ok"}` on port 3000. Its existing CORS configuration allows 8081 and 8082; existing development-preview eligibility was preserved. No migration, seed or publication operation ran.
- Each Expo process uses its own worktree and explicit port, with `EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1`. Persistent process logs are in `/home/alexandreanfilo/.local/state/um-conto-de-mae/previews/8081.log` and `8082.log`.

## Favicon integration

The generated open-book/heart micro-mark uses forest `#40624C`, cream `#FFF8EB` and coral `#E8A48B`. Its SVG source and 512-pixel PNG are stored in `apps/mobile/assets/brand/`; `expo.web.favicon` points to that PNG. Expo generates and serves the ICO. The original export also remains beside the Pen document on Windows. These integration files now live in the persistent worktree, not `/tmp`.

## Actual Playwright MCP verification

Evidence: `evidence/restored-preview/restored-preview.jsonl`, screenshots and console records in that directory.

- Both URLs render their actual catalog using the running backend, including Antônio and Piquenique.
- Redesign opens Piquenique detail and returns to the catalog successfully.
- `http://localhost:8082/favicon.ico` returns HTTP 200, `image/x-icon`, and decodes as 48×48. Browser canvas sampling confirms background `[64,98,76,255]`, heart `[232,164,139,255]`, book `[255,248,235,255]`, and fully transparent corner `[0,0,0,0]`.
- Expo development HTML uses the standard implicit `/favicon.ico` lookup rather than an explicit icon link; the final probe accounts for that. The initial navigation-back selector was also scoped to the detail button because the recovered header uses the same accessible label.
- Redesign console: zero errors and zero warnings. Main console: zero errors and two existing React Native Web deprecation warnings for shadow props and `pointerEvents`; main was left unchanged.

## Checks

Passed: contracts build; mobile typecheck; lint; all eight unit tests (five existing playback and three favicon tests); web export; `git diff --check`. Dependencies were installed with `pnpm install --frozen-lockfile`, without changing the lockfile. No native-device acceptance is claimed; this change is web favicon/startup only. Browser favicon caching may require refreshing or reopening an existing tab.

The favicon integration and evidence remain uncommitted in the persistent worktree for review. No remote push or automatic commit was performed.
