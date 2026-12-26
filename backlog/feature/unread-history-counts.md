# Show unread counts for History Collections

## Summary

Under **Unread**, show how many unread articles each History period lists. Find them by
streaming the unread IDs from the index and keeping only those of visited articles. The
user chose both the count and the approach from the measurements below.

### Evidence and examples

- Example: a user opens an article on Monday, chooses **Mark as Unread** to return to
  it, and on Thursday looks in **Last 7 Days** with **Unread** chosen. Nothing in the
  sidebar shows which periods have such an article.
- `HistoryCountsProvider` requests no counts under **Unread**. `count_history_entries`
  accepts only a choice between all visited articles and Saved ones.
- `EmbeddingsDb::unread_ids` loads every unread ID, so its memory grows with the
  backlog. `count_entries` already counts periods from a set of IDs.

Measured on an Apple M1 Max with two million index rows and 100,000 visited articles, of
which 50 were unread:

| Step | 100,000 unread | 1 million unread | 1.9 million unread |
| --- | ---: | ---: | ---: |
| Stream the unread IDs, keep visited ones | 31–53 ms | 68–93 ms | 128–130 ms |
| Peak memory of the test process | 42 MiB | 42 MiB | 44 MiB |

Counting four periods from those IDs adds 26–28 ms. Opening a period under **Unread**
reads the file of every article visited in it:

| Visited | Period | Every file read | Unread IDs given |
| ---: | --- | ---: | ---: |
| 20,000 | Last 30 days | 540–630 ms | 4–5 ms |
| 100,000 | Last 30 days | 2.9–3.0 s | 10–18 ms |
| 100,000 | Year to date | 18–26 s | 56–104 ms |

The last column leaves out the time to find the IDs.

## Sequencing

Start after the pull request for `spike/unread-history-collections` merges. It adds the
`history_unread_at_design_scale` benchmark and the results in `design_scale.md`.

## Requirements

- Under **Unread**, each History period and History favorite with unread articles shows
  how many it lists, and folder totals include its favorites' counts.
- An article counts once in each period, however often it was visited. Articles in Trash
  do not count.
- Each count equals the number of articles that opening the period under **Unread**
  lists, once indexing finishes. An article deleted outside Xaga may still count, as it
  does under **All**.
- All periods are counted in one request, with one query of the index. The unread IDs
  are read in batches, and only those of visited articles are kept.
- The counts update after a visit, Clear History, and a change of unread state,
  including Mark All Read, as the counts under **Saved** do.
- History periods keep their order.
- With **Index documents** off or the index initializing, the sidebar behaves as it does
  now. Index errors follow the rules in
  [Index access](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/index_access.md).
- Counts under **All**, **Saved**, and the library filter do not change.
- Tests cover an article visited several times, one in several periods, one in Trash,
  unread articles that were never visited, and a period without unread articles.
- `favorites.md`, `design_scale.md`, and the user guide describe the counts. The
  benchmark measures the production query.

## Out of scope

- Any change to the library storage model, such as a visited column.
- Unread counts for other Collections.
- Whether opening an article marks it read.

## Remaining work

The user decides these before the story moves to `available/`:

- **Periods without unread articles:** hide them under **Unread**, as **Saved** and the
  other Collections do, or keep every period visible, as now.
- **Opening a period under Unread:** also use the streamed IDs to choose which files to
  read, or leave the list for a separate story. With the IDs, an article whose change is
  not yet indexed can be missing until the index applies it. With **Index documents**
  off, the list must still read every file.

## References

- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#collection-filter)
- [Reading History queries](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#reading-history-queries)
- [`HistoryCountsProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryCountsProvider.tsx)
- [`commands/library.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/library.rs)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`embeddings/db/queries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
