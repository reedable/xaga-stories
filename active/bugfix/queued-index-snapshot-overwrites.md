# Stop queued index snapshots from overwriting newer rows

## Summary

Some indexing messages carry an object read or saved earlier. When one runs after
a newer change has reached the index, it can restore old values or recreate a
deleted row. Make these messages leave newer index data alone. Library files are
not affected.

### Evidence and examples

Temporary tests against commit `45b951a0` called the write functions directly and
observed the following. The queue orderings come from reading the code and were not
reproduced through the running service.

| Write | Observed | Ordering that reaches it |
| --- | --- | --- |
| `sync_entry_row` with an unread, uncolored snapshot after `apply_state` set read and blue | The row became unread and uncolored, and one unread event and one bookmark event were sent | A recovery `Upsert` waits at Maintenance while the user changes the article |
| `embed_entry_vector_with` with an older article after a newer one was synced | The row's title returned to the older title, with a vector | A recovery `Embed` at Maintenance runs after a newer save's `Upsert` and `Embed` |
| `embed_topic_vector` after the Topic's row was deleted | The row was recreated | `Delete` runs before the Topic's queued `Embed` |

Found by reading the code, not tested: a recovery `Upsert` can also restore an
article's older title and content (`changed_entry_row`), and can recreate a Topic
deleted while the message waited (`sync_topic_row`).

`embed_feed_with` and `embed_annotations` already skip a missing row and a row
whose checksum differs.

## Requirements

- `Embed` for an Article, Entry, or Topic writes a vector only to an existing row
  whose checksum matches the carried input, and changes no other column. It never
  creates a row.
- A Topic `Embed` that is skipped because the row is missing does not load the
  Topic for membership scoring.
- A recovery `Upsert` for an Article or Entry does not replace a newer title,
  content, read status, or color, and sends no change event with an older value.
  Read the current values from the saved file when the message runs, as
  `SyncStateBatch` does.
- A recovery `Upsert` for a Topic does not recreate the row of a deleted Topic or
  replace newer Topic values.
- App recovery and CLI recovery still create missing rows, complete pending
  vectors, and correct rows edited outside Xaga.
- Tests cover each ordering in the table and the two untested cases, including at
  least one through the embedding service's queues.
- Record the added file reads per repaired article in
  `docs/architecture/runtime/design_scale.md`, with a measurement or as unmeasured.
- Remove the exceptions listed under **What a message carries** in
  `docs/architecture/runtime/carry_intent_end_to_end.md`.

## Out of scope

- Typed IDs in indexing messages.
- Limiting recovery or queue memory.
- Changing the vector write to a targeted LanceDB update. The measurements in
  `design_scale.md` support keeping the current write.

## Remaining work

- Update `entry_embedding_respects_vector_state_and_metadata_only_gate`, which
  expects `Embed` to fill a missing row and a row with an obsolete checksum.
- Account for a failed bulk insert during fresh recovery. `Embed` currently creates
  the rows that insert missed. After this change, a later recovery creates them.

## References

- `crates/xaga-core/src/embeddings/pipeline.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/recovery/dispatch.rs`
- `crates/xaga-core/src/recovery/inline.rs`
- `docs/architecture/runtime/carry_intent_end_to_end.md`
- `docs/architecture/runtime/crash_consistency.md`
- `docs/architecture/runtime/design_scale.md`
