# Show unread counts for History Collections and open their lists faster

## Summary

Under **Unread**, show how many unread articles each History period lists. Find them by
streaming the unread IDs from the index and keeping only those of visited articles. Use
the same IDs when a period is opened under **Unread**, so that Xaga reads only the files
of those articles. The user chose this behavior and approach from the measurements below.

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
- Every period and History favorite stays visible under **Unread**, as now. One without
  unread articles shows no number. Periods keep their order.
- Opening a period under **Unread** reads only the files of visited articles that the
  index says are unread, and lists those whose files say so too. An article just marked
  unread can be missing if the period is opened before the index applies the change.
- The List View stays stable: when the index or the counts change, an open History list
  is not read again, and no article is added to it or removed from it.
- With **Index documents** off or the index initializing, opening a period under
  **Unread** reads every visited article's file, as now.
- With a library filter, the list still shows only articles that match it.
- With **Index documents** off or the index initializing, the sidebar behaves as it does
  now. Index errors follow the rules in
  [Index access](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/index_access.md).
- Counts under **All**, **Saved**, and the library filter do not change.
- Tests cover an article visited several times, one in several periods, one in Trash,
  unread articles that were never visited, a period without unread articles, and a list
  opened before the index applies a change, with a library filter, and with indexing off. They also
  check that an open list keeps its articles when the index changes.
- `favorites.md`, `design_scale.md`, and the user guide describe the counts and
  the list. The benchmark measures the production query and opening a list, including the query.

## Out of scope

- Any change to the library storage model, such as a visited column.
- Unread counts for other Collections.
- Whether opening an article marks it read.

## References

- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#collection-filter)
- [Reading History queries](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#reading-history-queries)
- [`HistoryCountsProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/HistoryCountsProvider.tsx)
- [`commands/library.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/library.rs)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`embeddings/db/queries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
