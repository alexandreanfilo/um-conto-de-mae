# Stage 2 Listening Context

**Gathered:** September 28, 2026
**Specification:** [spec.md](./spec.md)
**Status:** Web-first delivery order confirmed by the user; native proof and real-content user testing are separate.

**Execution update:** The user approved sequential batch agents and confirmed that no rights-cleared story, audio, or artwork is available. Stage 2 uses synthetic development fixtures. On September 29, 2026, the user made complete web listening the first objective, deferred Android and iPhone device proof, and said real stories and audio will be supplied during user testing. Public-content approval remains separate from technical web acceptance.

## Feature Boundary

Stage 2 delivers a documented child/parent experience, a small published starter catalog, and a single listening player. It uses preprocessed audio; generation, recording, timers, subscriptions, and editorial production remain later work.

The current feature's completion gate covers the web experience with a local development-preview catalog. [Native listening](../stage-2-native-listening/spec.md) holds the device-only acceptance criteria. User testing will use real stories and audio once each item's origin, rights, credits, review, and final-media validation are recorded; placeholder artwork is acceptable until authorized art is available.

## Implementation Decisions

### Supplied visual reference

- The user explicitly selected Stitch screen `projects/7311711338158675536/screens/2f55da705c844e2e99d0caa0a352ede8` as the implementation and design reference.
- The screen is a desktop composition titled “Um Conto de Mãe - Variação 1: Santuário Noturno & Dock Flutuante” at 2560 × 2048. It presents a midnight backdrop, centered story prompt, featured story card, and floating player dock.
- The source HTML uses midnight shades `#070a14` and `#0A0F1D`, starlight `#F3C969`, mist `#e2e8f0`, and Plus Jakarta Sans. The project theme separately describes a warm cream day surface and midnight blue primary. Stage 2 uses the night screen for listening and the warmer project palette for discovery.
- The proposed adaptation keeps a calm story card, readable title/credits, low-light player, and large play/skip controls. Source controls for AI prompt, voice input, rain, sleep timer, blackout simulation, and claims about 432 Hz are excluded by the roadmap boundary.

### Audience and parental interaction

- User-confirmed audience: ages 3–6 with an adult present. The plan assumes low reading ability. Adult handles login and confirms selection; child can select recognizable illustrated cards and operate basic playback.
- Adult account navigation is visually distinct from the child discovery/listening path. It is a usability distinction, not a security gate; biometric/PIN controls remain stage 7.

### Agent's Discretion

- Choose an accessible responsive translation of the desktop reference for portrait phones, tablets, and web.
- Choose a small icon and illustration treatment consistent with licensed starter assets and the existing translation-resource rule.

### Undiscussed Gray Areas and Assumptions

- Filter combination, import publishing, and how far to adapt Stitch are recorded explicitly in the specification's assumptions table for review.

## Specific References

- Stitch screen `projects/7311711338158675536/screens/2f55da705c844e2e99d0caa0a352ede8` supplied by the user; read through Stitch MCP on September 28, 2026.
- `ROADMAP.md` stage 2 controls product scope and now separates the web milestone from native playback acceptance.

## Deferred Ideas

- Generative prompt and voice input: stages 5 and 6.
- Ambient audio, sleep timer, and simulated screen blackout: require a separate product decision and acceptance criteria.
