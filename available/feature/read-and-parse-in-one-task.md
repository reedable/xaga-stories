# Read and parse each Entry file in one task during recovery

## Summary

Recovery reads an Entry file through several handoffs between the calling thread and the
blocking pool, then parses it twice on the calling thread. Read, check, and parse each
file in one task on the blocking pool, and give recovery the parsed article.

### Evidence and examples

`bulk_insert_at_design_scale` read 20,000 files of 1.7 KB, four at once, on an Apple M1
Max while other work was running. "Now" is how recovery reads after
[Read four files at once](../../active/feature/faster-fresh-recovery.md).

| Time per file | Now | One task |
| --- | ---: | ---: |
| Files cached | 78 µs | 21 µs |
| Files not cached | 109 and 111 µs | 115 and 117 µs |

- The gain is for files in the file cache. There was none for files that were not.
- In five later runs with cached files on an overloaded Mac, the current way made about
  230,000 involuntary context switches in four runs and 520,000 in the fifth. One task
  made 36,000 to 40,000. Bursts of other work slowed both ways, up to 1,457 and 918 µs
  for each file.
- The benchmark is not the real path. Its one task does not limit the file size, repair
  a missing ID, or log a malformed file. No rebuild has been measured with one task.
- `read_entry` in `persistence/walk.rs` parses a file to check it, and
  `repair_embeddings` in `recovery/embeddings.rs` parses the returned text again.

## Sequencing

1. [Read four files at once and insert 4,096 rows at a time](../../active/feature/faster-fresh-recovery.md)
   merges. It adds the overlapping reads that this story changes.
2. This story starts.

[Fill an empty index in stages](staged-fresh-recovery.md) changes the same scan. Either
can go first, but they should not be in progress together.

## Requirements

- For an Entry file with a saved ID, recovery uses one blocking task to read, check, and
  parse it. The file is parsed once.
- A file without a saved ID still gets one through the library writer. Recovery then uses
  the file as it was saved. If the ID cannot be saved, recovery still uses the article,
  unless the file now has a conflicting ID.
- At most four Entry files are in progress, and recovery handles them in the order in
  which they were listed.
- The size limit, the filename and saved ID check, and the log messages for malformed
  files stay the same. Each malformed file is logged once, without its name or text.
- A panic in the task counts as a file that could not be read.
- If any selected file cannot be read, recovery still deletes no rows and removes no
  favicons.
- Recovery gives the same rows, Tags, Feeds, and Trash state as before. This includes the
  CLI and incremental recovery.
- Tests cover a file without an ID, a conflicting ID, a file over the size limit, and a
  malformed file, each among more than four files.
- The row stage of a rebuild with 100,000 articles is measured before and after in
  alternating runs: its time, its peak memory, and how long an Interactive message waits.
  An incremental recovery in which nothing changed is measured in the same way.
- `design_scale.md` records the results, and the time that Xaga estimates for the first
  stage of a rebuild matches them.
- If the row stage is not faster, the change does not merge. The results are recorded,
  and the user decides what to do next.

## Out of scope

- Reading more than four Entry files at once.
- Topic and Feed files, and other readers of Entry files, such as `for_each_entry`.
- Tag resolution and row comparison, which stay on the calling thread.

## References

- [Benchmark and measurements](https://github.com/reedable/xaga/pull/290)
- [`persistence/walk.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/walk.rs)
- [`persistence/identity.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/identity.rs)
- [`recovery/embeddings.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/embeddings.rs)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#fresh-recovery-reads-and-batches)
