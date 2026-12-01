# Filter Sidebar collections to those with unread items

## Summary

Let users show only collections with unread items in the Sidebar. The
existing unread sort orders collections by count but still shows those
with no unread items.

## Requirements

- Add an unread-only option to the existing **Sort and filter collections**
  control. When enabled, show Feeds, Topics, and Sites whose unread count
  is greater than zero, including shortcuts to those collections.
- Combine the option with the existing collection name filter. Both
  conditions must match when both are active. Preserve the chosen sort order.
- Update visibility as counts change. If the currently open collection
  stops matching, keep its EntityList and reader context open.
- Keep All items available. Use the unread count already supplied for
  each collection. Hide the unread-only control when indexing is disabled.

## Remaining work

- Add the option and apply it to the Sidebar collection lists and collection
  shortcuts. Include it in the active-filter indicator.
- Verify zero and positive counts, count changes in both directions, combined
  text and unread filtering, shortcut visibility, and preservation of the
  open collection. Update the Sidebar documentation and User Guide.

## References

- [Sidebar filter control](../../xaga/src/components/sidebar/SidebarSortControl.tsx)
- [Sidebar collection filtering](../../xaga/src/components/sidebar/Sidebar.tsx)
- [Sidebar sorting and filtering](../../xaga/docs/architecture/pins.md#sidebar-sorting)
