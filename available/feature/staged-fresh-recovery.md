# Fill an empty index in stages with bounded memory

## Summary

A fresh recovery keeps every parsed article until the scan ends, then moves them all to
a queue that has no limit. Interactive work and shutdown wait until the last row is
written. Write the rows in batches during the scan and drop the articles. Then compute
the vectors by reading the files again in small groups. The user chose this design.

### Evidence and examples

Peak memory of the stage that writes the rows, measured without a model on an Apple M1
Max:

| Articles | Text | Current | Scan alone | Batches of 1,024 | Batches of 8,192 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000,000 | 1.7 KB | 3,196 MiB | 421 MiB | 754 MiB | not measured |
| 2,000,000 | 1.7 KB | 6,648 MiB | 830 MiB | 1,544 MiB | 854 MiB |
| 500,000 | 10 KB | 5,982 MiB | 217 MiB | 311 MiB | not measured |

- With two million articles the stage took 778 s. `run_loop` awaits `dispatch_recovery`,
  so it handles no other message and no shutdown request in that time.
- A vector takes about 62 ms. The cost of the second read was not measured.
- Memory while vectors are computed was not measured.
- An interrupted build resumes as an incremental recovery. That queues one message for
  each article to correct and writes missing rows one at a time.

## Sequencing

1. The pull request for `spike/fresh-reindex-memory-ceiling` merges. It adds the
   `fresh_recovery_memory_at_design_scale` benchmark and its results.
2. [Read four files at once and insert 4,096 rows at a time](../../active/feature/faster-fresh-recovery.md)
   merges. It changes the same code and sets the batch size.
3. This story starts.

## Requirements

### Rows

- The scan runs in its own task and sends batches through a channel with a fixed limit.
  The service loop stays the only writer of the index.
- The service loop handles waiting Interactive messages and shutdown between batches.
- No article text is kept after its rows are written.
- Rows are written with their Feeds. A Feed change saved during the scan is not undone.
- An article, Topic, or Feed that is added, edited, or deleted during this stage ends
  with one row that matches its saved file, or no row if it was deleted. The same holds
  for its annotations.

### Vectors

- This stage starts after the last row is written. It finds rows without a vector in the
  index, a limited number at a time, and reads their files again.
- Vectors use the file as it is when it is read again. If its content no longer matches
  the row, the row is corrected from the file first.
- A row whose file is missing or unreadable, or whose vector fails, does not stop the
  stage or make it repeat without end.
- Annotations and Feeds get their vectors too. Topic vectors stay Interactive.
- Interactive and Regular work runs before the next vector of this stage.
- Topic membership, compaction, and index creation still follow the last vector.

### Both stages

- Neither the text nor the IDs waiting in memory for either stage grow with the library.
  The IDs and Feed memberships that the scan itself keeps are the exception.
- Quitting during either stage ends after the batch or vector in progress. The next start
  completes the build without duplicate rows and without computing finished vectors
  again. It does not queue a message for each remaining article.
- If a file cannot be read, recovery still deletes no rows. If a batch cannot be written,
  the build stays unfinished and the next start resumes it.
- Rebuild progress, the unfinished-build record, and the answer that recovery has
  reconciled the rows keep their current meaning.

### Verification

- Tests cover adding, editing, and deleting during the row stage, a file that changes
  between the two reads, and quitting and restarting in each stage.
- The memory benchmark runs with one and two million articles of 1.7 KB and 500,000 of
  10 KB. At each size the row stage peaks at most 256 MiB above the scan alone.
- Peak memory of the vector stage is measured at two library sizes with the same number of
  vectors computed, and does not grow with the text of the articles still waiting.
- The longest wait of an Interactive message is measured in each stage.
- The time to find the next rows without a vector is measured with two million rows, and
  the time to read a file again is compared with the time for its vector.
- `design_scale.md` records the results. `carry_intent_end_to_end.md` and
  `crash_consistency.md` describe the new behavior.

## Out of scope

- The memory that the scan itself keeps, about 0.4 KiB for each article.
- Routine incremental recovery, which queues IDs and not text.
- The CLI's in-process recovery.
- Faster vectors.

## References

- [`recovery/dispatch.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/dispatch.rs)
- [`recovery/embeddings.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/embeddings.rs)
- [`embeddings/service.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/service.rs)
- [`embeddings/rebuild.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/rebuild.rs)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
- [What a message carries](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/carry_intent_end_to_end.md#what-a-message-carries)
- [Unfinished builds](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md#unfinished-builds)
