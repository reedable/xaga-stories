# Count Feed articles with one index scan

## Summary

To count each Feed's unread and Saved articles, `list_feeds` loads the ID of every
unread and every Saved article, then normalizes and hashes every link in every Feed
file to look for those IDs. Count them from the Feed IDs saved in each index row
instead. The Feed files still supply everything else in the list.

### Evidence and examples

Measured with two million index rows and 1,000 Feeds. The machine was busy, so CPU
time and memory compare better than elapsed time. See
[Feed, Topic and embedding status counts](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#feed-topic-and-embedding-status-counts).

| Read | Time | CPU | Peak memory |
| --- | ---: | ---: | ---: |
| `list_feeds` | 22.3 s | 14.0 s | 352 MiB |
| Of which, unread and Saved ID sets | 1.4 s | 0.6 s | 345 MiB |
| Of which, matching links to the sets (derived) | – | ~5.8 s | – |
| Of which, reading and parsing the Feed files | 8.3 s | 7.6 s | 22 MiB |
| Scan of every row's `feeds`, `is_unread` and `is_saved` | 0.7 s | 0.3 s | 22 MiB |
| The same columns, for rows found by the state indexes | 3.8 s | 3.6 s | 224 MiB |

- `scanned_feed_counts` in `count_scaling.rs` is the measured scan. It reads every row
  and checks the flags in Rust, because a filter that uses the state indexes is slower.
- `match_library` already counts Feeds from index rows. It reads the Feed files instead
  while any row it counts has no recorded Feed IDs.

## Sequencing

1. [Give app index reads one access path and an index status](../../active/feature/index-status--shared-access.md)
   must merge first. It changes the same reads.
2. This story.
3. [Stop parsing every Feed file when counts change](../../backlog/feature/collection-counts--feed-details.md).

## Requirements

- `list_feeds` gets unread and Saved counts from one scan of the index, without loading
  the unread or Saved ID sets.
- An article counts once in each Feed that lists it. Articles in Trash and annotations
  do not count.
- While any Entry row outside Trash has no recorded Feed IDs, or the table has no
  `feeds` column, the counts come from the Feed files as they do now. Recovery fills
  the missing IDs.
- A table without an `is_saved` column still gives correct Saved counts.
- The number of articles in each Feed still comes from its file.
- Counts may differ from the Feed files while a refresh is being indexed. They agree
  once indexing finishes, and the list reloads then, as it does now.
- Unknown counts and index errors follow the rules set by the first story in the
  sequence.
- Tests compare the scan with the file-based counts for articles in several Feeds,
  articles in Trash, Saved articles, a Feed with no indexed articles, rows without
  recorded Feed IDs, and tables without the `feeds` or `is_saved` column.
- The Feed list is measured again with two million rows, and `design_scale.md` records
  the result.

## Out of scope

- Reading fewer Feed files.
- Counts returned after adding, refreshing or editing a Feed, and those printed by
  `xaga feeds list`. They keep using the ID sets.
- Stored counters, and any other change to the library storage model.
- `xaga embeddings status`.

## References

- [`persistence/feeds.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [`commands/feeds.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/feeds.rs)
- [`query/library_filter.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/library_filter.rs)
- [`embeddings/db/count_scaling.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/count_scaling.rs)
- [Data ownership and derived indexes](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
