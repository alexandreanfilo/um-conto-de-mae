# Picture-book listening and adult-access revision

## Status

Implemented and exercised in Expo web through Playwright MCP. Native runtime verification and editorial approval remain pending. This extends the first catalog increment in decision 0003 and does not change backend ownership, contracts, publication rules or deployment.

## Decisions

- Share the cream/sage and indigo/gold semantic palette, Fredoka headings, Nunito Sans body and local concept covers across catalog, detail, full player, dock and login.
- Replace the redundant bottom navigation and preview dock with explicit back/explore actions and a dock shown only after a real playback selection. The dock stays available on catalog, detail and adult access, but never duplicates the full player. Its measured height reserves layout space, including when text wraps; the existing SafeAreaView remains the native boundary.
- Keep one app-level `usePlayback` owner and one lazily allocated audio adapter. Selecting a different story replaces the source on that adapter. Merely inspecting another detail does not change the playing story. Returning from the full player always opens the detail of its actual selected story.
- Expose explicit `ended` state in `PlaybackStatus`, reported from the HTML media ended flag and retained from Expo's completion event. Completion is not inferred by rounding elapsed time. Replay resets the completed track to its beginning.
- Use a native HTML range control for web, with an accessible name, actual value/bounds, value text, focus outline, five-second arrow steps, and Home/End. Retain the community slider in the native platform entrypoint, with adjustable accessibility actions. Neither allocates or owns media.
- Derive the subtle cover-camera phase from the real audio position (32-second cycle, maximum four-percent scale) rather than an independent animation clock. A seek recalculates the phase. Pause/completion freezes the image; reduced motion uses a static frame. Foreground and viewport visibility suspend cosmetic movement. This does not claim authored chapter/character animation or editorial timing markers.
- Place credits/source after the primary listening action. Display categories and metadata from the API without inventing author/narrator information.
- Theme the adult login and keep catalog access public. Validate empty password/email locally, preserve fields on error, prevent simultaneous submissions, retain secure credential storage and support password visibility. No real account was provisioned or authenticated during this implementation.

## Verification boundary

The implementation was exercised through the installed official `@playwright/mcp` stdio server, invoked by a JSON-RPC client from WSL. This is an actual MCP session, not an assertion that direct Playwright scripts replace MCP. Raw tool-call results, browser snapshots, screenshots, console and request logs are kept in `docs/validation/evidence/final-redesign/`.

Native adapter completion/replay is additionally covered with isolated doubles; that does not establish native background-audio or accessibility correctness. Android/iOS development-build testing remains required. Authentication success with a real account was not tested. Negative login and network/media scenarios use explicitly documented browser-local interception; ordinary catalog and playback flows use the real API and media.
