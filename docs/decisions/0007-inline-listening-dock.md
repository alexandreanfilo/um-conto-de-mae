# Inline listening with an entering persistent dock

## Scope

User-requested navigation refinement for `ui/redesign-pendev`, port 8082 only. No backend, dependency, legacy 8081 or audio-adapter changes.

## Decisions

- Listening starts in place on the story detail. Do not navigate, reset scrolling, replace the cover or resize the story composition when the listen action is pressed.
- Keep the dock absent before the first selection. Once selected, reveal it with a 360 ms upward translation/fade using cubic easing. Stop animation on cleanup; settle immediately for reduced motion or background visibility. Switching stories updates the same mounted dock without another entrance.
- Retain `PlayerScreen.tsx` and the corresponding Pen designs for future use, but remove the full-player route from active navigation. The dock's metadata returns to the playing story, not to the large player; activating it on that same detail preserves its scroll position.
- Put play/pause, loading, retry, completion/replay, ±15-second controls and the existing accessible seek control in the persistent dock. Keep it compact, with a metadata/control row and a 44-pixel seek row. Measure its height and reserve bottom space in the existing viewport scroller.
- Share the detail/dock action presentation through `playbackAction`. Initial listen selects; the same story can pause/resume/retry/replay without resetting the audio owner. An already-playing buffered track remains pausable.
- Keep one authoritative `usePlayback` and adapter. Animation is decorative; it neither starts a second audio object nor owns a media clock. Reduce the sky's activity while narration is playing.
- Exclude input/slider targets from the fixed-chrome page-key forwarding. Home/End on the seek range must seek, not scroll the page. Keep keyboard focus on the action the user chose; do not move it into the dock automatically.

## Verification

See [inline listening verification](../validation/inline-listening-8082.md) for actual Playwright MCP interaction, live media, measured geometry/animation, touch/reduced-motion probes and controlled failure recovery. Real Android/iOS device acceptance and final visual approval remain pending. This is an uncommitted preview, not a production deployment.
