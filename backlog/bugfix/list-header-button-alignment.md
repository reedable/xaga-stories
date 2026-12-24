# Align list header buttons with the list content

## Summary

The settings button in the ListView header extends past the right edge of the list
content below it. Its right edge should line up with the dividers.

### Evidence and examples

Observed in a Topic named "TypeScript", in dark mode with the Sidebar shown. On the
left, the title, the sort control, the date heading, and the dividers share an edge.
On the right, the settings button ends about 16 screenshot pixels past the
dividers, which is 8 CSS pixels at 2x scale.

From `EntityList.module.css`:

- `.HeadingWrapper` has `1.25rem` of padding on the left and `0.75rem` on the right.
- The date heading's text and rule, the row dividers, and the sort control are inset
  by `1.25rem` on both sides. The `0.5rem` difference accounts for the offset.
- With the Sidebar hidden, `.ButtonGroup` adds a `0.25rem` right margin, so the
  button group is inset by `1rem` and extends `0.25rem` past the content.
- `.CollectionSelect` adds a `0.5rem` right margin to reach the `1.25rem` edge.

## Requirements

- With the Sidebar shown, the right edge of the settings button's round background
  lines up with the right edge of the row dividers.
- With the Sidebar hidden, the right edge of the header button group lines up with
  the same edge.
- The collection selector, sort control, date headings, and rows keep their
  current positions and widths.
- The buttons keep their size and vertical position, and a long title still
  truncates before the settings button.
- A browser test compares these right edges with the Sidebar shown and hidden, at
  the default and a larger interface scale.

## Out of scope

The insets of the Sidebar and reading pane toolbars.

## References

- [`EntityList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityList.module.css)
- [`EntityListHeader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityListHeader.tsx)
- [`titlebar-controls.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/titlebar-controls.spec.ts)
