# Handle future-dated feed Entries

## Summary

Define how Xaga dates a feed Entry when the publisher supplies a future update
or publication timestamp. The effective date determines the date shown in
lists, date ordering, and Smart Folder date matching.

### Evidence and examples

The current precedence is publisher update, publisher publication, then first
seen. The Rust selector accepts parseable future timestamps, and the WebView
fallback follows the same precedence. For example, at
`2026-12-21T12:00:00Z`, an Entry first seen at `2026-12-20T12:00:00Z`
with a December 19 publication date and a December 23 update date uses
December 23 as its effective date.

## Requirements

- Apply the agreed rule to feed Entries, including ones already saved, and
  preserve the publisher timestamps and first-seen time.
- Use the same effective date for list display, date ordering, and Smart Folder
  date matching. Keep the WebView fallback consistent with the backend for
  Entries without an effective date in their payload.
- Verify the agreed results with a fixed reference time for a future update
  with a past publication date, a future publication date without an update,
  and dates exactly at the cutoff. Preserve existing precedence for eligible
  dates and existing fallback behavior for absent or invalid timestamps.
- Document the selected rule in the Entry timestamps architecture guide.

## Remaining work

Choose the effective date when a publisher timestamp is in the future. Options
include falling through to the next eligible timestamp, capping the effective
date at first seen, or retaining the publisher date and adjusting list behavior.
Specify the reference time, any clock-skew allowance, and whether a timestamp
that starts in the future can become eligible as time passes. If the publisher
date remains effective, specify the intended list behavior and align the
requirements with that choice.

## References

- [Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
- [Rust effective date selection](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/domain.rs)
- [WebView date fallback](https://github.com/reedable/xaga/blob/main/src/utils/formatDate.ts)
