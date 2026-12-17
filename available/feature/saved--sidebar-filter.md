# Sidebar filter for Collections with Saved items

## Summary

The "Sort and filter collections" dialog can show only Collections with unread
items. Add the same choice for Saved, so the Sidebar can show only Collections
that have Saved items. The ListView's All/Saved/Unread filter stays as it is.
Whether it later moves into the Sidebar is decided after this ships.

### Evidence and examples

- The dialog has one checkbox, "Show only collections with unread items"
  (`src/components/sidebar/SidebarSortControl.tsx:139-150`). It appears only
  while indexing.
- `useSidebarFilter` holds `filter` and `unreadOnly` (`src/hooks/useSidebarFilter.ts`).
  `unreadOnly` resets when the library changes.
- Topic, Feed and Site rows match on title and on `unreadCount > 0`
  (`src/components/sidebar/Sidebar.tsx:97-100`). Tag rows match on name only
  (`:360-363`).
- Shortcuts keep articles and drop Shortcuts whose `unreadCount` is 0
  (`src/utils/projectPinTree.ts:108-118`). A Shortcut to a Collection takes
  its count from the Collection (`:77-80`).
- No type carries a Saved count today.

## Sequencing

Start after [Saved count for Feeds, Topics and Sites](saved--collection-count.md)
has landed.

## Requirements

- The dialog offers a second checkbox, "Show only collections with saved
  items", next to the unread one, shown under the same condition.
- When it is checked, the Sidebar hides each Topic, Feed and Site whose Saved
  count is 0.
- When both checkboxes and the text filter are set, a Collection must satisfy
  all of them, as the text filter and the unread checkbox combine today.
- A Shortcut to a Feed, Topic, Site, Smart folder, Tag or History period is
  hidden when its Saved count is 0, as the unread checkbox hides it on
  `unreadCount`. A group of Shortcuts is hidden when none of its children
  remain. Shortcuts to articles stay visible.
- Tag rows are unaffected, as they are by the unread checkbox.
- The new state resets on library change, like `unreadOnly`.
- The dialog's active-filter dot badge shows when the new checkbox is checked.
- Update the documents that describe the Sidebar filter.
- The ListView's All/Saved/Unread filter is not changed, and nothing moves
  between the ListView and the Sidebar.

## Compliance

- Follow the [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
  and the [Design Scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
  architecture document. This story does not repeat them.

## Out of scope

- Moving or removing the ListView's All/Saved/Unread filter.
- Showing the Saved count in the Sidebar.
- Counts for All items.
- Visual design of the dialog beyond the checkbox and badge above.

## References

- [Sidebar filter dialog](../../../../xaga/main/src/components/sidebar/SidebarSortControl.tsx)
- [Sidebar filter state](../../../../xaga/main/src/hooks/useSidebarFilter.ts)
- [Sidebar](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
