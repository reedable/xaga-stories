# Tune fresh-recovery bulk insertion

## Summary

Fresh recovery walks source files and inserts rows in fixed batches of 1,024. The effects of read concurrency and batch size on throughput, memory, and Interactive responsiveness have not been measured at the design target.

### Evidence and examples

`BULK_BATCH` is a constant of 1,024 rows
(`crates/xaga-core/src/recovery/dispatch.rs:207`). `bulk_insert_rows` appends
each source record, including an Article's annotation rows, before checking the
threshold, so a batch can exceed 1,024 rows (`dispatch.rs:210–225`). The same
pass queues `Job::EmbedEntry` carrying the `Article` at the Maintenance tier.
`design_scale.md` names an unmeasured batch size and a sequential read loop as
unverified choices. Not yet read: the concurrency of the source walk
(`crates/xaga-core/src/recovery/embeddings.rs:106`).

## Requirements

- Keep memory and outstanding I/O bounded.
- Preserve deterministic recovery outcomes and the source-read reliability checks that gate deletion.
- Do not starve Interactive work while recovery reads or commits batches.
- Select concurrency and batch size from measurements rather than a fixed assumption.

## Remaining work

- Measure source-read, row-construction, batch-commit, and embedding time separately.
- Benchmark representative batch sizes and bounded read concurrency on realistic libraries.
- Present constants, adaptive values, and configuration as options, with the measurements, for decision. Replace this spike with implementation tasks after that decision. Implementation verifies memory, throughput, and foreground latency.

## References

- `crates/xaga-core/src/recovery/dispatch.rs`
- `crates/xaga-core/src/recovery/embeddings.rs`
- `crates/xaga-core/src/embeddings/db/mod.rs`
- `docs/architecture/runtime/design_scale.md`
