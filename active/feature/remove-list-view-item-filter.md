# Remove the Filter items input from the ListView

## Summary

Remove **Filter items** from the ListView header. The input currently narrows the
open list with text and, where supported, tag pills.

## Requirements

- The ListView header has no **Filter items** input, tag suggestions, tag pills,
  or clear control in any collection, including article shortcuts and when
  indexing is off.
- Remove the ListView-specific text and tag filter state and query behavior.
  Opening a library with a startup snapshot written by an earlier version
  restores the supported view state without applying its saved ListView text
  or tag filters.
- Verify that **Filter library**, the All, Saved, and Unread choice, tag browsing,
  and search still work through their existing controls. Keep shared filter
  components and query logic used by those features.
- Update the ListView architecture documentation, User Guide, and training to
  reflect the removal. Update tests that exercise the removed control and
  verify the resulting list behavior.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).
Verify that keyboard navigation through the remaining ListView controls stays
logical and that the removed controls are absent from the accessibility tree.

## References

- [ListView filter control](https://github.com/reedable/xaga/blob/main/src/components/list/EntityListHeader.tsx)
- [Startup view snapshot](https://github.com/reedable/xaga/blob/main/src/components/list/startupViewSnapshot.ts)
- [Filtering within a collection](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#filtering-within-a-collection)
- [Related Sidebar story](../../active/feature/remove-sidebar-name-filter.md)
