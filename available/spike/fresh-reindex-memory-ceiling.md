# Measure fresh-reindex memory and evaluate bounded dispatch

## Summary

Fresh recovery collects domain objects and enqueues content-carrying embedding
jobs for the corpus. Measure peak memory at the design target and identify
which dispatch designs can bound recovery and queued work.

### Evidence and examples

The original estimate put queued payloads alone at roughly 10–20 GB for one
million Entries. Peak memory for the current recovery path remains unmeasured
at the design target.

## Requirements

- Evaluate whether each candidate bounds peak recovery and queued-payload memory independently of corpus size.
- Preserve the rule that embedding consumes the authoritative object produced by the recovery read unless a different consistency model is explicitly selected.
- Keep bulk database insertion and embedding backpressure compatible with priority-tier fairness and shutdown behavior.
- Do not replace memory pressure with unbounded file rereads or queued identifiers.

- Increase a synthetic workload toward the documented design scale in stages.
  Record Entry and Topic counts, payload sizes, peak memory, and queue depth.
  Set a memory budget based on available RAM before the run. Stop before
  exhausting it and report the largest completed stage and the limiting phase.

## Remaining work

- Measure peak memory and queue depth at the [multi-million-Entry design target](../../../../xaga/main/docs/architecture/runtime/design_scale.md). Include corpus-sized collections retained outside the embedding queue, such as the Topic list used for reverse-index reconciliation.
- Compare bounded channels, producer-consumer chunking, and staged recovery batches, including their consistency and throughput costs. The [service loop](../../../../xaga/main/crates/xaga-core/src/embeddings/service.rs#L503) awaits dispatch inline, so an enqueue that waits for room in a full queue cannot rely on that loop to drain it.
- Record the measured peak and where memory accumulates. Compare the options
  and recommend a backpressure and ownership model for a follow-up story,
  including how to verify memory, cancellation, restart, and Interactive-tier
  responsiveness.

## References

- [Recovery dispatch and bulk insertion](../../../../xaga/main/crates/xaga-core/src/recovery/dispatch.rs)
- [What a message carries](../../../../xaga/main/docs/architecture/runtime/carry_intent_end_to_end.md#what-a-message-carries)
- [Entry embedding write measurements](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#entry-embedding-writes)
