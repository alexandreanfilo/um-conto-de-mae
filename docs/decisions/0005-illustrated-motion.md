# Illustrated motion polish for the redesign preview

## Scope

This decision applies to branch `ui/redesign-pendev`, worktree `/tmp/um-conto-de-mae-ui-redesign-pendev`, served on port 8082. The legacy main worktree and its port 8081 process are not modified by this increment. Backend data, APIs, publication rules and the audio owner remain unchanged.

## Decisions

- Fill the application viewport with a decorative day/night sky. Web uses a transparent canvas over the theme base, with a low-frequency sun/moon, clouds, colored atmosphere and softly varying stars. Native uses lightweight SVG symbols and opacity/translation animation. The player requests a quieter visual treatment.
- Stop decorative movement for reduced motion or background visibility. Hover responses additionally require a fine pointer; touch devices keep press feedback without sticky hover.
- Replace the tiny raster header mark with locally bundled generated SVG artwork and a two-line Fredoka wordmark. Pen study `ES7uA` is the source; `assets/brand/story-embrace.svg` is the editable asset and the TypeScript string is the runtime input to `SvgXml`. An isolated test checks that these stay in sync and contain no remote or raster resource.
- Use Lucide React Native symbols in colored, rounded icon medallions. Replace glyph-based theme, account, password, navigation and player controls. Discrete hover lift/tilt and press compression use transforms, without changing surrounding layout or adding an independent media timer.
- Use `react-native-svg` version 15.15.4 selected by Expo SDK 57 tooling, plus pinned `lucide-react-native`. Native development builds must include the compatible SVG module; a successful JS export is not device acceptance.
- Remove the separate search/password input outline and opaque inner rectangle. Normal field borders are transparent; a focus/error treatment remains available to keyboard and validation users.
- Move the illustrated layer inside its fixed, clipped cover on hover, for both featured/supporting stories and generic fallbacks. This is image motion, not authored character animation. Existing playback-camera phase still comes from the authoritative audio position.

The header mark from this increment is superseded by the original-family/book refinement in [decision 0006](0006-viewport-scroll-and-family-mark.md). The earlier SVG remains a study, not the active runtime mark.

## Reference boundary

Airbnb was treated as a general interaction inspiration, not a source of app icons or branding. A public-page inspection only reached its loading/skeleton presentation in the sampled capture. No Airbnb asset or implementation was copied into the application. The new mark was generated for this product; iconography comes from the installed open-source library.

## Verification

See `docs/validation/visual-polish-8082.md` for actual Playwright MCP tool calls, screenshots, live catalog/playback checks, motion measurements, touch emulation and remaining native limitations. This is not a production deployment or an editorial approval of story content.
