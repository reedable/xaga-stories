# Read four files at once and insert 4,096 rows at a time in recovery

## Summary

Recovery reads Entry files one at a time, and a fresh recovery inserts its rows in
batches of 1,024. Read four Entry files at once and insert 4,096 rows at a time. The
user chose both values from the measurements below.

### Evidence and examples

Measured on an Apple M1 Max while other work was running, so small differences mean
little.

| Two million rows without vectors | Insert | Peak memory | App read during inserts, p95 |
| --- | ---: | ---: | ---: |
| Batches of 1,024 | 15.0 s | 1,354 MiB | 225 ms |
| Batches of 4,096 | 5.7 s | 787 MiB | 61 ms |

| Time per file, 20,000 files of 1.7 KB | Files cached | Files not cached |
| --- | ---: | ---: |
| One at a time | 172 µs | 323 and 340 µs |
| Four at once | 78 µs | 109 and 111 µs |

- The reads were measured outside recovery, without a library writer or Tags.
- `BULK_BATCH` in `recovery/dispatch.rs` is the batch size. `repair_embeddings` in
  `recovery/embeddings.rs` reads the files, for fresh and incremental recovery and for
  the CLI.
- `for_each_entry` in `persistence/walk.rs` already reads 16 files at once and keeps
  their order.

## Sequencing

Start after the pull request for `spike/bulk-insert-tuning` merges. It adds the
`bulk_insert_at_design_scale` benchmark and the results in `design_scale.md`.

## Requirements

- Recovery has at most four Entry files in progress and handles their contents in the
  order in which they were listed. Parsing stays on the calling thread.
- A fresh recovery inserts rows once a batch has at least 4,096. An article and its
  annotations stay in one batch.
- Both values are constants.
- Recovery gives the same rows, Tags, Feeds, and Trash state as before.
- If any selected file cannot be read, recovery still deletes no rows and removes no
  favicons.
- An article in Trash that also exists outside Trash is still skipped, and marks the
  read as incomplete.
- Files without a saved ID still get one, and new Tags are still saved once.
- Tests cover these cases with more than four files.
- The row stage of a rebuild is measured before and after with 100,000 articles: its
  time, its peak memory, and how long an Interactive message waits. `design_scale.md`
  records the results.
- The time that Xaga estimates for the first stage of a rebuild matches the new
  measurement.

## Out of scope

- Interactive work during recovery. It still waits until every row is inserted.
- The memory for the records that a fresh recovery keeps until it inserts them, which
  [Measure fresh-reindex memory](../../active/spike/fresh-reindex-memory-ceiling.md)
  covers.
- Reading Topic and Feed files at once.
- A setting for either value, or values that adapt to the Mac.

## References

- [`recovery/dispatch.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/dispatch.rs)
- [`recovery/embeddings.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/embeddings.rs)
- [`persistence/walk.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/walk.rs)
- [`embeddings/rebuild.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/rebuild.rs)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
- [Crash consistency](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
