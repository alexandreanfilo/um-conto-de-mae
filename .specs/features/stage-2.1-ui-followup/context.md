# Stage 2.1 UI Follow-up Context

**Gathered:** September 30, 2026
**Spec:** [spec.md](./spec.md)
**Status:** Ready for design and implementation

## Feature Boundary

Rework the existing Stage 2 web/mobile screens to follow the four user-confirmed Stitch references while retaining the current REST catalog, login, and single playback implementation. Do not add product capabilities that appear only in the visual prototype.

## Confirmed References

| Target | Stitch screen | Local capture | Dimensions reported by MCP |
| --- | --- | --- | --- |
| Desktop night | `2f55da705c844e2e99d0caa0a352ede8` | `references/stitch-desktop-night.jpg` | 2560 × 2048 |
| Mobile night | `988edafe8952439a9f43248f12e1db02` | `references/stitch-mobile-night.jpg` | 780 × 3164 |
| Desktop day | `785a00d5fed8489c83ac1ec40351fdad` | `references/stitch-desktop-day.jpg` | 2560 × 2048 |
| Mobile day | `f8e950170f1c460c916f557cfa9efd1b` | `references/stitch-mobile-day.jpg` | 780 × 3152 |

All four screenshots were retrieved through the Stitch MCP on September 30, 2026. MCP returned HTML export download links, but those links returned 404 when fetched; the design theme and rendered captures are available. The project-level Stitch design theme specifies Plus Jakarta Sans headings/labels, Nunito Sans body, 1200px desktop content width, 32px artwork/card corners, and pill-shaped controls.

## Implementation Decisions

- Keep the references' order and hierarchy: brand/account/theme header, centered headline and support copy, quick discovery controls, featured story card, and compact playback dock.
- Make day/night a visible, accessible app-level theme choice. Default to day appearance and retain the choice across navigation for the current app session.
- Replace the Stitch prompt composer with static localized welcome copy and map discovery chips to the existing catalog filter API.
- Use actual catalog stories and their metadata in the featured/supporting cards. Keep pagination and current loading, empty, and retry behavior.
- Show the compact dock after playback has a selected story; the existing full player remains reachable from the dock.
- Use the existing login flow for adult account navigation. Do not add prototype-only bottom navigation destinations.
- Use original project-local artwork as a fallback when story artwork is absent. Do not copy the Stitch illustration as published story art.

### Explicitly excluded prototype controls

- AI/story prompt and voice input; these belong to later roadmap stages.
- Ambient rain/music, sleep timer, screen blackout, and unsupported frequency claims.
- Unsupported library/favorites or other destinations not present in the Stage 2 product contract.

## Agent's Discretion

- Preserve the same hierarchy on phone while stacking the featured card and turning filter groups into horizontally reachable chips.
- Use CSS/vector artwork where the imported story has no authorized artwork.
- Use devicePixelRatio 1 web viewports 390 × 844 and 1280 × 800 for browser review; compare corresponding day/night captures against the local references.
