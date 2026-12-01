# Read API scale gaps

## Summary

List-all and collection reads materialize complete result sets. Feed reads build one `id IN (...)` predicate for the entire membership, and database index coverage does not match the application sort order. `Virtuoso` limits rendered DOM rows but not backend reads or frontend retention.

### Evidence and examples

The user observed that All items appeared to load instantaneously with each
of the All, Unread, and Saved filters in a library of 108,000 Entries. This
is a visual observation without timing or memory measurements.

## Requirements

- Bound query size, transferred rows, and retained list state at the design target.
- Preserve deterministic ordering across pages when sort keys tie or rows change.
- Preserve filtering, collection membership, selection, keyboard navigation, and live-event updates.
- Avoid constructing unbounded SQL predicates for large ID sets.
- Align indexes with the selected server-side filter and sort plan.

## Remaining work

- Measure all-items, large-feed, and large-Topic reads at target sizes.
- Compare offset windows, stable cursors, and chunked membership queries.
- Define page invalidation and reconciliation for live state and annotation events.
- Select the sort key, tie-breaker, and supporting indexes.
- Implement the read API and incremental `EntityList` loading with scale and navigation tests.

## References

- `crates/xaga-core/src/embeddings/db/mod.rs`
- `crates/xaga-core/src/query/items.rs`
- `crates/xaga-core/src/query/topics.rs`
- `src/components/list/EntityList.tsx`
- `docs/architecture/design_scale.md`
- [Read-model abstraction](spike__db-as-cache-read-abstraction.md)
