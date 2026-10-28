# Full-viewport scrolling and original-family branding

## Scope

Apply the next review increment only to `ui/redesign-pendev` on port 8082. Preserve the legacy worktree/8081, API, catalog eligibility and single playback owner.

## Decisions

- Give the application one full-viewport `ScrollView`. Catalog, detail, player and adult login render normal content instead of owning competing vertical scrollers.
- Position the measured header and mini player over that viewport, reserving their actual heights in the scroll content. The player screen retains its full controls instead of a second mini player.
- On web, leave the measured native scrollbar gutter outside the fixed controls. The track belongs to the entire viewport, not a middle panel. Native/overlay scrollbar visibility remains an operating-system/browser behavior.
- Preserve catalog state and its previous offset while navigating through detail/player/login. Reset other route entries and let the home mark return to the catalog top. This is view state, not listening history.
- Keep header, content and dock in logical document/focus order. Web wheel events over the fixed chrome still scroll the page; Home/End/PageUp/PageDown also work while a chrome button has focus. Preserve browser zoom gestures. Scroll padding keeps browser focus/scroll-into-view clear of the overlays.
- Replace the earlier imagined mother silhouette with the family from the existing 8081 mark: house, heart and mother with two children. Vectorize the supplied raster through Pen (`JXRvx`), reuse the generated book paths from `ES7uA`, and give the book a sage surface for small-size legibility. No new mother figure was drawn.
- Bundle `assets/brand/story-family.svg` and its matching TypeScript string for `SvgXml`. Retain the earlier asset as a design study, but the header imports only the family mark. The parity/local-vector tests now cover the active 21-path asset.

## Verification and limits

See [the MCP verification record](../validation/viewport-scroll-family-8082.md). Browser acceptance is not native-device acceptance. Real Android/iOS scrolling, safe areas, keyboards, interruptions and background audio remain pending. Final visual approval belongs to the user; this increment is not committed or deployed.
