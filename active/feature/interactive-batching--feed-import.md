# Batch index updates during feed import

## Summary

OPML import adds feeds one at a time with its own copy of Add Feed's follow-up
work, and queues one Interactive `UpsertEntry` job for every new article. Use
the shared add-feed function and its batching.

### Evidence and examples

From reading the code: import does not queue `EmbedFeed`, which Add Feed and
refresh do. An imported feed therefore gets no index entry until a later refresh
or recovery.

## Sequencing

Claim after [Add Feed](interactive-batching--add-feed.md) lands. That story depends on
[Mark all read](../../active/feature/interactive-batching--mark-all-read.md).
The order relative to [feed refresh](interactive-batching--feed-refresh.md) and
[bookmark import](interactive-batching--bookmark-import.md) is not fixed.

## Requirements

- Add each OPML feed through the shared add-feed function, removing import's
  copy of that work.
- Queue each imported feed for indexing, as Add Feed does.
- Apply the index updates for new articles in bounded batches.
- Queue a fetched feed's articles without waiting for later feeds to be fetched.
- Keep article upserts Interactive, with each article's embedding following at
  Regular priority.
- Keep per-article events and the import result.
- A failed feed or article must not discard the others.
- Recovery must repair the index after an interruption.

## Remaining work

- Measure a large import before and after: time until the new articles are
  indexed, and the delay of a single read status change made during it.
- Move feed import to the shared function and verify the requirements.

## References

- [Feed import](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/feeds.rs)
- [Definition of Priority](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/definition_of_priority.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
