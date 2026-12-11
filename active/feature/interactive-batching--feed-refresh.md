# Batch index updates during feed refresh

## Summary

A feed refresh queues one Interactive `UpsertEntry` job for every new article,
after all feeds have been fetched. Each new article is written to the index
separately. Use the shared add-feed function's indexing step and its batching.

## Sequencing

Claim after [Add Feed](interactive-batching--add-feed.md) lands. That story depends on
[Mark all read](../../active/feature/interactive-batching--mark-all-read.md).
The order relative to [feed import](interactive-batching--feed-import.md) and
[bookmark import](interactive-batching--bookmark-import.md) is not fixed.

## Requirements

- Queue indexing through the shared indexing step, removing refresh's copy of
  that work.
- Apply the index updates for new articles in bounded batches.
- Keep article upserts Interactive, with each article's embedding following at
  Regular priority. Feed embedding is unchanged.
- Keep the per-article and per-feed events, and the single event after the whole
  refresh.
- A failed feed or article must not discard the others.
- Recovery must repair the index after an interruption.
- Cover both manual refresh and refresh on startup.

## Remaining work

- Measure a large refresh before and after: time until the new articles are
  indexed, and the delay of a single read status change made during it.
- Move refresh to the shared indexing step and verify the requirements.

## References

- [Refresh command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/feeds.rs)
- [Feed refresh](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/feed_refresh.md)
- [Definition of Priority](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/definition_of_priority.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
