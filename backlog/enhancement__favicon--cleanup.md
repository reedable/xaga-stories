# Clean up unreferenced shared favicons

## Summary

Clean up shared favicon files orphaned by changes outside the Empty Trash
workflow, including manual edits to the library. Empty Trash handles the
favicon references of articles it permanently deletes.

## Requirements

- Remove a shared favicon file only when no saved article references it.
- Preserve referenced files when the library cannot be read completely
  enough to establish that a file is unreferenced.

## Remaining work

- Define when cleanup runs and how it checks references while article
  writes are in progress.
- Implement cleanup and verify shared references, removal after the last
  reference is gone, incomplete reads, and concurrent article writes.

## References

- [Article deletion](../available/enhancement__article-lifecycle--deletion.md)
- [Shared resource lifetime](../../xaga/docs/architecture/crash_consistency.md)
- [Library layout](../../xaga/docs/architecture/library_layout.md)
- [Favicon persistence](../../xaga/crates/xaga-core/src/persistence/images.rs)
