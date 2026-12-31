# Set the bookmark button's fill in from the toolbar capsule's edge

## Summary

When an article is bookmarked, the bookmark button in the reading pane's toolbar
fills with the bookmark color all the way to the edge of its capsule. Set the fill
in, as Finder does for a selected toolbar button and as Xaga already does for
buttons that use `selected`.

### Evidence and examples

- Open an article, click **Article comment and bookmark**, and choose a color. The
  fill is a 2.25rem circle, the full height of the capsule. `bookmark.png` in the
  user guide shows it beside the Sidebar button, whose gray fill is set in.
- Measured in Chromium at a root size of 16px, the space between the fill and the
  button's edge is 0px on all four sides for a bookmark, and 4px on all four sides
  for the Sidebar button.
- `&[data-selected]` in `src/theme/buttonVariants.ts` sets the gray fill in with a
  transparent `0.25rem` border and `background-clip: padding-box`.
  `.BookmarkButton[data-bookmark-color]` in
  `src/components/content/Toolbar.module.css` sets its own background and has no
  inset.
- In a temporary copy, adding the same border and `background-clip` to the bookmark
  rule made every test below pass.

## Development style

**Agentic.** The inset matches one that Xaga already uses, and the tests measure the
painted result.

## Requirements

- The bookmark color fill is set in 0.25rem from every edge of the button, the same
  as the gray fill of a selected toolbar button.
- The inset is the same for every bookmark color, in light and dark appearance,
  under the pointer, and when the article's actions have their own toolbar row.
- The button keeps its 2.25rem box and takes clicks across all of it. Its icon
  keeps its size and position.
- The user guide images that show a bookmarked article's toolbar show the new fill,
  in light and dark appearance.

## Tests

`tests/toolbar-fill-inset.spec.ts` goes in `e2e/`. It compares the painted pixels of
a filled button with those of an unfilled button in the same capsule.

New behavior, which fails until the story is implemented:

- `a bookmark's fill stays clear of the capsule's edge`, in light and dark at widths
  1440 and 900: a red bookmark's fill starts 4px from each edge, with and without the
  pointer over it. At width 900 the article's actions have their own row.

Protection, which passes today:

- `the Sidebar button's fill stays clear of the capsule's edge`, in light and dark:
  the gray fill starts 4px from each edge.
- `a bookmarked button takes clicks across its whole box`: the button is 36px square
  and receives the pointer just inside each edge.

The existing `every button in a toolbar capsule fills the capsule` test in
`e2e/button-size.spec.ts` must also keep passing. It checks the buttons' boxes, not
their fills.

Not covered by the scripts: colors other than red, the icon's size and position, the
user guide images, and rendering in the app's WebKit view.

## Out of scope

- The size of the gray fill on selected toolbar buttons, which is already set in.
- The hover fill of buttons that are not selected.
- The bookmark colors.

## References

- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Browser capture](https://github.com/reedable/xaga/blob/main/docs/development/browser_capture.md),
  for regenerating the user guide images
- `src/components/content/Toolbar.module.css`
- `src/theme/buttonVariants.ts`
