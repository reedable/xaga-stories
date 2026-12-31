# Set toolbar button fills in from the edge of their group

## Summary

A button in a toolbar capsule fills the capsule from edge to edge when the pointer is
over it, and so does the bookmark button when the article has a bookmark color. Set
every such fill in, as Finder does and as Xaga already does for a button that is
`selected`.

### Evidence and examples

- Put the pointer over any button in the Sidebar, list, or reading pane toolbar. Its
  gray fill is a 2.25rem circle, the full height of the capsule.
- Open an article, click **Article comment and bookmark**, and choose a color. The
  color fills the same circle. `bookmark.png` in the user guide shows it beside the
  Sidebar button, whose fill is set in.
- Measured in Chromium at a root size of 16px, the fill under the pointer and the
  bookmark's fill both reach the edge of the button on all four sides. The selected
  Sidebar button's fill starts 4px from each edge.
- The fill under the pointer is MUI's default for an icon button.
  `docs/conventions/interface/ui_styling.md` says that a button has no hover change,
  which does not match.
- `&[data-selected]` in `src/theme/buttonVariants.ts` sets the gray fill in with a
  transparent `0.25rem` border and `background-clip: padding-box`. In a temporary
  copy, giving every icon button in a capsule the same two properties made all the
  tests below pass.

## Development style

**Agentic.** The inset matches one that Xaga already uses, and the tests measure the
painted result.

## Requirements

- In a toolbar capsule, the fill of an icon button is set in 0.25rem from every edge
  of the button when the pointer is over it, when it is selected, and when it shows a
  bookmark color. This holds in light and dark appearance, and when the article's
  actions have their own toolbar row.
- One rule sets the inset for all three.
- The buttons keep their 2.25rem boxes and take clicks across all of them. Their icons
  keep their size and position.
- Buttons outside toolbar capsules do not change.
- `ui_styling.md` describes the fill under the pointer and the inset.
- The user guide images that show a bookmarked article's toolbar show the new fill, in
  light and dark appearance.

## Tests

`tests/toolbar-fill-inset.spec.ts` goes in `e2e/`. It compares the painted pixels of a
filled button with the same button before it filled, or with an unfilled button in the
same capsule.

New behavior, which fails until the story is implemented:

- `the fill under the pointer stays clear of the capsule's edge`, in light and dark at
  widths 1440 and 900: for every enabled icon button in a capsule that is not selected,
  the fill starts 4px from each edge.
- `a bookmark's fill stays clear of the capsule's edge`, in light and dark at the same
  widths: a red bookmark's fill starts 4px from each edge, with and without the pointer
  over it. At width 900 the article's actions have their own row.

Protection, which passes today:

- `the Sidebar button's fill stays clear of the capsule's edge`, in light and dark:
  the gray fill starts 4px from each edge.
- `a bookmarked button takes clicks across its whole box`: the button is 36px square
  and receives the pointer just inside each edge.

The existing `every button in a toolbar capsule fills the capsule` test in
`e2e/button-size.spec.ts` must also keep passing. It checks the buttons' boxes, not
their fills.

Not covered by the scripts: bookmark colors other than red, the icons' size and
position, the user guide images, and rendering in the app's WebKit view.

## Out of scope

- Round toolbar buttons that stand alone, such as Search, whose fill is their surface.
- The colors of the fills.

## References

- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Browser capture](https://github.com/reedable/xaga/blob/main/docs/development/browser_capture.md),
  for regenerating the user guide images
- `src/components/ToolbarControls.module.css`
- `src/components/content/Toolbar.module.css`
- `src/theme/buttonVariants.ts`
