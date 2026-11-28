# Consolidate the compaction triggers

## Summary

The service keeps a separate Interactive interval and a shared Regular and
Maintenance interval. The first Maintenance job after an Interactive drain
can trigger compaction before that job runs. Explicit compaction and index
creation jobs reset the background interval. Recovery also compacts directly
before deciding whether the index needs a fresh or incremental rebuild.
Preserve these distinctions when identifying shared logic.

## Requirements

- Preserve each trigger's cadence, counter resets, failure handling, and
  ordering relative to jobs and drain notifications.
- Keep the Interactive threshold independent of the shared background
  threshold. Preserve recovery's compaction and index creation order.

## Remaining work

- Consolidate duplicate compaction invocation and interval bookkeeping where
  the trigger contracts match. Keep tier-specific scheduling explicit.
- Verify the same compaction sequence, counter resets, and drain notifications
  for sustained Interactive work, mixed Regular and Maintenance jobs, and
  fresh and incremental recovery, including explicit compaction and index
  creation jobs.
- Compare compaction duration and fragment growth before and after using the
  same Interactive and recovery workloads.

## References

- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/db/lifecycle.rs`
- `crates/xaga-core/src/recovery/dispatch.rs`
