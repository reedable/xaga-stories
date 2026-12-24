# Decide how History Collections show unread articles

## Summary

Opening an article marks it read, so a visited article is unread only if the user
marked it unread again. Users who do that can expect to find the article in History
under **Unread**. Decide what the sidebar shows there, and how Xaga finds these
articles without loading every unread ID or looking up every visited article.

### Evidence and examples

Read in the code and docs at Xaga `4045af67` (2026-12-24), except where noted.

- Example: a user opens an article on Monday, chooses **Mark as Unread** to return to
  it, and on Thursday looks in **Last 7 Days** with **Unread** chosen.
- The result is usually very small, but both sets it comes from can be large: every
  unread article, which grows with intake, and every visited article, which grows with
  reading.
- Today the sidebar shows an unread count for each period and hides periods with none.
  At 100,000 visited articles the lookup takes 98 queries. The benchmark took about
  7.5 s for unread and Saved state together; unread was not measured alone.
- [Store Reading History visits in one append-only file](../feature/reading-history-file.md)
  removes the number under **Unread** and keeps every period visible. The user can
  still find the article by opening the period, but nothing shows which periods have
  one, and most open an empty list.

## Requirements

Answer these questions:

- What should the sidebar show for History under **Unread**: a count, a mark that a
  period has unread articles, only the periods that have them, or no indication?
- How should Xaga find visited articles that are unread? Compare at least:

  | Option                                                        | To establish                                                                                    |
  | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
  | Load every unread ID in one query and compare in memory       | Time and memory with a large unread backlog. The Feed list already loads these IDs.             |
  | Look up only visited articles, in batches                     | Time at 20,000 and 100,000 visited articles, for unread state alone.                            |
  | Keep the unread state of visited articles in memory           | Startup time, and whether every change reaches it, including Mark All Read and index recovery.  |
  | Add a visited column to the index and query it with unread    | Query time, and the work to keep it correct after Clear History, emptying Trash, and a rebuild. |

- Measure at the design target, with a few unread articles among many visited ones. The
  current benchmark marks every visited article unread, which is not the usual case.

The spike is complete when the user has chosen the behavior and the approach from these
results, and a feature story records them or the user decides that no change is needed.

## Out of scope

- Unread counts for Feeds and other Collections.
- Whether opening an article marks it read.

## References

- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md#collection-filter)
- [Sidebar filter counts](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#sidebar-filter-counts)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`embeddings/db/queries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
