# Refresh feeds in parallel

## Summary

**Refresh library** and **Refresh all feeds on startup** fetch and save one feed at a
time, so each slow or unreachable feed delays every feed after it. Refresh up to eight
feeds at once.

### Evidence and examples

Read in the code at Xaga `f293113d` (2026-12-26). No refresh has been timed.

- `refresh_all_feeds` in `persistence/feeds.rs` awaits each feed's fetch, merge, and save
  before it starts the next feed.
- Each request can take up to `feed_timeout_secs`, 10 seconds by default. If 200 feeds all
  time out, fetching takes about 2,000 seconds. At eight feeds at once, it would take
  about 250 seconds. Both figures are calculated.
- One fetch can use about twice `feed_max_body_bytes`, or 20 MiB at the default. Fetching
  eight feeds at once can use about 160 MiB. A larger cap raises this in proportion.
- The library writer already runs writes to different files in parallel, up to eight at
  once, and keeps writes to the same file in order.

## Requirements

- One refresh fetches and saves up to eight feeds at once, and never more. A slow feed does
  not stop other feeds from starting while fewer than eight are in progress.
- Both manual refresh and refresh on startup use it.
- Each feed keeps its own timeout, size cap, and failure. A failed feed does not affect
  another feed's result.
- For each feed, new articles are saved before the feed's `.atom` file.
- An article that is new in two feeds refreshed at once is created once, and both feeds
  list it.
- Changing a feed's settings, removing it, or emptying Trash during a refresh has the same
  result as it does now.
- Results, failures, and queued articles stay in the order the feeds were read, whichever
  feed finishes first.
- Events, index batching, and the single failure notification do not change.
- One refresh still uses one fetch client, which is discarded afterward.
- Automated tests with a controlled server show that feeds overlap, that no more than eight run at once,
  and that a stalled feed does not hold up the others.
- The feed refresh document describes the parallel refresh. The resource bounds in the
  remote content document state the new worst-case time and memory.

## Out of scope

- A separate limit for feeds on the same host.
- A setting for the number of feeds refreshed at once.
- Feed import, which also adds one feed at a time.
- Showing each feed's articles before the whole refresh finishes.
- Scheduled or background refresh.
- Conditional requests, and reusing connections between refreshes.

## References

- [Feed persistence](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [Refresh command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/feeds.rs)
- [Library writer scheduler](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library_writer/scheduler.rs)
- [Feed refresh](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/feed_refresh.md)
- [Resource bounds](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md#resource-bounds)
- [Performance and privacy trade-off](https://github.com/reedable/xaga/blob/main/docs/architecture/security/performance_tradeoff.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
