# Indexing messages named by action

## Summary

Indexing message names combine an action and a type, and the payload states the
type again. Name each message by its action and carry the type in the payload.

### Evidence and examples

- `UpsertEntry`, `UpsertEntryBatch`, `UpsertTopic`, `EmbedEntry`, `EmbedTopic`
  and `EmbedFeed` (`crates/xaga-core/src/embeddings/service.rs:96-150`).
- `UpsertEntry` and `EmbedEntry` carry an `Article`.
- Topic embedding always runs at Interactive priority; an Entry embedding runs
  one step after its upsert (`service.rs:192-204`, `:1272-1283`).

## Sequencing

Part 2 of `record-types`, after part 1. Parts 3 and 6 follow.

## Requirements

- `Upsert`, `UpsertBatch` and `Embed` replace the messages listed above.
- The payload is one type with a variant each for `Article`, `Topic` and `Feed`.
- Priority and handling for each type are unchanged.
- Update the documents and training lessons that name the old messages.

## Remaining work

- Decide what `Upsert` does with a `Feed`, which has no upsert today.
- Decide whether `SyncAnnotations`, which takes only an `Article`, keeps its
  name.
- Name the payload type.
- Decide whether the message enum itself is renamed to `Message`.

## References

- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/recovery/dispatch.rs`
- `src-tauri/src/commands/`
- `src-tauri/src/lib.rs`
- `docs/architecture/runtime/carry_intent_end_to_end.md`
- `docs/architecture/runtime/definition_of_priority.md`
- [Embedding payload rules](../spike/job-payload-modeling.md)
