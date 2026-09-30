# Stage 2.1 Stitch Reference Audit

**Audited:** 2026-09-30. **Source:** Google Stitch project `7311711338158675536`, via Stitch MCP `get_screen` and its HTML export links. The exported HTML files and JPEG captures in `references/` are read-only design evidence. Their demo data, inline scripts, remote images, and CDN dependencies are not application code or approved story content.

| Variant | Stitch node | Local capture | Local HTML | Reference frame |
| --- | --- | --- | --- | --- |
| Desktop night | `2f55da705c844e2e99d0caa0a352ede8` | `references/stitch-desktop-night.jpg` | `references/stitch-desktop-night.html` | 2560×2048 screenshot; compare at 1280 CSS px |
| Mobile night | `988edafe8952439a9f43248f12e1db02` | `references/stitch-mobile-night.jpg` | `references/stitch-mobile-night.html` | approximately 780×3152 screenshot; compare at 390 CSS px |
| Desktop day | `785a00d5fed8489c83ac1ec40351fdad` | `references/stitch-desktop-day.jpg` | `references/stitch-desktop-day.html` | 2560×2048 screenshot; compare at 1280 CSS px |
| Mobile day | `f8e950170f1c460c916f557cfa9efd1b` | `references/stitch-mobile-day.jpg` | `references/stitch-mobile-day.html` | approximately 780×3164 screenshot; compare at 390 CSS px |

The screenshots use roughly two image pixels per CSS pixel. Compare the entire vertical page, not just a 1280×800 or 390×844 viewport crop. Record browser viewport captures as well to check fixed dock and navigation overlap.

## Confirmed reference details and current gap

| Surface | Stitch evidence in exported HTML | Current Stage 2.1 result | Required change |
| --- | --- | --- | --- |
| Desktop background | Full-viewport fixed `#ambient-stars-canvas`; 95 animated white/gold stars at night, 65 warm stars by day; alpha oscillation through `requestAnimationFrame`, resize handler; broad blurred radial glows. | Flat themed background; no animated sky or comparable glow depth. | Add bounded web canvas layer, layered glows and native/touch fallback, with reduced-motion and visibility handling. |
| Desktop pointer | Star/glow cursor and particles following mousemove, with short fade and hover expansion. | System pointer only. | Add desktop fine-pointer treatment, avoiding keyboard/touch interference and excess particle growth. |
| Surfaces and typography | Translucent glass cards, blur around 24–28px, luminous borders/shadows; Plus Jakarta Sans plus Quicksand and Lora for selected desktop editorial roles. Mobile uses Plus Jakarta Sans and Nunito. | Basic surfaces and Plus Jakarta/Nunito only. | Match role-specific typography, glow, blur and contrast per variant with native-compatible fallbacks. |
| Desktop proportions | Narrow centered editorial stack around `max-w-2xl` (672px), surrounded by ambient background; a separate wider floating player. | Catalog shell reaches 1200px with oversized hero/card. | Rework shell widths, hero scale, gaps and card framing; measure actual bounds at 1280 CSS px. |
| Search capsule | `#oracle-input`, microphone image/button and sparkle submit integrated into the hero. Exported JavaScript cycles hard-coded stories after submit; microphone uses a fake delayed result. | Static greeting; no input or search action. | Add accessible text search over real published catalog through a bounded `q` API. Keep the microphone icon decorative until voice input has its own requirements. Never copy the prototype's mock result logic. |
| Featured artwork | Branded logo, watercolor story illustration, thumbnail, framed card, glows, and seven-second `translateY(-7px)` art float. | Code-native boat placeholder and simpler card; no reference image treatment or float. | Bundle approved brand art; retain an original story placeholder when no story-specific art is cleared. Match frame, crop, aspect ratio and subtle motion. |
| Playback affordances | Soundwave bars pulse at varied durations when active; icon highlights and small pulse indicators; bottom-centered fixed glass dock, approximately 94% viewport width up to `max-w-3xl`, timeline, play/pause, ±15s seek and timer text. | Dock occupies normal app layout and appears only after selecting a story. It has fewer visual effects. | Float dock above safe area using the existing playback owner. Show a paused real-story preview on entry, preserve loading/error state, and wire only supported controls. |
| Mobile composition | Compact fixed 64px header; logo, mode badge, bedtime control, avatar; radial gradients and stardust texture; prompt, quick chips, art, compact player and fixed five-icon bottom navigation. | Taller two-row header and giant hero push the feature below first fold; no prompt or bottom navigation. | Rebuild mobile order and scale at 390px; give functional destinations only to existing routes and controls. Keep unsupported reference items out of the actionable tree. |
| Motion and accessibility | Floating art, soundwaves, hover scale, pulsing accents, background star animation and cursor trail. | Most reference motion is absent. | Define durations/intensity and verify multiple rendered frames, reduced motion, keyboard focus, touch behavior and no obscured content. |

## Content and scope boundaries

- Stitch artwork URLs are remote `lh3.googleusercontent.com` prototype assets. Obtain and locally bundle only images whose use and story association are approved; otherwise keep an original fallback. The exported fictional story names must not replace API data.
- Frequency badges (432/528 Hz), ambient soundtrack, timer, blackout, and generated-story actions appear in the prototype. Stage 2 has no supporting contracts or validated claims for these. Do not present them as working capabilities in Stage 2.1.
- Mobile navigation labels for future features need a later product decision. The Stage 2.1 navigation may use supported theme, catalog, current player, and adult-account actions, with clear accessible labels; no dead buttons.
- Search is a text query of the existing public catalog. The API remains the source of truth for published eligibility, category filtering and pagination.

## Comparison checklist for implementation

1. Capture both appearances at desktop 1280×800 and mobile 390×844, plus full-page output at both widths. Compare header, hero, prompt, chips, featured art, supporting cards, dock, navigation and bottom spacing against each archived variant.
2. Measure centered editorial width, card/art frames, dock anchoring, viewport overflow and 44px targets in the running app. Record differences and any intentional platform adaptation.
3. Capture at least two separated animation frames for stars, art float and active soundwave; check reduced motion, page hidden state, touch fallback and browser errors.
4. Exercise real search, category combinations, pagination, detail and media controls through Playwright MCP and the live backend. Record controlled mocks separately for empty/error behavior.
