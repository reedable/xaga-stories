# Clean up a closed window when a new window takes its address

## Summary

On macOS, the report that a window was destroyed can reach a different window. The closed window is
then never cleaned up, and the new window is removed while it is in use. Make sure that each report
reaches the window that closed.

Deferred until Tauri releases its fix, [pull request 16891](https://github.com/tauri-apps/tauri/pull/16891).

### Evidence and examples

The cause is in the windowing libraries. It is
[Tauri issue 16717](https://github.com/tauri-apps/tauri/issues/16717):

1. tao identifies a window by the address of its `NSWindow`, and queues `Destroyed` when the window
   closes.
2. The `NSWindow` is freed before the queued event is delivered.
3. A window created in between can get the same address. `tauri-runtime-wry` then maps the event to
   the new window.

Xaga creates a window at that moment. `capture_and_close_loader` in
`src-tauri/src/commands/loader_capture.rs` closes the visible article window and immediately starts
the article processor, which opens a hidden window.

This was traced with `tao` 0.37.2 and `tauri-runtime-wry` 2.12.1, using copies with added logging:

| Run                                                                | Closes | Misdirected |
| ------------------------------------------------------------------ | ------ | ----------- |
| `loader_lifecycle_webview` harness, with the bundled interface     | 161    | 3           |
| Debug build of the app, `example.com`, using the real close button | 306    | 0           |

In the app, the processor's window was created before the event was delivered in 297 of the 306
closes, but it never got the same address. The failure has not been seen in the app. One of the three
harness failures came 4 seconds after the page loaded.

When it happens:

- The loader's `Destroyed` handler does not run. Its proxy keeps listening, and the window stays
  registered. The closed window does not stay on screen.
- The processor's window is removed, and the article ends with "Article processing timed out".

`loader_lifecycle_webview` fails intermittently with `timed out: proxy owner released` for this
reason. To see it, repeat this command:

```sh
XAGA_LOADER_ROUTING_DESTINATION=10.255.255.1:8080 cargo test -p xaga --test loader_lifecycle_webview --locked
```

## Development style

**Agentic.** Tests can show which window received the report.

## Requirements

- Closing a window always runs that window's cleanup, whatever window is created next.
- A window created after another one closes is not removed by the earlier window's report.
- This holds for every window that Xaga opens, not only visible article windows.

## Decision

Wait for Tauri's fix and upgrade to it. The failure has not been seen in the app. A workaround in Xaga
would add native code to remove later, and patching `tauri-runtime-wry` would add a second fork to
maintain.

## When to resume

Resume when a Tauri release fixes
[issue 16717](https://github.com/tauri-apps/tauri/issues/16717). On 2026-12-31 the issue and pull
request 16891 were both open. The pull request keeps the `NSWindow` alive until its event is handled. A
maintainer's comment asks for unique window ids instead, so the fix may arrive in another pull request.

Reconsider the decision if the failure is seen in the app, or if Tauri declines to fix the issue.

Until then, `loader_lifecycle_webview` can fail with `timed out: proxy owner released`.

## Remaining work

- Upgrade Tauri to the release that has the fix.
- Script the story's tests.
- Repeat the `loader_lifecycle_webview` command above, and confirm that no report is misdirected.

## References

- `src-tauri/src/commands/loader_capture.rs`
- `src-tauri/src/article_loader.rs`
- `src-tauri/src/article_processor.rs`
- `src-tauri/tests/loader_lifecycle_webview.rs`
- [Wry download response routing](https://github.com/reedable/xaga/blob/main/docs/architecture/security/wry_pdf_routing.md)
