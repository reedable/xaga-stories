# Filter the current EntityList by text and tags

## Summary

Complete CI verification of the current-list tag filter in [PR #114](https://github.com/reedable/xaga/pull/114).

### Evidence and examples

The dark-theme bookmark-color test in [run 46776532916](https://github.com/reedable/xaga/actions/runs/46776532916)
failed at the shared five-second capture-readiness assertion. Its screenshot
shows the initial loading list and empty collection providers; its browser log
contains no unhandled application error. The failure precedes bookmark actions.
Local verification of the implementation passed 145 browser tests.

## Requirements

- Wait for the existing capture-readiness marker within the test's total timeout.
  Keep ordinary behavior assertions, readiness conditions, and no-retry policy.
- Verify delayed bootstrap and both bookmark-color themes, then the full browser
  suite and required PR verification.

## Remaining work

- Complete required PR verification for the shared startup wait.

### Verification handoff

Verify commit `7adb05ffaccb399f6b41e0412448ee0b27c21df5` on
`enhancement__tags--filter-current-list` in `reedable/xaga`.
[Run 46785121379](https://github.com/reedable/xaga/actions/runs/46785121379)
contains the required macOS source, Rust/headless, and browser jobs. Source checks
passed; Rust/headless is queued awaiting a runner. The complete local browser
suite passed 146 tests, including delayed bootstrap and both bookmark themes.

Let that existing run finish. Require the shared source, Rust/headless, and
browser jobs plus **Verification** to succeed for this commit. If a job fails,
inspect its log and retained artifacts, resolve the failure, and rerun the
applicable checks. CI supplies the capture fixtures and environment; no personal
library or native account settings are needed. Record the final run URL and
results in the work report, then apply the completion gate before deleting this
story.

## References

- [Browser integration tests](../../xaga/docs/development/browser_tests.md)
- [Capture readiness](../../xaga/src/platform/capture/CaptureReady.tsx)
