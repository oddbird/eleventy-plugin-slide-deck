## v0.11.0 - 2026-12-18

- New: Support `slide.diff` for non-language-specific code diffs.
- Fix: Add `markdown-it` to the package dependencies.
  The plugin imports it, but it was only installed
  as a dependency of another package.
- Fix: Publish only the plugin files.
  Repository tool files (such as `.github/` and `.vscode/`)
  are no longer in the npm package.
- Fix: `<error-slide>` sets the slide `id`, like the other slide layouts.
- Fix: Building and rendering a slide no longer changes the slide data.
  Before this fix, a deck that rendered on more than one page
  could repeat content, such as the CodePen and demo links (#50).
- Internal: Add Vitest unit tests and build snapshot tests,
  and run them in CI.
  The demo site moves from `test/` to `demo/`.
- Internal: Update dev dependencies,
  and use Node 26 for development and publishing.
- Internal: Publish to npm with trusted publishing (OIDC)
  in place of a long-lived npm token.
  Releases now include provenance.
- Docs: Document the `@ignore` comment in `*.slides` and `*.deck` files.

## v0.10.1 - 2026-11-09

- Fix: Unescape all HTML code comments, not just the first one in a slide.

## v0.10.0 - 2026-07-02

- Breaking: Allow setting `slide-view`, `key-control`, and `follow-active`
  attributes when calling the `<build-deck>` component.
  The default `slide-view` is still `article`,
  but the others have been removed by default.

## v0.9.1 - 2026-05-26

- Fix: Use `@container` rather than `@media`
  for determining when slides can be full-height
  rather than using an aspect-ratio.

## v0.9.0 - 2026-05-15

- Breaking: Remove default `box-sizing` and only apply where needed
- New/Breaking: Add `--slide-font`, and more targeted…
  - `--slide-title-font`
  - `--slide-caption-font`
  - `--slide-note-font`
  - `--slide-line-height`
- Breaking: Slide colors and type are only used inside the slide canvas
  by default (`--slide-note-font` is not set by default)
- New: Add `slide.diff-html`, `slide.diff-css`, `slide.diff-js`,
  and `slide.diff-scss` as first-class languages for code slides.
- Fix: Improve diff styling in provided prism styles

## v0.8.0 - 2026-04-10

- Breaking: The `slide.title` property is no longer supported
  in the `<url-slide>` layout, use `layout.source` instead.
- Breaking: A slide with `slide.title` (or other general content)
  will prefer the `default` layout over the `url` layout.
- New: A new `<blank-slide>` is available using `layout:blank`,
  and can be styled with the `[slide-canvas=blank]` selector.

## v0.7.0 - 2026-02-24

- Fix: Styles for default content moved to the core stylesheet
- Breaking: Event slides use `slide.md` or `slide.webc`
  rather than a specialized `slide.details`
- New: Default slide accepts `canvas-type` attribute
- New: `<slide-content>` component renders the default
  slide title and content blocks
- New: `<content-block>` component renders `:slide-md` (markdown)
  and `:slide-webc` (webc/html) content blocks

## v0.6.0 - 2026-02-05

- Breaking: `[slide-content]` is `position: relative`
- Breaking: Default slide `md` and `webc` output
  are wrapped in `<slide-md>` and `<slide-webc>` elements
  rather than unnamed `<div>`s
  (both are `display: contents` by default)
- New: Allow `slide.place-content`, `slide.place-items`, `slide.padding`,
  & `slide.overflow` on all slide types.
- Fix: Better handling of slide overflow.

## v0.5.3 - 2026-02-02

- Fix: Previous version broke notes for `*.slides` data format.

## v0.5.2 - 2026-02-02

- New: The `*.deck` template uses the `*.11tydata.slides` format,
  returning markdown content of the notes,
  with any slides added to the data cascade
- Fix: Slide/deck format parser replaces `--\>` with `-->`
  inside `slide.html` and `slide.code` properties,
  so that it's possible to include HTML-shaped code comments
- New: Add basic HTML highlighting to the prism defaults
- Breaking: Change default view to `article`

## v0.5.1 - 2026-01-14

- Fix: Explicit slide colors override default slide-mode colors
- Fix: Use `webc-slide` for `browser-support` component,
  to avoid overflow issues
- Fix: Ensure that slide webc wrappers are removed
- Allow slides to resize when overflowing
- Docs: Correct the description of `slide.cite` in the README
- New: Boolean `slide.escapeHtml` property
  allows escaping HTML characters
  in unrecognized `slide.code` languages
- New: Add `*.11tydata.slides` format with yaml-structured comments
  in markdown (used for the `slide.note` property)
- New: A `slide.series` can either be a reference to known series data,
  or a directly nested series of slides
  (especially useful in the `*.11tydata.slides` data format)
- New: Lorem Picsum credit is added to placeholder images by default
- New: Add `slide-view=article` for reading slide-decks
- New: Include basic light/dark prism theme with slide theme styles

## v0.5.0 - 2025-12-17

- Breaking/Fix: `<support-slide>` extends
  `<img-slide>` when `slide.caniuse` is present,
  or `<embed-slide>` when checking `slide.support`.
  This ensures support for placement and style properties,
  and bundling of required styles.
- Breaking/Fix: `<embed-slide>` only overrides the natural dimensions
  of `<iframe>` and `<video>` embeds.
- Breaking: The `<slide-controls>` dialog header and content areas
  are renamed from `.panel-header`/`.panel-controls` to
  `[slide-dialog=header]`/`[slide-dialog=contents]`.
- Breaking: Re-arrange and rename default controls.
- Breaking: Remove unnecessary `slide-caption` slot.
- New: Provide list of basic keyboard shortcuts in control panel.
- New: `<slide-controls>` default slot for appending additional controls.
- New: `<embed-slide>` accepts `slide.place-content` and `slide.place-items`
  for managing placement of embeds.
- New: `<build-deck>` has a default `<slot>` rendered before the slides,
  `<slot name='after'>` after the slides,
  and `<slot name='controls'>` for overriding the default `<slide-controls>`.
- Fix: `<error-slide>` won't fail when missing slide data.
- Styles: All slide color variables are re-calculated on `[slide-canvas]`
  based on the color-scheme of the slide.
- Styles: Slide-focus buttons are part of the layout,
  rather than being absolutely positioned over top.
- Styles: Move image credit to the left,
  avoiding conflicts with slide-focus button.
- Styles: Buttons are inverted from their surrounding colors by default,
  use the `--slide-accent` color for focus/hover,
  and the `--slide-active` color when pressed.
- Styles: Resets are moved from `slides.contents` to `slides.base` layer.
- Styles: Move `@layer slide.theme` near bottom of the layer order
- Styles: `<slide-controls>` backdrop is darker with a blurred backdrop-filter.

## v0.4.0 - 2025-11-04

- New: optional `markdownFunctions.block` & `markdownFunctions.inline`
  configuration options. This allows you to use a custom markdown parser
  for rendering slides (beyond setting basic `markdownIt` options).
- Breaking: rename slide markdown filters
  `slideMDownBlock()` to `slideMarkdownBlock()` &
  `slideMDownInline()` to `slideMarkdownInline()` for clarity.
- Breaking: Update dependencies
- New: Show progress bar in speaker view
- Fix: Maintain slide aspect ratios in portrait mode slideshow view
- Fix: Remove extra wrapper elements on some slide types

## v0.3.0 - 2025-10-28

- Breaking: Image slides use `slide.credit` rather than `slide.cite`
  for displaying photo credit.
- Breaking: Remove new pen templates and `pen: new` behavior,
  since the use-case is simple to handle with known pens.
- Fix bug where `<pen-slide>` and `<demo-slide>`
  now extend `<embed-slide>` directly,
  including necessary styles.
- Add `slideDeck` collection (name can be configured).
- Pre-build slide data into `$data.slideDeck`
  with known slides/series references resolved,
  and slide layout determined (when not provided).
  This can be configured with an additional build function.
- Pre-build cited resources and CodePen demos into
  `$data.slideResources.cite` and `$data.slideResources.pens`.
  Both are filtered to include unique links,
  and return an array of inline markdown strings.
- Support explicit slide layouts with `slide.layout` property.
- Support series references with `slide.series` property
  (similar to `slide.known` but for referencing multiple slides).
- Add `<render-slide>` component for rendering slide data
  with a built-in layout.
- Simplify `<pen-slide>` to remove extra (never-documented) features,
  and add support for CodePen 2.0 pens.
- All slide types accept a markdown `slide.cite` property.
- Slides that have `slide.source`, `slide.name`, or `slide.url`
  will generate default `slide.cite` data
  if not provided explicitly.
- Quote slides will use either `slide.img` or `slide.avatar` data
  for rendering an avatar next to the quote.
- Add `<source-slide>` to display a resource with optional avatar/image.
  Since source information is allowed on all slide layouts,
  this is only the default when no other data is provided.
- Add `<error-slide>` to stop build failures
  when a slide component is rendered without `slide` data,
  and to render a json string when the data isn't recognized.
- Default slide deck theme supports both light and dark modes out of the box,
  using `light-dark()` so that control is left to the page.

Configuration Options…

- `collectionName` changes the name of the `slideDeck` collection,
  including every page with `slides` data.
- `buildFunction` (when provided)
  will be called on each slide during the build process.
  Use this to set additional layout types
  or make other slide-data alterations.
- `known.slides` (default `knownSlides`)
  and `known.series` (default `knownSeries`)
  establish where to look for slide and series source data.

Provided filters…

- Remove `placeHolder()` (use `slideImg()` without a path).
- Add `buildSlides()` for building out slide decks from any slide data.
- Change `slideStyles()` so that `color`, `background`, and `mode`
  are always allowed.

## v0.2.0 - 2025-04-25

- Add default theme
- Update docs
