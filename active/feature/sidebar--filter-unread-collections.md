# Filter Sidebar collections to those with unread items

## Summary

Let users show only collections with unread items in the Sidebar. The
existing unread sort orders collections by count but still shows those
with no unread items.

## Sequencing

Start after [document indexing control](../enhancement__document-indexing-control.md)
lands so visibility can follow the library’s indexing preference.

## Requirements

- Add an unread-only option to the existing **Sort and filter collections**
  control. When enabled, show Feeds, Topics, and Sites whose unread count
  is greater than zero, including shortcuts to those collections.
- Combine the option with the existing collection name filter. Both
  conditions must match when both are active. Preserve the chosen sort order.
- For Shortcuts, keep the existing name-filter behavior in which a matching
  group title admits its subtree. Then apply the unread condition to every
  collection shortcut in that result, including descendants of matching groups.
- Update visibility as counts change. If the currently open collection
  stops matching, keep its EntityList and reader context open.
- Keep All items available. Use the unread count already supplied for
  each collection. Hide the unread-only control when indexing is disabled.

- Apply the unread predicate only to collection shortcuts. Preserve article
  shortcuts admitted by the name filter. An unavailable collection has no
  positive count and is hidden while unread filtering is on. Hide groups
  with no visible children. Use existing counts and sort order before filtering.

## Remaining work

- Add the option and apply it to the Sidebar collection lists and collection
  shortcuts. Include it in the active-filter indicator.
- Verify zero and positive counts, count changes in both directions, combined
  text and unread filtering, shortcut visibility, and preservation of the
  open collection. Update the Sidebar documentation and User Guide.

## References

- [Sidebar filter control](../../../xaga/main/src/components/sidebar/SidebarSortControl.tsx)
- [Sidebar collection filtering](../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Sidebar sorting and filtering](../../../xaga/main/docs/architecture/library/pins.md#sidebar-sorting)
