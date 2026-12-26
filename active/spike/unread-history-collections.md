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
- Before 0.32 the sidebar showed an unread count for each period and hid periods with
  none. [Store Reading History visits in one append-only file](https://github.com/reedable/xaga/pull/258)
  removed the number under **Unread** and keeps every period visible. The user can
  still find the article by opening the period, but nothing shows which periods have
  one, and most open an empty list.

#### Known measurements

From `design_scale.md` before 0.32, with one file per visit: release builds on an Apple M1 Max, two million index rows, one
run each on a machine with other load.

| Request                                                            |   Time |
| ------------------------------------------------------------------ | -----: |
| Four History periods, first request                                | 13.0 s |
| Four History periods, second request                               | 12.4 s |
| Of a History request: walking the visit files                      |   ~5 s |
| Of a History request: reading unread and Saved state               | ~7.5 s |
| All Items, unread and Saved counts                                 | 259 ms |
| All Tags, unread and Saved counts                                  | 365 ms |

- The History runs had 100,000 visited articles with three visits each. All of them
  were unread and Saved, so every lookup returned every ID it asked for. Half of the
  two million rows were unread.
- The All Items and All Tags times come from another fixture of the same size with only
  10,000 unread articles, so they do not compare directly with the History times.
- The ~7.5 s covers 196 queries: 98 for unread and 98 for Saved, each with up to 1,024
  IDs. The two sets run at the same time, so unread alone is not simply half.
- Not measured: `unread_ids()`, which loads every unread ID; the lookup for unread state
  alone; and either with fewer visited articles. At 20,000 it would take 20 queries.
- Expected intake is 240,000 to 360,000 articles a year, and the design target is about
  four times that. Most are never opened, so the unread set can pass a million IDs.

#### Challenges

- **The index does not know what was visited.** All Items is fast because LanceDB can
  answer it from its bitmap index on `is_unread`. History needs unread and visited,
  so Xaga must send visited IDs to the index or load unread IDs from it.
- **Each approach grows with a different set.** Looking up visited articles gets slower
  with reading, and loading unread IDs gets slower with the backlog. Neither gets
  faster because the result is small.
- **The count repeats often.** The sidebar requests it again, 400 ms after the last
  change, when an unread or Saved state changes or the index applies a change, and
  also after each visit. Opening an unread article is both a visit and a change.
- **Marking many articles read** changes unread state in batches of 64, so a copy kept
  in memory must follow many changes in a short time.
- **The list has its own cost.** Opening a period under **Unread** reads the saved file
  of every article visited in that period to check its state, without using the index.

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

- Record the time of each approach beside the measurements above, and its memory where it
  keeps or loads IDs. Include opening the list under **Unread**.
- Measure at the design target, with a few unread articles among many visited ones. The
  current benchmark marks every visited article unread, which is not the usual case.

The spike is complete when the user has chosen the behavior and the approach from these
results, and a feature story records them or the user decides that no change is needed.

## Out of scope

- Unread counts for Feeds and other Collections.
- Whether opening an article marks it read.

## References

- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#collection-filter)
- [Design target](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#the-declared-target)
- [Sidebar filter counts](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#sidebar-filter-counts)
- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`embeddings/db/queries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
