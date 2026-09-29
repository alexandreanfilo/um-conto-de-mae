# 0001: Accept web listening before native device proof

**Status:** Accepted on September 29, 2026.

## Context

The stage 2 catalog, API, and Expo web player are implemented and exercised against the local backend. Android and iPhone development builds are unavailable. Real stories and audio will be supplied when user testing is prepared. Requiring device proof and production-ready content for the first web milestone would leave the completed browser experience without an independent acceptance result.

## Decision

- Stage 2 web listening has its own acceptance gate: a repeatable local development-preview import, real backend interactions, Playwright MCP browser flows, automated suites, and an independent spec-driven Verifier.
- Android and iPhone playback, lock-screen controls, interruptions, and native secure storage move to the separate `stage-2-native-listening` feature. Its platform claims remain pending until each development build is tested.
- Real stories and audio enter during user-test preparation. Every item still requires source and rights records, credits, editorial review, and valid final audio before publication. Synthetic fixtures remain development-only. Authorized artwork is optional for the technical web milestone because the catalog supports a placeholder.
- The final MVP definition retains native screen-free listening and real-content approval. Passing the web milestone does not assert either one.

## Consequences

The web milestone can close without Android/iPhone hardware or real stories. The native feature and user-test content review remain visible follow-up work. Future code changes to shared frontend flows still require Expo web Playwright MCP validation, and native behavior still requires the affected platform's development-build evidence.
