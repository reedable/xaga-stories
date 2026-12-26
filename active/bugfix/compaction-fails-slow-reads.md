# Keep a slow read's index files through one compaction

## Summary

Compaction deletes the files of every older index version at once. A read that is still
using one of them fails, and the app reports “The search database failed.” Keep those
files until the next compaction. The user chose this over skipping deletion while the app
reads, retrying the read, and leaving the behavior as it is.

### Evidence and examples

Measured with two million index rows. Reads and writes never paused, so failures are less
frequent in normal use. The error message comes from the code and was not reproduced in
the app.

| Reads that failed | Related items | All Saved rows | Compactions |
| --- | ---: | ---: | ---: |
| Four readers, sharing the service's handle | 5 of 30 | 1 of 29 | 2 |
| Four readers, each with its own connection | 4 of 30 | 1 of 28 | 2 |
| One reader, sharing the service's handle | 3 of 7 | 2 of 6 | 6 |

- These reads took 4 to 10 s. No faster read failed in these runs.
- `EmbeddingsDb::compact` prunes with `older_than` zero. The embedding service compacts
  after every 100 jobs in a row, when Maintenance work follows Interactive work, and before
  and after recovery.
- A longer `older_than` does not solve this. Lance compares it with the time a version was
  created, so a version that was current until a moment ago can already be too old.
- Lance can delete by version instead, with `Dataset::cleanup_with_policy` and
  `CleanupPolicy::before_version`.

#### All Items at launch

A fast read also fails at launch. On December 26, 2026, Xaga 0.34.0-dev opened with “Xaga
couldn’t load this list” in **All Items** while the sidebar showed its counts. The list
stays failed until the user selects **Retry**.

- Startup starts recovery, which compacts first, before it gives the app the index handle.
  The first list read therefore overlaps the compaction. The log of that launch shows
  `list_all_entities`, then pruning, then the error notification, within one second. It
  does not record the error itself.
- A test ran the launch reads during a compaction, on copies of that library's index with
  8,899 rows. The list took about 20 ms and the compaction 40 to 100 ms. The list failed
  with “Not found” for a data file that compaction had deleted.

| Rows replaced before the launch | Failed first launches, at Xaga `e6073b3d` | With the change in `aa1e0b63` |
| ---: | ---: | ---: |
| 1 | 46 of 132 | 0 of 135 |
| 20 | 4 of 99 | 0 of 94 |
| 80 | 0 of 50 | 0 of 50 |

- The delay before the read varied across the compaction. With one replaced row, every
  read failed at three of the 12 delays.
- A second launch without new changes never failed, and neither did a retry.

## Requirements

- A compaction deletes only the versions from before the previous compaction. A read that
  started after the previous compaction finishes, even if a compaction runs during it.
- This also protects reads in another Xaga process, such as a read-only window.
- The first compaction after the index is opened deletes the versions from before it was
  opened, so files left by an earlier session do not build up.
- Every compaction follows this rule, including those in recovery, library upgrades, and
  Tag conversion.
- A read that is still running when a second compaction finishes may fail, as now.
- Tests cover a read that spans one compaction, on a shared handle and on its own
  connection, the deletion of its files at the next compaction, and the first compaction
  after opening.
- `read_handle_at_design_scale` is measured again with two million rows. `design_scale.md`
  records the failed reads, and the largest size of the index on disk before and after the
  change.
- `index_access.md`, `tags.md`, and the comments on `compact` describe the new rule.

## Out of scope

- Retrying a failed read, and changing its message.
- How often the embedding service compacts.
- Making related items or the Saved list faster.
- Replacing a row in one commit instead of two.

## References

- [`embeddings/db/lifecycle.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/lifecycle.rs)
- [`embeddings/service.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/service.rs)
- [Index access](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/index_access.md#freshness)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
- [Tag storage](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md)
