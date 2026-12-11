# Batch index updates during feed import

## Summary

OPML import adds feeds one at a time and queues one Interactive `UpsertEntry`
job for every new article. Each new article is written to the index separately.
Use the shared batching for these updates.

## Sequencing

Claim after
[Mark all read](../../active/feature/interactive-batching--mark-all-read.md)
lands. The order relative to
[Add Feed](interactive-batching--add-feed.md),
[feed refresh](interactive-batching--feed-refresh.md) and
[bookmark import](interactive-batching--bookmark-import.md) is not fixed.

## Requirements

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
- Switch feed import to the shared batching and verify the requirements.

## References

- [Feed import](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/feeds.rs)
- [Definition of Priority](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/definition_of_priority.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
