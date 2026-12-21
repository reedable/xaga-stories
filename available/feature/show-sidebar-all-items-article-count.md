# Show the article count beside All items

## Summary

Show the library’s article count beside **All items** in the Sidebar when
**All** is selected. The row currently shows counts for other filter modes but
omits the count under **All**.

## Requirements

- With indexing enabled and no library-wide filter applied, show the number of
  articles in **All items**, including read and unread articles, across the
  library. Exclude annotations and items in Trash. Show the count even while
  another collection is selected.
- Show zero for an empty library once the count is known. Leave the count area
  empty while the count is unavailable.
- Update the count when articles enter or leave **All items**, including after
  moving an article to Trash or restoring it.
- Preserve the existing Unread, Saved, and library-wide match counts and the
  Sidebar’s behavior with indexing disabled.
- Update the collection filter documentation and User Guide to describe the
  **All items** count under **All**.

## Compliance

- Verify that a screen reader can identify the **All items** row and its article
  count, and that the row retains its keyboard navigation.

## References

- [Sidebar](https://github.com/reedable/xaga/blob/main/src/components/sidebar/Sidebar.tsx)
- [CollectionCount](https://github.com/reedable/xaga/blob/main/src/components/sidebar/CollectionCount.tsx)
- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md#collection-filter)
- [Xaga User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
