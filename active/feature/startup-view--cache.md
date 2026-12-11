# Cache the last list view per library

## Summary

Save a small snapshot of the last displayed collection in the main WebView's IndexedDB so Xaga can restore useful browsing context while the live list is loading.

## Sequencing

Part 1 of 3. Land this before [Restore the saved list at startup](../../available/feature/startup-view--restore.md) and [Offer to update the restored list](../../available/feature/startup-view--update.md).

## Requirements

- Use the existing IndexedDB view-state store. Key the bounded, replaceable snapshot by the name of the library that produced the list. Use the currently open library's name when restoring. Keep snapshots isolated when libraries share a name or a list request completes during a library switch.
- Save the collection, effective filters and sort, selected article identity, scroll anchor, and the minimum ordered row summaries needed to display one viewport and open its entries by ID. Keep article bodies out of the snapshot. Save only from an authoritative list result and its displayed context.
- Handle missing, invalid, and unreadable snapshots as cache misses. A cache read or write failure leaves ordinary browsing available.
- Verify persistence across a normal desktop restart, isolation across two libraries, and cache miss behavior.

## Remaining work

### Desktop persistence blocker

At Xaga commit `c8088c08da90374187edb77f07fac379a9f646de`, the
desktop app saved six viewport rows after scrolling and selecting an Entry
in the first of two same-name fixture libraries. After **Switch library**
restarted Xaga in the second library, reading the first library's snapshot
returned `undefined`. The main macOS WebView uses a nonpersistent WebKit data
store under the documented UI network policy.

Resolve the storage design before repeating the desktop switch and normal
restart checks. Capture the first library's viewport and selection before
switching, verify both same-name libraries' independent snapshots after the
switch and restart, and confirm that an unused library path returns a cache miss.

## References

- [IndexedDB view-state store](https://github.com/reedable/xaga/blob/main/src/storage/viewState.ts)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
