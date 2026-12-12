# Spike: Embedding backfill per-row costs

## Summary

Backfill computes vectors one object at a time, retrieves the existing row, replaces it, and periodically compacts the growing table. Commit and compaction costs scale per row across the corpus. The current object-carrying path does not reread files during the embedding pass.

### Evidence and examples

The code does not use the term "backfill". The path is the `EmbedEntry` job
(`crates/xaga-core/src/embeddings/service.rs:1311–1324`): `embed_entry_vector_with`
fetches the existing row, computes the vector, and upserts the row
(`crates/xaga-core/src/embeddings/pipeline.rs:589–647`). Compaction runs on an
interval (`service.rs:476–500`). A fresh backfill is fresh recovery after a reset:
it bulk-inserts rows and queues `EmbedEntry` at the Maintenance tier
(`crates/xaga-core/src/recovery/dispatch.rs:205–260`). An incremental backfill is
the `EmbedEntry` that `UpsertEntry` queues (`service.rs:1266`).

## Requirements

- Measure embedding compute separately from database read, write, and compaction time.
- Preserve checksum gating and reconcile-managed columns during vector updates.
- Bound memory and retain foreground-tier responsiveness.
- Keep interrupted backfills restartable from durable state.

## Remaining work

- Profile fresh and incremental backfills at representative scale.
- Compare vector-only updates, bounded batch replacement, and current per-row replacement.
- Evaluate compaction cadence together with the selected write shape.
- Present the options, with their measured costs and their effects on restart,
  checksum, membership, and latency behavior, for decision. Replace this spike
  with implementation tasks after that decision.

## References

- `crates/xaga-core/src/embeddings/pipeline.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/db/mod.rs`
- `docs/architecture/runtime/design_scale.md`
- [Fresh-reindex memory investigation](../../available/spike/fresh-reindex-memory-ceiling.md)
