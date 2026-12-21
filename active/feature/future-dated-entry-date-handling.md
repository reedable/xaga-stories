# Handle future-dated feed Entries

## Summary

Choose a feed Entry's effective date from its publisher update time, publisher
publication time, and first-seen time, in that order. Use the first valid
timestamp at or before the time of evaluation.

### Evidence and examples

The current precedence is publisher update, publisher publication, then first
seen. The Rust selector accepts parseable future timestamps, and the WebView
fallback follows the same precedence. For example, at
`2026-12-21T12:00:00Z`, an Entry first seen at `2026-12-20T12:00:00Z`
with a December 19 publication date and a December 23 update date uses
December 23 as its effective date.

## Requirements

- Apply the rule to new and previously saved feed Entries. Preserve the stored
  publisher timestamps and first-seen time, along with existing treatment of
  missing, invalid, and unset dates. Return no effective date when every
  candidate is unavailable or in the future.
- Use the selected date consistently for list display, date ordering, and
  Smart Folder date matching. Match the backend rule in the WebView fallback
  for feed Entries without an effective date in their payload.
- Verify with a fixed clock that an eligible update takes precedence over
  publication, a future update falls back to an eligible publication date,
  and future publisher dates fall back to an eligible first-seen time. Cover
  a timestamp equal to the evaluation time and a case with no eligible date.
- Verify that a previously future timestamp can be selected when the rule is
  evaluated again at or after that timestamp.
- Document the rule in the Entry timestamps architecture guide.

## Out of scope

Date selection for other entity types.

## References

- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [Rust effective date selection](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/domain.rs)
- [WebView date fallback](https://github.com/reedable/xaga/blob/main/src/utils/formatDate.ts)
