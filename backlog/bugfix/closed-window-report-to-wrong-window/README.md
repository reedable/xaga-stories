# Clean up a closed window when a new window takes its address

## Summary

On macOS, the report that a window was destroyed can reach a different window. The closed window is
then never cleaned up, and the new window is removed while it is in use. Make sure that each report
reaches the window that closed.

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

**Agentic.** Tests can show which window received the report, once the decision below is made.

## Requirements

- Closing a window always runs that window's cleanup, whatever window is created next.
- A window created after another one closes is not removed by the earlier window's report.
- This holds for every window that Xaga opens, not only visible article windows.

## Open decision

How should Xaga get the fix?

- **Wait for Tauri.** [Pull request 16891](https://github.com/tauri-apps/tauri/pull/16891) keeps the
  `NSWindow` alive until its event is handled. It was open on 2026-12-31, and a comment on it asks
  for unique window ids instead. Xaga needs no code of its own, but the problem stays until Tauri
  releases a fix and Xaga upgrades to it.
- **Keep the window alive in Xaga.** Xaga holds its own reference to each `NSWindow` until that
  window's `Destroyed` event arrives. The issue's reproduction uses this workaround, and it stopped
  the failure there. It has not been tried in Xaga. It needs no fork, but adds native code to remove
  after Tauri's fix.
- **Patch `tauri-runtime-wry`.** Xaga carries the pull request's change in a fork, as it does for
  Wry. This fixes the cause, but adds a second fork to maintain. `wry_pdf_routing.md` says that no
  Tauri source modifications are involved.

## Remaining work

- Script the story's tests after the decision.

## References

- `src-tauri/src/commands/loader_capture.rs`
- `src-tauri/src/article_loader.rs`
- `src-tauri/src/article_processor.rs`
- `src-tauri/tests/loader_lifecycle_webview.rs`
- [Wry download response routing](https://github.com/reedable/xaga/blob/main/docs/architecture/security/wry_pdf_routing.md)
