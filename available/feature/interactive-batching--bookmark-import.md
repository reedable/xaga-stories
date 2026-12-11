# Batch index updates during bookmark import

## Summary

Bookmark import saves every bookmark, then queues one Interactive job per
bookmark: `UpsertEntry` for a new article and `SyncState` with the color for an
existing one. Each is written to the index separately. Use the shared batching
for these updates.

## Sequencing

Claim after
[Mark all read](../../active/feature/interactive-batching--mark-all-read.md)
lands. The order relative to
[Add Feed](interactive-batching--add-feed.md),
[feed refresh](interactive-batching--feed-refresh.md) and
[feed import](interactive-batching--feed-import.md) is not fixed.

## Requirements

- Apply the index updates for new and existing articles in bounded batches.
- Keep these updates Interactive, with each new article's embedding following
  at Regular priority.
- Keep per-article events and the import result.
- A failed bookmark must not discard the others.
- Entry files remain authoritative. Recovery must repair the index after an
  interruption.

## Remaining work

- Measure a large import before and after: time until the bookmarks are indexed,
  and the delay of a single read status change made during it.
- Switch bookmark import to the shared batching and verify the requirements.

## References

- [Bookmark import](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/bookmarks.rs)
- [Definition of Priority](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/definition_of_priority.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
