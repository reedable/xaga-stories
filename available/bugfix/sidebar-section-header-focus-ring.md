# Show keyboard focus on Sidebar section headers

## Summary

When a Sidebar section header, such as Topics or Feeds, has keyboard focus,
nothing shows that it is focused. Show the standard focus ring on it.

### Evidence and examples

The user reported seeing no focus indicator on a focused header.

To reproduce, press Tab until focus reaches a section header in the Sidebar.

From the code at Xaga `f132e764`, not yet measured in the running app:

- Every section uses the header in `ExpandableList.tsx`, a MUI `ToggleButton`.
- MUI's `ButtonBase` removes the browser's outline.
- The header sets `focusRipple`, but `appTheme.ts` sets `disableRipple` for every
  `MuiButtonBase`, so no ripple appears.
- `ExpandableList.module.css` sets a transparent background on `:focus-visible`.
- `Button` and `IconButton` get their focus ring from `buttonVariantStyles`. The
  theme's `MuiToggleButton` styles have none, and this header is the only
  `ToggleButton` in the app.
- While the Library is filtered, focus replaces the match count with the chevron.
  That is the only visual change on focus.

## Requirements

- A section header focused by keyboard shows a ring drawn with `--focus-ring`,
  whether the section is expanded or collapsed and whether or not the Library is
  filtered.
- The whole ring is visible. The Sidebar's edges, neighboring headers, and section
  content do not clip or cover it.
- Clicking a header with the pointer does not show the ring.
- Showing the ring does not move or resize the header or its contents.
- The ring is visible in light and dark appearance.
- The header no longer sets ripple props that have no effect.
- A browser test moves focus to a header with the keyboard and checks that the
  ring is drawn.

## Compliance

WCAG 2.2 success criterion 2.4.7, Focus Visible (Level AA). Verify with the
browser test and with screenshots of a focused header in light and dark
appearance.

## Out of scope

- Changing the color of `--focus-ring`.
- Focus indicators on the rows inside a section.

## References

- [`ExpandableList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ExpandableList.tsx)
- [`ExpandableList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ExpandableList.module.css)
- [`appTheme.ts`](https://github.com/reedable/xaga/blob/main/src/theme/appTheme.ts)
- [`buttonVariants.ts`](https://github.com/reedable/xaga/blob/main/src/theme/buttonVariants.ts)
- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
