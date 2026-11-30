# Clean up unreferenced shared favicons

## Summary

Saved articles can share favicon files. Remove files that no saved article
references.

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

- [Shared resource lifetime](../../xaga/docs/architecture/crash_consistency.md)
- [Library layout](../../xaga/docs/architecture/library_layout.md)
- [Favicon persistence](../../xaga/crates/xaga-core/src/persistence/images.rs)
