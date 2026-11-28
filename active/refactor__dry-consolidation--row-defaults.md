# Share defaults for new embedding rows

## Summary

Article, Topic, and Feed row constructors repeat common initial values.
Centralize the defaults that have the same contract across all three.

## Requirements

- Initialize reference and relationship fields consistently for all three
  constructors. Keep source, dates, read status, tags, and color explicit
  where they depend on the record type.
- Preserve Feed's timestamp fallback, the checksum calculation for each
  record type, pin state, and the supplied vector.
- Keep the three typed constructors and preserve their output.

## Remaining work

- Share the common row initialization in `embeddings/row.rs`.
- Verify field parity for Article, Topic, and Feed rows, including a Feed
  without an update date.

## References

- [Row constructors](../../xaga/crates/xaga-core/src/embeddings/row.rs)
