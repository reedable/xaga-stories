# Bound fresh-reindex memory

## Summary

Fresh recovery collects domain objects and enqueues content-carrying embedding
jobs for the corpus. Bound memory used by recovery and its queued work.

### Evidence and examples

The original estimate put queued payloads alone at roughly 10–20 GB for one
million Entries. Peak memory for the current recovery path remains unmeasured
at the design target.

## Requirements

- Bound peak recovery and queued-payload memory independently of corpus size.
- Preserve the rule that embedding consumes the authoritative object produced by the recovery read unless a different consistency model is explicitly selected.
- Keep bulk database insertion and embedding backpressure compatible with priority-tier fairness and shutdown behavior.
- Do not replace memory pressure with unbounded file rereads or queued identifiers.

## Remaining work

- Measure peak memory and queue depth at the [multi-million-Entry design target](../../xaga/docs/architecture/design_scale.md). Include corpus-sized collections retained outside the embedding queue, such as the Topic list used for reverse-index reconciliation.
- Compare bounded channels, producer-consumer chunking, and staged recovery batches, including their consistency and throughput costs. The [service loop](../../xaga/crates/xaga-core/src/embeddings/service.rs#L464-L473) awaits dispatch inline, so an enqueue that waits for room in a full queue cannot rely on that loop to drain it.
- Select a backpressure and ownership model.
- Implement bounded dispatch and verify memory, cancellation, restart, and Interactive-tier responsiveness.

## References

- [Recovery dispatch and bulk insertion](../../xaga/crates/xaga-core/src/recovery/dispatch.rs)
- [Job payload modeling](../deferred/spike__job-payload-modeling.md)
- [Embedding backfill costs](spike__embed-backfill-per-row-costs.md)
