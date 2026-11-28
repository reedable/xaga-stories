# Share batch flushing during fresh recovery

## Summary

Fresh recovery's article and Topic paths both accumulate embedding rows,
flush at the same threshold, and write the final batch. Share that flush
logic while keeping row construction and job scheduling in each path.

## Requirements

- Preserve the batch threshold and flush once per source record when the
  accumulated rows meet that threshold. Keep an article and its annotations
  in the same batch. Preserve final flush and log-and-continue behavior.
- Keep row and tag construction, job payloads, and enqueue order unchanged.
  Article embeddings remain Maintenance and Topic embeddings remain Interactive.

## Remaining work

- Consolidate threshold and final batch flushing in
  `crates/xaga-core/src/recovery/dispatch.rs`.
- Verify a threshold reached mid-recovery, a final partial batch, and the
  existing behavior when a batch write fails. Check that both recovery paths
  retain their job ordering and priorities.

## References

- [Fresh recovery dispatch](../../xaga/crates/xaga-core/src/recovery/dispatch.rs)
- [DRY principle](../../xaga/docs/principles/dry.md)
- [Related indexing refactors](../backlog/refactor__dry-consolidation.md)
