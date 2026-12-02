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

- Complete verification of the shared startup wait and publish the results in
  PR #114. Keep this story active until the outstanding checks pass.

## References

- [Browser integration tests](../../xaga/docs/development/browser_tests.md)
- [Capture readiness](../../xaga/src/platform/capture/CaptureReady.tsx)
