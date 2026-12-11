# Handle Mark all read as one operation

## Summary

**Mark all read** sends a separate `mark_entry_read` request for every
displayed Entry. With indexing on, each request saves the Entry file and queues
its own Interactive `SyncState` job, which replaces one database row. A read
status change made while those jobs are queued waits behind them. Handle the
action's index updates as a bulk operation.

### Evidence and examples

- The handler includes every displayed Entry, including Entries already read.
  A `SyncState` job replaces its row even when the value is unchanged.
- The [Interactive burst test](https://github.com/reedable/xaga/pull/126)
  queued 360 `SyncState` jobs against 2,000,000 cache rows. A mark-read made
  early in the burst took 26.39 s to emit its event, compared with 67–152 ms
  without the burst. The queue drained in 26.57 s.
- That test was a single debug-build run with synthetic data. It queued jobs
  directly, so it did not measure **Mark all read** itself.

## Sequencing

Part 1. Land this before
[feed refresh](../../available/feature/interactive-batching--feed-refresh.md),
[feed import](../../available/feature/interactive-batching--feed-import.md), and
[bookmark import](../../available/feature/interactive-batching--bookmark-import.md).
This story sets up the batching that all three use.

## Requirements

- Provide batching in the embedding service that native producers can use, for
  both read status and bookmark color updates (`SyncState`) and article upserts
  (`UpsertEntry`).
- Batched work keeps today's tier, per-Entry events, follow-up embedding, and
  the order of changes to the same Entry.
- Document the batching behavior in Xaga's architecture documentation.

- Mark the same Entries as today: those displayed in the ListView when the user
  activates the button, after its filters.
- Apply index updates in bounded batches instead of one commit per Entry.
- A single read status change made during the operation must not wait for the
  whole operation to finish.
- When the user changes the status of an affected Entry during the operation,
  the later action determines its saved and indexed status.
- Keep Entry files authoritative and write them through the library writer.
  Recovery must repair the index after an interruption.
- A failure on one Entry must not discard the changes to other Entries, and
  failures must still reach the user.
- Keep the UI driven by committed state. Preserve list membership, the read-only
  and Trash restrictions, and behavior with indexing off.
- If the change adds a native command, review it against the Tauri command
  surface rules, including the Entry IDs a caller supplies.
- Base batch limits on measurements at the design target.

## Out of scope

- Switching feed refresh, feed import, and bookmark import to the batching.
- Batching Topic membership updates.
- Reading history.

## Remaining work

- Measure **Mark all read** before and after the change: time to complete, and
  the delay of a single status change made during it.
- Decide how the action reaches the index: one bulk command from the UI, or
  grouping the queued jobs in the embedding service.
- Decide the acceptable delay for a single status change during the operation.
- Implement and verify the chosen approach, including browser coverage.

## References

- [Mark all read handler](../../../../xaga/main/src/components/list/useEntityListData.ts)
- [Read status commands](../../../../xaga/main/src-tauri/src/commands/entries.rs)
- [Embedding service](../../../../xaga/main/crates/xaga-core/src/embeddings/service.rs)
- [ListView behavior](../../../../xaga/main/docs/architecture/interface/list_view.md)
- [Commands and queued jobs](../../../../xaga/main/docs/architecture/runtime/carry_intent_end_to_end.md)
- [Definition of Priority](../../../../xaga/main/docs/architecture/runtime/definition_of_priority.md)
- [Crash consistency](../../../../xaga/main/docs/architecture/runtime/crash_consistency.md)
- [Tauri command surface](../../../../xaga/main/docs/architecture/security/command_surface.md)
- [Design scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
- [Broader Interactive batching story](../../deferred/feature/interactive-batch-command.md)
- [Reading history story](article-lifecycle--reading-history.md), which requires
  that bulk Mark read records no visits
