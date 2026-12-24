# Align the Topic sort control with the Sidebar shown or hidden

## Summary

With the Sidebar shown, the text of the Topic sort control starts to the right of
the Topic title above it and the date heading below it. Move the control to the
trailing edge of the list content, where one position lines up whether the Sidebar
is shown or hidden.

### Evidence and examples

Observed in a Topic named "TypeScript", in dark mode, using **Sort by most
recent**:

| Sidebar | Above the sort control                 | Sort control                                             |
| ------- | -------------------------------------- | -------------------------------------------------------- |
| Shown   | Title text, at the content's left edge | Background at that edge, text about `0.8125rem` after it |
| Hidden  | Collection selector, with a background | Background and text line up with the selector's          |

From the code:

- The `0.8125rem` is the `0.75rem` inline padding in `Dropdown.module.css` plus the
  `0.0625rem` border in `CapsuleField.module.css`.
- Moving the control left, or removing its background and padding, would line it up
  with the title but not with the collection selector's text.
- The sort control's container, the row dividers, and the collection selector all
  end `1.25rem` from the right edge of the list.

## Requirements

- The right edge of the sort control's background lines up with the right edge of
  the row dividers, with the Sidebar shown and hidden.
- With the Sidebar hidden, it also lines up with the right edge of the collection
  selector.
- One placement rule covers both states.
- The control keeps its size, background, and vertical position, and still fits its
  label. Its menu stays inside the window.
- The message shown while relevance ranking is initializing or unavailable stays
  readable and inside the content edges.
- The title, collection selector, date headings, and rows do not move.
- Browser tests compare these edges with the Sidebar shown and hidden, at the
  default and a larger root font size, and at the minimum list width.

## Out of scope

Changes to the shared `Dropdown` styles.

## References

- [`EntityList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityList.module.css)
- [`EntityListHeader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityListHeader.tsx)
- [`Dropdown.module.css`](https://github.com/reedable/xaga/blob/main/src/components/Dropdown.module.css)
- [`CapsuleField.module.css`](https://github.com/reedable/xaga/blob/main/src/components/CapsuleField.module.css)
- [Dropdown conventions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md#dropdowns)
