# Do not report a read of a replaced index version as an error

## Summary

Routine index maintenance can replace the version that a read is using, and the read then
fails. Xaga reports this as an error although the index is intact. Read again from the
latest version, and report an error only when the index cannot answer from it. The user
chose this definition of an error.

### Evidence and examples

On December 26, 2026, Xaga 0.34.0-dev opened with “Xaga couldn’t load this list. Your saved
data is not affected.” in **All Items**, while the sidebar showed its counts.

- Recovery compacts the index at launch while the first list read runs. In a test on
  copies of that library's index, the list failed in up to 46 of 132 launches, with
  “Not found” for a data file that compaction had deleted. Reading again succeeded every
  time.
- The index status is Ready during routine recovery, and `index_access.md` says that a read
  that fails while Ready shows an error with **Retry**. `isIndexStatusError` exempts only
  the four codes for an index that is not ready.
- `From<lancedb::Error> for EmbeddingsError` turns every LanceDB failure into text with the
  code `embeddings:lancedb`, so the UI cannot tell a replaced version from a damaged index.
- Compaction commits the new version before it deletes the files of older ones. A read that
  failed for this reason therefore used a version that is no longer the latest.

## Sequencing

Start after [Keep a slow read's index files through one compaction](../../active/bugfix/compaction-fails-slow-reads.md)
merges. It makes these failures rare but not impossible: a read that is still running when
a second compaction finishes can fail. It also changes the same section of
`index_access.md`.

## Requirements

- When an app command's index read fails and the version it used is no longer the latest,
  the command reads once more from the latest version. If that succeeds, the command
  returns its result as if the first read had not failed.
- If the version is still the latest, or the second read also fails, the command returns
  the error. The UI shows it as it does now.
- This holds for every app command that reads the index, in one place where possible. It
  includes the counts that a failed read leaves unknown.
- It holds at launch, later in a session, and in a read-only window while another Xaga
  process maintains the index.
- While the command reads again, a view shows its normal loading state, with no notice,
  notification, or Error Console entry. The log records that the read was repeated.
- The decision compares versions. It does not match the text of an error.
- The second read uses the filter and options of the first and does not mix results from
  two versions.
- Tests control the order of the read and the compaction, and do not depend on timing. They
  cover a read that succeeds the second time, on a shared handle and on its own connection,
  a second failure, and a failure on the latest version, which is not repeated.
- `index_access.md` defines which failed reads are errors. `list_view.md` and
  `user_guide.md` agree with it.

## Out of scope

- When and how compaction deletes files.
- Showing Preparing, or holding back reads, until startup recovery ends. It would hide a
  list that can be used, and compaction also runs later in a session.
- Reading again by itself after a real error. **Retry** stays.

## References

- [`library_index.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/library_index.rs)
- [`embeddings/mod.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/mod.rs)
- [`embeddings/db/lifecycle.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/lifecycle.rs)
- [`useIndexReadErrors.ts`](https://github.com/reedable/xaga/blob/main/src/hooks/useIndexReadErrors.ts)
- [Index access](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/index_access.md)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
