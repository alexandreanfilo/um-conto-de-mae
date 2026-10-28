# Picture-book catalog revision

## Status

Accepted for an incremental implementation. The original first-slice Playwright MCP blocker was subsequently resolved for the flows recorded in [the listening validation](../validation/pen-final-listening.md). Decision 0004 extends this catalog slice to the remaining screens; native verification and final user approval remain pending.

## Context

The approved Pen document `um-conto-de-mae.pen` supersedes the earlier Stitch catalog presentation for this revision. Use only the `FINAL` frames. Primary references: `Ga1dj` (mobile day catalog), `XOE2r` (mobile night catalog), `IK1U3` (desktop day catalog), and `zhbco` (desktop night catalog). The other final screens are follow-up work, not delivered by this increment.

## Decision

- Keep the existing Expo application, typed catalog API, authentication and authoritative playback owner.
- Use Fredoka Medium for headings and Nunito Sans for body/action labels. Share semantic theme tokens between platforms and appearances.
- Use cream/sage by day and deep blue/gold by night. Lilac supports secondary actions; primary text/action colors retain sufficient contrast.
- At widths of 1100 px and above, show discovery/supporting stories on the left and the featured story on the right. Below that, stack discovery, feature and supporting stories in one column. Both appearances have identical structure.
- Group categories by the existing three dimensions. Expand an inline panel rather than hiding options in a horizontal overflow strip. Keep one selected value per dimension, matching the current API; selection is not a new backend capability.
- Preserve seven-result publication ordering and existing eligibility rules. Do not hide fixtures by matching their names or invent editorial categories missing from the summary contract.
- Display durations consistently with the player (whole elapsed seconds, not rounded-up minutes).
- Differentiate an unfiltered empty catalog, a search/filter with no matches, and request failure. Retry the real endpoint and preserve query/filter state across navigation.
- Use image assets locally in the frontend. API-provided `artworkUrl` takes precedence. On failure or absence, use concept art for the matching `Piquenique`/`Antônio` title; unknown stories retain the existing original fallback.
- The two bundled images are AI-generated concept art from the approved design session, not evidence of copyright clearance for the story text/audio and not published backend assets. Source Pen assets are `images/generated-4.png` and `images/generated-3.png`. No database records are modified.
- `StoryCover` moves only a playing, visible, non-thumbnail image; reduced motion or a background page stops movement. Pause freezes its camera. This increment is a cosmetic slow camera effect, not narrative timing synchronized to audio markers.

## Consequences and next increments

`ActionButton` and `StoryCover` are reusable presentation components. The legacy detail, full player, login, navigation and playback dock remain structurally unchanged for incremental review, although shared palette/heading tokens affect their existing consumers. They still need the approved redesign, coherent artwork, accessible seek controls, completion states and simplified navigation/dock. The catalog still exposes all real API items, including development fixtures, until an authorized editorial/environment decision removes them.

The catalog deliberately has no decorative microphone, continuous background/cursor animation, new API calls or audio instances. The existing preview dock and mobile navigation remain during this increment; their removal/replacement belongs to the player/navigation increment.

## Verification

Follow `AGENTS.md`. Type checking, lint, static export and supplemental integrated-browser CDP checks do not substitute for the required Playwright MCP session or native device verification. See the validation record for exact outcomes and outstanding work.
