# Define read-state propagation latency and consistency

## Summary

Marking an entry read persists the file before an Interactive `SyncState` updates LanceDB and emits state events. Entity state and aggregate unread counts can therefore become visible at different times. The dominant latency and intended read-after-write contract are undefined.

### Verified current behavior

`mark_entry_read` and `mark_entry_unread` await the library writer before
queueing `Job::SyncState` in `src-tauri/src/commands/entries.rs`. They return
the saved Entry independently of completion of the index update. With indexing enabled,
`apply_state` emits the unread event after the LanceDB write succeeds. The
All Entities count provider refreshes after a 400 ms trailing debounce shared
by unread and embedding changes. Startup recovery compares read status
independently of the content checksum and repairs a stale index row from the
saved file.

### What happens when an entry is marked read

The sequence starts when viewing an unread entry triggers a read-state change.
Neither fixture measured the time from opening the entry to that trigger.

| Step | What Xaga does                                                                                                                                                         | Idle median (ms) | Indexing workload median (ms) | Native fixture (ms) |
| ---: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------: | ----------------------------: | ------------------: |
|    1 | The library writer saves the new read status to the entry file.                                                                                                        |             13.4 |                          20.0 |                   — |
|    2 | Xaga queues an Interactive job to update LanceDB. The job waits until the indexing service can start it.                                                               |             0.03 |                          0.10 |                   — |
|    3 | The indexing service looks up the entry in LanceDB and writes its new read status.                                                                                     |             17.3 |                          29.5 |                   — |
|    4 | After the LanceDB write commits, the indexing service sends the read-status change through a channel. The Tauri backend listens on that channel.                       |             0.07 |                           9.3 |                   — |
|    5 | The Tauri backend receives the change from the channel and emits the unread-change event to the WebView.                                                               |                — |                             — |                  ≈1 |
|    6 | The entry list receives the event and updates the entry's read status.                                                                                                 |                — |                             — |                   — |
|    7 | The All Entities count provider receives the same event, waits 400 ms to combine nearby changes, then requests the count from the Tauri backend and updates the badge. |                — |                             — |                 408 |

A dash marks an unmeasured step for that test. Step 2 times only the queue
wait. With 359 Interactive jobs ahead in the separate burst, the wait was
15.25 seconds. Step 4 times the LanceDB commit to receipt on the channel by
the backend test. Step 5 times Tauri emission to WebView receipt. The native
fixture updated a test display for step 6. Step 7 times WebView receipt to
the badge update, including the 400 ms debounce and 6 ms count request.

Steps 1–4 use a debug benchmark with two million synthetic LanceDB rows. Each
median comes from five samples. The indexing workload queued 24 Regular
embedding jobs, and some samples ran after that queue drained. Steps 5 and 7
use a separate native WebView fixture with one synthetic entry. In the backend
benchmark, reloading LanceDB and querying the All Entities count took a median
7.1 ms idle and 26.7 ms during the indexing workload.

### Why All Entities waits before requesting a count

The 400 ms debounce applies to both `unread:changed` and `embedding:changed`.
Either event restarts the timer. An isolated read-status change therefore waits
400 ms even when no other work is pending.

- **Mark all read** commits LanceDB updates in batches. In the baseline,
  the indexing service sent one unread-change notification per entry whose
  read status changed. The Tauri backend emitted each one to the WebView.
  See `mark_read` in `src-tauri/src/commands/entries.rs` and
  `apply_saved_states` in `crates/xaga-core/src/embeddings/pipeline.rs`.
- **Refresh feeds** emits one `feeds:refreshed` event per refresh operation,
  and the All Entities count provider listens for unread and embedding events
  independently of that event. Newly discovered articles enter LanceDB in
  batches. Each new unread entry can emit its own unread-change event after
  the batch commits. See `refresh_all_feeds` in
  `src-tauri/src/commands/feeds.rs` and the batch upsert in
  `crates/xaga-core/src/embeddings/pipeline.rs`.

The spike branch changes `unread:changed` to carry an array of Entries.
Mark all read now sends one array for each successful LanceDB read-status
write, using the entries that changed in that write. The payload length
follows the write. Individual changes and feed refresh upserts still send
one-entry arrays. The 400 ms All Entities debounce still applies.

An immediate count request on each feed refresh entry event could issue many
identical queries for one committed batch. The open design
question is whether to refresh immediately on a signal that represents a
committed single change or batch, or refresh immediately on the first event
and combine the rest while a request is active. Neither policy has been
measured under a bulk workload.

### Options and recovery behavior

| Option                                         | Visibility and cost                                                                                                                                                                                             | Failure and restart                                                                                                                                                                                           |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep the asynchronous index update             | The command can return after the file save. The Entry event waits behind the queue, and the count also waits for the debounce and a fresh query.                                                                | A missing service or failed index write can leave the indexed views stale after command success. Recovery reconciles the index from the saved file.                                                           |
| Await index write-through                      | An acknowledgement from the indexing consumer could guarantee index visibility before success. Command latency would include the queue and commit. The sidebar count would still follow its own refresh policy. | The command would need to report a saved Entry with indexing pending or failed when the file write succeeds first. Recovery still repairs interruption between the two writes.                                |
| Carry a committed aggregate delta in the event | Item and count could update from the same committed event. This could remove the count query and debounce from the common event path. The event would still wait behind the queue.                              | The recipient would need ordering or deduplication and a full snapshot after missed events or restart. The saved file remains authoritative. Counts with collection-specific membership need their own rules. |

## Requirements

- Preserve durable-file authority and backend-authoritative UI state.
- Define separate visibility guarantees for the changed item and derived aggregate counts.
- Avoid presenting a completed state that the backend has not accepted.
- Measure file write, queue wait, database update, event delivery, and count recomputation separately.

## Remaining work

- Measure render latency in the production article list and sidebar together at design scale.
- Define the required consistency and latency bounds for user-initiated state changes.
- Present the options, with their measurements and failure behavior, for
  decision. Replace this spike with implementation tasks after that decision.
  Implementation verifies rapid repeated changes and large-library counts.

## References

- `src-tauri/src/commands/entries.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/pipeline.rs`
- `src/platform/TauriPlatform.ts`
- `src/components/list/EntityList.tsx`
