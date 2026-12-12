# Spike: Embedding backfill per-row costs

## Summary

Backfill computes vectors one object at a time, retrieves the existing row, replaces it, and periodically compacts the growing table. Commit and compaction costs scale per row across the corpus. The current object-carrying path does not reread files during the embedding pass.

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
