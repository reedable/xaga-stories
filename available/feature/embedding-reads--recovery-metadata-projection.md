# Reduce memory for recovery's metadata read

## Summary

Recovery reads every column of the embeddings table, including every vector, to
build its metadata map. It needs only whether each row has a vector. Read the
metadata columns in one query and find the rows without a vector in a second.

### Evidence and examples

`list_entries_meta` runs a query with no column projection and collects every
batch before it builds the map. A benchmark compared it with two alternatives on
synthetic tables in which 2% of rows had no vector. All three produced the same map.

Measured with release builds on an Apple M1 Max, macOS 27.2.1. Memory is the
median peak physical footprint, with each read in its own process:

| Rows    | Runs of each | Current   | Two queries |
| ------- | -----------: | --------: | ----------: |
| 100,000 |           30 |   462 MiB |     260 MiB |
| 400,000 |            5 | 1,484 MiB |     677 MiB |

- **Estimate, not measured:** at two million rows, about 6.8 GiB for the current
  query and 2.0–2.8 GiB for two queries.
- **Time:** query and map time was about 0.25 seconds for both at 400,000 rows. At
  100,000 rows on a busy machine, the medians were 136 ms for the current query
  and 186 ms for two queries.
- **One query is worse:** selecting `vector IS NOT NULL` with the metadata peaked
  at 300 MiB at 100,000 rows, and was slower than the current query and than two
  queries.
- **Remaining cost:** finding the rows without a vector still adds temporary
  memory, about 170 MiB at 100,000 rows and 340 MiB at 400,000. The map itself
  still grows with the table.

## Sequencing

Start after the benchmark on the Xaga branch
`spike/embedding-reads--recovery-metadata-memory` merges.

## Requirements

- `list_entries_meta` does not return vector values from either query.
- The map is unchanged for every row kind, including rows without a vector,
  annotation references and membership, colors, tags, and read status.
- Recovery still detects missing, stale, pending-vector, annotation-drift, and
  orphaned rows. An incomplete file walk still cannot authorize deletion.
- A write that commits between the two queries cannot make recovery treat a row
  without a vector as having one.
- If either query fails, `list_entries_meta` returns an error, not a partial map.
- Tests cover map contents for each row kind, rows with and without a vector, and a
  write between the two queries.
- The recovery metadata benchmark, run before and after the change at 100,000 and
  400,000 rows, shows lower peak memory. `design_scale.md` records the result.

## Out of scope

- Reducing the size of the map or building it from a stream of batches.
- Storing vector presence in a new column, which would change the library storage
  model.
- Other queries that read the embeddings table.

## References

- [Metadata query](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [Recovery](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/recovery/embeddings.rs)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
- [Crash consistency](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
- [LanceDB filters](https://github.com/reedable/xaga/blob/main/docs/architecture/security/index_filters.md)
