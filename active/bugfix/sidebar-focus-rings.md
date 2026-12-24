# Show keyboard focus on Sidebar section headers and tag chips

## Summary

Two Sidebar controls do not show that they have keyboard focus: the section
headers, such as Topics or Feeds, and the chips for the chosen Tags in the Library
filter. Show the standard focus ring on both.

### Evidence and examples

The user reported seeing no focus indicator on either control.

To reproduce:

- Section headers: press Tab until focus reaches a section header in the Sidebar.
- Tag chips: open the Library filter, choose a Tag, and press Tab until focus
  reaches its chip.

The causes below are from the code at Xaga `e30ad2eb`, not yet measured in the
running app. MUI's `ButtonBase`, which both controls use, removes the browser's
outline. `appTheme.ts` sets `disableRipple` for every `MuiButtonBase`, so no ripple
appears. `Button` and `IconButton` get their focus ring from `buttonVariantStyles`,
which neither control uses.

Section headers:

- Every section uses the header in `ExpandableList.tsx`, a MUI `ToggleButton`. It is
  the only `ToggleButton` in the app.
- The header sets `focusRipple`, which has no effect with ripples disabled.
- `ExpandableList.module.css` sets a transparent background on `:focus-visible`.
- While the Library is filtered, focus replaces the match count with the chevron.
  That is the only visual change on focus.

Tag chips:

- The filter shows chosen Tags with `TagChip`, always selected.
- MUI marks a focused chip only by changing its background. For a selected chip, the
  theme's `MuiChip` background rule is more specific and overrides that change.
- Article tags in `EntityTags.tsx` use the same `TagChip`, so a selected chip there
  has the same problem. An unselected chip gets only MUI's background tint.

## Requirements

- A section header focused by keyboard shows a ring drawn with `--focus-ring`,
  whether the section is expanded or collapsed and whether or not the Library is
  filtered.
- A `TagChip` focused by keyboard shows a ring drawn with `--focus-ring`, whether or
  not it is selected, in the Library filter and in an article's tags. The ring is
  distinct from the accent border of a suggested chip.
- The whole ring is visible. Neighboring controls, content, and the edges of the
  containing panel do not clip or cover it, including when chips wrap onto several
  lines.
- Clicking either control with the pointer does not show the ring.
- Showing the ring does not move or resize the control or its neighbors.
- The ring is visible in light and dark appearance.
- The section header no longer sets ripple props that have no effect.
- Browser tests move focus to a section header and to a tag chip in the Library
  filter with the keyboard and check that the ring is drawn.

## Compliance

WCAG 2.2 success criterion 2.4.7, Focus Visible (Level AA). Verify with the
browser tests and with screenshots of a focused header and a focused chip in light
and dark appearance.

## Out of scope

- Changing the color of `--focus-ring`.
- Focus indicators on the rows inside a section.

## References

- [`ExpandableList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ExpandableList.tsx)
- [`ExpandableList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/ExpandableList.module.css)
- [`TagChip.tsx`](https://github.com/reedable/xaga/blob/main/src/components/TagChip.tsx)
- [`TagChip.module.css`](https://github.com/reedable/xaga/blob/main/src/components/TagChip.module.css)
- [`TagTextFilter.tsx`](https://github.com/reedable/xaga/blob/main/src/components/TagTextFilter.tsx)
- [`EntityTags.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/EntityTags.tsx)
- [`appTheme.ts`](https://github.com/reedable/xaga/blob/main/src/theme/appTheme.ts)
- [`buttonVariants.ts`](https://github.com/reedable/xaga/blob/main/src/theme/buttonVariants.ts)
- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)
