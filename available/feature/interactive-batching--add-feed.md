# Batch index updates when adding a feed

## Summary

Add Feed queues one Interactive `UpsertEntry` job for every new article in the
feed, and each new article is written to the index separately. Use the shared
batching for these updates.

### Evidence and examples

These observations come from reading the code and have not been reproduced:

- `add_feed` returns once the jobs are queued, before they are applied. The UI
  then selects the new feed and lists its articles from the index.
- A selected feed's list reloads on `feeds:refreshed`, which `add_feed` does not
  emit. Articles indexed after the list loads may stay missing until the user
  reloads the list.

## Sequencing

Claim after
[Mark all read](../../active/feature/interactive-batching--mark-all-read.md)
lands. The order relative to
[feed refresh](interactive-batching--feed-refresh.md),
[feed import](interactive-batching--feed-import.md), and
[bookmark import](interactive-batching--bookmark-import.md) is not fixed.

## Requirements

- Apply the index updates for new articles in bounded batches.
- Keep article upserts Interactive, with each article's embedding following at
  Regular priority. Feed embedding is unchanged.
- Keep per-article events and the command's result and errors.
- Cover a new feed, re-adding an existing feed, and retrying a saved feed whose
  first refresh failed.
- A failed article must not discard the others.
- Recovery must repair the index after an interruption.

## Remaining work

- Measure adding a large feed before and after: time until its articles are
  indexed, and the delay of a single read status change made during it.
- Switch Add Feed to the shared batching and verify the requirements.

## References

- [Add Feed command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/feeds.rs)
- [Feed refresh and Add Feed behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/feed_refresh.md)
- [Definition of Priority](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/definition_of_priority.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
