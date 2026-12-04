# Clean up unreferenced shared favicons

## Summary

Clean up shared favicon files orphaned by changes outside the Empty Trash
workflow, including manual edits to the library. Empty Trash handles the
favicon references of articles it permanently deletes.

## Requirements

- Collect shared favicon references during the existing article walk in writable
  startup recovery. Include every retained article, including articles in Trash
  when that collection exists.
- Remove unreferenced shared favicons only after a complete reference scan.
  Skip removal if a read error or an in-progress save leaves reference ownership
  uncertain. Coordinate cleanup with article persistence through the library
  writer so an icon cannot be removed between writing its bytes and saving
  its reference.

- Account for both Markdown roots when establishing reference ownership. The
  shared Entry walk gives canonical articles precedence over PDF companions
  with the same ID. That precedence does not establish that a skipped
  companion holds no favicon reference.

## Remaining work

- Implement the recovery pass without adding a second full article scan.
- Verify an orphan from a manual edit is removed, shared references and Trash
  references preserve icons, and incomplete reads and concurrent saves prevent
  unsafe removal. Verify read-only startup leaves files untouched.

## References

- [Article deletion](../available/enhancement__article-lifecycle--deletion.md)
- [Shared resource lifetime](../../xaga/docs/architecture/runtime/crash_consistency.md)
- [Library layout](../../xaga/docs/architecture/library/library_layout.md)
- [Favicon persistence](../../xaga/crates/xaga-core/src/persistence/images.rs)
