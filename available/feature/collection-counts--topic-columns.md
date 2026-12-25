# Read only the needed columns for Topic counts

## Summary

`topic_counts` loads a full summary of every article and annotation that belongs to a
Topic, but its counts need only the row's Topics, unread flag and Saved flag. Read only
those columns.

### Evidence and examples

Measured with two million index rows, a tenth of them in one of 170 Topics. The machine
was busy, so CPU time and memory compare better than elapsed time. See
[Feed, Topic and embedding status counts](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#feed-topic-and-embedding-status-counts).

| Read | Time | CPU | Peak memory |
| --- | ---: | ---: | ---: |
| `topic_counts` | 1.1 s | 2.0 s | 368 MiB |
| The same rows, three columns | 0.4 s | 0.6 s | 21 MiB |

`narrow_topic_counts` in `count_scaling.rs` is the measured query. Its counts equal
those of `topic_counts` in the test fixture.

## Sequencing

Start after
[Give app index reads one access path and an index status](../../active/feature/index-status--shared-access.md)
merges. It changes the same read. This story does not depend on
[Count Feed articles with one index scan](collection-counts--feed-scan.md). If both need
the same counting code, whichever lands second reuses it.

## Requirements

- `topic_counts` reads only the columns its counts need, in one pass over the rows that
  belong to a Topic.
- The counts do not change: all items outside Trash, unread articles, and Saved items,
  where every annotation is Saved and none is unread.
- A table without an `is_saved` column still gives correct Saved counts.
- Tests cover articles and annotations, an item in several Topics, items in Trash, and a
  table without `is_saved`.
- Topic counts are measured again with two million rows, and `design_scale.md` records
  the result.

## Out of scope

- Reading Topic files, and listing a Topic's articles.
- One count query for each Topic. Its cost grows with the number of Topics.
- Changing the library storage model.

## References

- [`query/topics.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/topics.rs)
- [`embeddings/db/queries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [`embeddings/db/count_scaling.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/count_scaling.rs)
- [`saved.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/saved.rs)
