# Share Article and Topic row-sync rules

## Summary

Article and Topic row sync separately implement the same rules for retaining
vectors and preserving indexed relationships. Share those rules in
`embeddings/pipeline.rs`.

## Requirements

- Preserve an existing vector only when its content checksum matches. Leave
  the vector pending when the row is new, its content has changed, or no
  vector existed.
- Before either path upserts a replacement row, carry forward the existing
  `topics` and `entities` values. Use empty values for a new row.
- Keep the Article and Topic workflows separate. Preserve each path's
  change detection, write and error behavior, and Article tag resolution,
  events, and annotation reconciliation.

## Remaining work

- Route both row-sync paths through shared implementations of those rules.
- Verify matching and changed checksums, new rows, and relationship
  preservation on metadata-only writes in both paths.

## References

- [Row synchronization](../../xaga/crates/xaga-core/src/embeddings/pipeline.rs)
- [DRY principle](../../xaga/docs/principles/dry.md)
