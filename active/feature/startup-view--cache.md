# Cache the last list view per library

## Summary

Save a small snapshot of the last displayed collection in the main WebView's IndexedDB so Xaga can restore useful browsing context while the live list is loading.

## Sequencing

Part 1 of 3. Land this before [Restore the saved list at startup](../../available/feature/startup-view--restore.md) and [Offer to update the restored list](../../available/feature/startup-view--update.md).

## Requirements

- Make persistence opt-in under **Settings → Privacy → Keep main window state between launches**. On the next launch, use a dedicated persistent WebKit data store for the main WebView only when enabled. Switching off returns the main WebView to an ephemeral store and keeps existing data on disk.
- Use the existing IndexedDB view-state store. Key the bounded, replaceable snapshot by the name of the library that produced the list. Use the currently open library's name when restoring. Keep snapshots isolated when libraries share a name or a list request completes during a library switch.
- Save the collection, effective filters and sort, selected article identity, scroll anchor, and the minimum ordered row summaries needed to display one viewport and open its entries by ID. Keep article bodies out of the snapshot. Save only from an authoritative list result and its displayed context.
- Handle missing, invalid, and unreadable snapshots as cache misses. A cache read or write failure leaves ordinary browsing available.
- Verify persistence across a normal desktop restart, isolation across two libraries, and cache miss behavior.

## References

- [IndexedDB view-state store](https://github.com/reedable/xaga/blob/main/src/storage/viewState.ts)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
