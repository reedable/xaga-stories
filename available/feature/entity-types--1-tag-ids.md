# Tag IDs on Entry and Annotation

## Summary

Tag IDs are looked up after an Entry is read, just before an indexing message is
queued, and travel beside the Article. Make them part of `Entry` and
`Annotation`, set when the `Entry` or `Annotation` is built.

### Evidence and examples

- `Entry.tags` holds readable names; its comment says "Never indexed IDs"
  (`crates/xaga-core/src/domain.rs:182-184`).
- `enqueue_entry` and `enqueue_entries` resolve IDs before queuing
  (`src-tauri/src/lib.rs:213-232`, `:246`).
- `UpsertEntry`, `UpsertEntryBatch` and `SyncAnnotations` carry `tag_ids` or
  `annotation_tag_ids` (`crates/xaga-core/src/embeddings/service.rs:96-180`).
- Index rows already store tag IDs
  (`crates/xaga-core/src/embeddings/db/mod.rs:69`), and `entry_from_row` drops
  them (`crates/xaga-core/src/embeddings/pipeline.rs:673`).
- IDs are resolved before queuing so that a queued snapshot cannot recreate a
  retired tag name (`docs/architecture/library/tags.md:246-252`).

## Sequencing

Part 1 of `entity-types`. Part 2 follows.

## Requirements

- Every `Entry` and `Annotation` carries the tag IDs of its registered tag names
  from the moment it is built. This includes an `Entry` built from an index
  row, which takes the IDs the row holds.
- Tag names and tag IDs are separate lists, not name/ID pairs. No code needs to
  know which ID belongs to which name, so do not rely on their order.
- Tags that are not known are represented as `Unknown`, not `None`. `Unknown`
  differs from an empty list, which means there are no tags.
- An `Entry` parsed from a feed or a bookmarks file has `Unknown` tags and tag
  IDs. It is not looked up in the library while it is parsed.
- A name the registry does not know, such as one added in an external editor,
  has no ID until recovery registers it. Reading a file does not register it and
  does not fail on it.
- Queuing no longer runs tag discovery in the registry writer lane
  (`enqueue_entry` and `enqueue_entries` in `src-tauri/src/lib.rs` stop calling
  `resolve_entry_tags` and `resolve_annotation_tags`). That includes discovery's
  observation of renaming, merging and deleting labels. Recovery keeps calling
  them (`crates/xaga-core/src/recovery/embeddings.rs:215`, `:240`), so it still
  registers names and records pending cleanup. A file the index missed can keep
  a stale label, a consequence `docs/architecture/library/tags.md` already
  accepts. This is intentional.
- No indexing message carries tag IDs beside its entity.
- A queued entity cannot recreate a retired tag name. Rename, merge and delete
  corrections apply to the IDs on the entity.
- Library files keep readable tag names. The library storage model is unchanged.
- The payload sent to the UI includes the tag IDs, and the UI `Entry` and
  `Annotation` types carry them. No UI code reads them yet. This is intentional.
- Update the `Entry.tags` comment and the tag storage document, including the
  statements that producers resolve labels before queuing
  (`docs/architecture/library/tags.md:186-191`, `:246-252`, `:320-323`).

## Remaining work

- Measure the cost of looking up IDs on every read at the design scale.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/md.rs`
- `crates/xaga-core/src/tags.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/recovery/`
- `src-tauri/src/lib.rs`
- `src/domain.ts`
- `src/platform/native/payloads.ts`
- `crates/xaga-core/src/library_writer/operations.rs`
- `docs/architecture/library/tags.md`
