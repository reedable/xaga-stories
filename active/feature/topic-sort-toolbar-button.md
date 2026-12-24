# Move the Topic sort to a toolbar button

## Summary

With the Sidebar shown, the text of the Topic sort control does not line up with the
Topic title above it or the date heading below it. Replace the control and its row
with a sort button in the ListView toolbar that opens a menu.

### Evidence and examples

Observed in a Topic named "TypeScript", in dark mode, using **Sort by most
recent**:

- **Sidebar shown:** the control's background starts at the same left edge as the
  title and date heading. Its text starts about `0.8125rem` after that edge.
- **Sidebar hidden:** the control's background and text line up with those of the
  collection selector above it.

Moving the control to fix the first case would misalign the second.

## Requirements

- When a Topic is shown, the toolbar has a sort button immediately before the
  settings button. With the Sidebar shown, it is a separate round button. With the
  Sidebar hidden, it joins the capsule that holds settings, Refresh, and the
  Sidebar toggle. Lists that have no sort control today have no sort button.
- The button opens a menu with **Most Relevant** and **Most Recent**. A checkmark
  marks the current sort, and choosing an item applies it as the control does now.
- The row that held the sort control is gone, with no empty space in its place.
- While relevance ranking is initializing or unavailable, the button still opens
  the menu. **Most Relevant** is disabled, and the menu says why. The list keeps
  using **Most Recent**, without changing the selected sort.
- The button has a tooltip and an accessible name. A screen reader can find the
  current sort and the reason **Most Relevant** is disabled. The button and menu
  work by keyboard, and closing the menu returns focus to the button.
- At the minimum list width, the buttons stay clear of the window's traffic-light
  buttons with the Sidebar hidden, and a long title truncates before the buttons
  with the Sidebar shown.
- Browser tests cover choosing each sort, the unavailable state, and the layout at
  the minimum list width, with the Sidebar shown and hidden.
- The User Guide, its screenshots, the training lessons, and the ListView
  architecture document describe the button and the new menu labels.

## Out of scope

- The position of the settings button relative to the list content.
- The collection selector shown while the Sidebar is hidden.
- New sort choices, or sorting for other lists.

## References

- [`EntityListHeader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityListHeader.tsx)
- [`EntityList.module.css`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityList.module.css)
- [`ToolbarControls.tsx`](https://github.com/reedable/xaga/blob/main/src/components/ToolbarControls.tsx)
- [`list-date-groups.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/list-date-groups.spec.ts),
  [`startup-view.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/startup-view.spec.ts), and
  [`titlebar-controls.spec.ts`](https://github.com/reedable/xaga/blob/main/e2e/titlebar-controls.spec.ts)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Button conventions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md#buttons)
