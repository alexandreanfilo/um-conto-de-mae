# Stage 2 Native Listening Specification

**Status:** Former stage-2-listening T18 deferred until Android and iPhone development builds are available. Audio configuration was prepared in T17; no runtime behavior is accepted yet.
**Scope source:** [ROADMAP.md](../../../ROADMAP.md), delivery 05N and native parts of stage 2.
**Engineering rules:** [AGENTS.md](../../../AGENTS.md).

## Problem Statement

Expo web proves the shared discovery and listening journey but cannot establish background audio, lock-screen controls, secure credential storage, or device interruptions. This feature accepts those behaviors separately on Android and iPhone without blocking the completed web milestone.

## Goals

- [ ] Prove native sign-in storage and one-player navigation on each affected platform.
- [ ] Prove sustained background and lock-screen playback on each affected platform.
- [ ] Prove interruption, headphone-disconnect, and failure recovery on each affected platform.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Web catalog and player acceptance | Owned by [stage-2-listening](../stage-2-listening/spec.md). |
| Real-content rights review and user testing | Stories and audio enter during user-test preparation under separate editorial review. Synthetic audio may be used for deterministic device proof. |
| New generation, recording, sleep timer, or offline download | Later roadmap stages own these capabilities. |

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Affected platforms | Android and iPhone each require their own development-build evidence | The user reported no device access on September 28 and deferred device proof on September 29, 2026; AGENTS.md requires platform-specific native validation. | Yes; user response and repository rules |
| Proof media | A controlled synthetic track of at least 15 minutes or a longer story to its natural end may be used for device endurance checks | Real stories and audio will be supplied during user testing; a deterministic fixture avoids making rights-cleared assets a prerequisite for technical proof. | Yes; user response |
| Publication state | No native result changes the rights or editorial requirements for publicly released content | Device proof checks playback behavior, not content licensing. | Yes; repository rules |

**Open questions:** None required to prepare this deferred feature. Device models, OS versions, and build identifiers must be recorded when the procedure runs.

## User Stories

### P1: Native account and listening continuity

**User Story:** As a parent and child, we want the selected story and adult session to behave consistently while moving around the native app.

**Acceptance Criteria**:

1. WHEN an adult signs in on Android or iPhone THEN the app SHALL keep the token in platform secure storage and restore the session according to the configured credential lifecycle after app restart. (NATIVE-01)
2. WHEN a listener starts another story or navigates between catalog, detail, and player on Android or iPhone THEN the app SHALL keep one player instance, stop the previous track, and preserve the active track position across navigation. (NATIVE-02)
3. WHILE the native player is visible the app SHALL expose accessible names and at least 44 × 44 logical-pixel hit areas for play, pause, skips, seek, and back controls. (NATIVE-03)

**Independent Test:** On each platform, sign in, restart, open two stories, navigate back and forward, and inspect the active player and accessible controls.

### P1: Background playback and interruptions

**User Story:** As a listener, I want audio to continue when the screen locks and to stop predictably when another device or app takes audio focus.

**Acceptance Criteria**:

4. WHILE a story is playing on Android or iPhone, WHEN the app backgrounds or the screen locks THEN audio SHALL continue for at least 15 minutes or to the natural end of a longer story. (NATIVE-04)
5. WHILE the screen is locked during a story on Android or iPhone the system controls SHALL pause, resume, and seek the active track without starting a second player. (NATIVE-05)
6. WHEN another audio source interrupts playback or headphones disconnect on Android or iPhone THEN the app SHALL pause the current track and require an explicit user action to resume. (NATIVE-06)
7. IF native media loading, seeking, or connectivity fails THEN the app SHALL show a recoverable localized error and SHALL not display a false playing state. (NATIVE-07)

**Independent Test:** Run the endurance, lock-screen, competing-audio, headphone-disconnect, and controlled-failure scenarios separately in Android and iPhone development builds. Record device, OS, app build, duration, observed state, and result for each scenario. Browser evidence is not a substitute.

## Edge Cases

| Case | Spec-defined outcome |
| --- | --- |
| Device unavailable | That platform remains pending; the other platform's result is recorded independently. |
| Duration unknown before metadata loads | Playback may begin; percentage seek stays disabled until duration is known. |
| Interruption or headphone removal | No automatic resume without a user action. |
| Track replacement | Old audio stops and the same app-level owner controls the new track. |

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| NATIVE-01 | Native account and listening continuity | Device | SecureStore adapter typechecked in web feature T13; runtime pending |
| NATIVE-02 | Native account and listening continuity | Device | App-level owner implemented in web feature T16; runtime pending |
| NATIVE-03 | Native account and listening continuity | Device | Shared controls tested on web in T16; native accessibility pending |
| NATIVE-04 | Background playback and interruptions | Device | Audio mode and plugin configured in web feature T17; endurance pending |
| NATIVE-05 | Background playback and interruptions | Device | Lock-screen metadata/controls configured in web feature T17; runtime pending |
| NATIVE-06 | Background playback and interruptions | Device | Exclusive audio session configured in web feature T17; interruption proof pending |
| NATIVE-07 | Background playback and interruptions | Device | Error UI tested on web in T16; native failure proof pending |

**Coverage:** 7 criteria, 7 assigned to platform-specific device proof, 0 unmapped. Former stage-2-listening LISTEN-22 and LISTEN-23 map to NATIVE-04/05 and NATIVE-06 respectively.

## Success Criteria

- [ ] Android development-build evidence passes NATIVE-01 through NATIVE-07.
- [ ] iPhone development-build evidence passes NATIVE-01 through NATIVE-07.
- [ ] Any native code correction receives the required browser Playwright MCP regression check, and an independent Verifier accepts this native scope.
