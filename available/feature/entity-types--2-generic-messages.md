# Indexing messages named by action

## Summary

Indexing message names combine an action and a type, and the payload states the
type again. Name each message by its action and carry the type in the payload.

### Evidence and examples

- `UpsertEntry`, `UpsertEntryBatch`, `UpsertTopic`, `EmbedEntry`, `EmbedTopic`
  and `EmbedFeed` (`crates/xaga-core/src/embeddings/service.rs:96-150`).
- `UpsertEntry` and `EmbedEntry` carry an `Article`.
- Topic embedding always runs at Interactive priority; an Entry embedding runs
  one step after its upsert (`service.rs:192-204`, `:1294-1304`).

## Sequencing

Part 2 of `entity-types`, after part 1. Part 3 follows.

## Requirements

- `Upsert`, `UpsertBatch` and `Embed` replace the messages listed above.
- `Payload` is one type with a variant each for `Article`, `Topic` and `Feed`.
- `UpsertBatch` holds any `Payload`. Nothing queues a batch of Topics or Feeds
  yet. This is intentional.
- The message enum is named `Message`.
- A `Feed` is handled the same way as a `Topic`: `Upsert` writes its row without
  computing a vector, then queues `Embed`. Recovery does the same, as it does
  for Topics: fresh recovery bulk-inserts the rows and queues `Embed`
  (`crates/xaga-core/src/recovery/dispatch.rs:244-254`), an incremental `Upsert`
  failure counts through `correction_failed` and `ConfirmRecovery` as a Topic
  upsert does, and CLI recovery writes the row before embedding, as it does for
  Topics (`crates/xaga-core/src/recovery/inline.rs:98-100`).
- Feed rows keep the timestamp rules in `docs/architecture/runtime/feed_refresh.md`
  ("Feed timestamps").
- `Feed` messages use these priorities:

  | When     | `Upsert`    | `Embed`     |
  | -------- | ----------- | ----------- |
  | Add      | Interactive | Interactive |
  | Edit     | Interactive | Interactive |
  | Import   | Maintenance | Maintenance |
  | Refresh  | Maintenance | Maintenance |
  | Recovery | Maintenance | Maintenance |

- Update the tier rules in `run_loop` (`crates/xaga-core/src/embeddings/service.rs`)
  and `docs/architecture/runtime/definition_of_priority.md` to match this table.
- Handling for `Article` and `Topic` is unchanged.
- Add includes re-adding a saved URL and retrying a saved feed whose first
  refresh failed (`docs/architecture/runtime/carry_intent_end_to_end.md`).
- Update the documents and training lessons that name the old messages,
  including `docs/architecture/runtime/crash_consistency.md`,
  `docs/architecture/runtime/design_scale.md` and `docs/training/lessons.js`.

## Out of scope

- Renaming `SyncAnnotations`. It keeps its name.

## References

- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/recovery/dispatch.rs`
- `src-tauri/src/commands/`
- `src-tauri/src/lib.rs`
- `docs/architecture/runtime/carry_intent_end_to_end.md`
- `docs/architecture/runtime/definition_of_priority.md`
- [Rules for ID and state messages](../spike/job-payload-modeling.md)
