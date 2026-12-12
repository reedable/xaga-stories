# Define read-state propagation latency and consistency

## Summary

Marking an entry read persists the file before an Interactive `SyncState` updates LanceDB and emits state events. Entity state and aggregate unread counts can therefore become visible at different times. The dominant latency and intended read-after-write contract are undefined.

### Evidence and examples

`mark_entry_read` and `mark_entry_unread` enqueue `Job::SyncState`
(`src-tauri/src/commands/entries.rs:63`, `:179`). Not yet verified: that the
file write completes before the job is queued. `crash_consistency.md` (Article
reading state) says commands enqueue after the file mutation.

## Requirements

- Preserve durable-file authority and backend-authoritative UI state.
- Define separate visibility guarantees for the changed item and derived aggregate counts.
- Avoid presenting a completed state that the backend has not accepted.
- Measure file write, queue wait, database update, event delivery, and count recomputation separately.

## Remaining work

- Instrument the mark-read path through item and sidebar updates.
- Define the required consistency and latency bounds for user-initiated state changes.
- Compare the current asynchronous cache update, awaiting cache write-through, and event-carried aggregate deltas.
- Evaluate failure and restart behavior for each option.
- Present the options, with their measurements and failure behavior, for
  decision. Replace this spike with implementation tasks after that decision.
  Implementation verifies rapid repeated changes and large-library counts.

## References

- `src-tauri/src/commands/entries.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/pipeline.rs`
- `src/platform/TauriPlatform.ts`
- `src/components/list/EntityList.tsx`
