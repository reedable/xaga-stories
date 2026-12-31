# Capture an article when its page finishes without a load event

## Summary

Some pages finish loading, but their `load` event never reaches the capture script. Xaga then waits
until the article load timeout and saves a fallback snapshot, without saving the article's images or
its site icon. Start the normal capture when WebKit reports that the page finished.

### Evidence and examples

One article load with the default 10-second timeout recorded:

| Time      | Event                                                                      |
| --------- | -------------------------------------------------------------------------- |
| 581 ms    | `script` started, once                                                     |
| 2,943 ms  | native `navigation` succeeded, `Finished`                                  |
| 10,062 ms | `capture_wait` failed, `article:timeout`                                   |
| 10,064 ms | `image_capture` skipped, `image:deadline-before-fetch`                     |
| 10,076 ms | `capture_delivery` succeeded, from the snapshot that the timeout asked for |

`page_load` and `dom_settle` were never recorded. In two other loads from the same session,
`page_load` arrived within 1 ms of `Finished`, and `dom_settle` about 300 ms later.

In `src-tauri/src/article_loader.js`, one `load` listener starts everything that leads to a normal
capture. `on_page_load` in `src-tauri/src/article_loader.rs` receives `Finished` but only records it.

Two page behaviors reproduce this sequence with the production loader on macOS 27.2.1. Both need
publisher JavaScript:

- **An open child frame.** A script calls `document.open()` on a frame's document and never closes it.
  The page's `load` event does not fire, and its `document.readyState` stays at `interactive`.
- **A blocked event.** A listener in the capture phase calls `stopImmediatePropagation()` on `load`.

Which of these the article's page did, if either, is not known. The record does not name the page.

The same gap can delay the site icon. In another load, the article was captured at 2,726 ms, and the
window then opened the icon's address. `Finished` arrived at 2,831 ms without `page_load` or a
loader `favicon` event, and the load waited until `favicon` recorded `article:timeout` at 10,089 ms.
The address probably returned a web page: every image response tried in WebKit sent `load`, including
broken and empty ones. The record does not name the type of the response.

These do not match the first record:

- A page that replaces its own document with `document.open()`. WebKit runs the capture script again,
  so `script` starts twice, and the capture succeeds.
- An image or frame that never finishes loading. WebKit does not report `Finished`.

## Development style

**Agentic** is recommended. The script checks the capture, and nothing in the interface changes.

## Requirements

- When WebKit reports that the article's page finished, the normal capture starts, whether or not the
  capture script received `load`. It still waits for the page to settle, and saves images and the site
  icon according to the user's settings.
- This applies to hidden and visible loaders.
- Each document starts the normal capture at most once, whichever signal arrives first.
- A `Finished` report starts a capture only in the document that finished. It does not start one in a
  page that the window has since moved to, or treat the site icon's document as an article.
- The check does not require `document.readyState` to be `complete`, because an open child frame
  keeps it at `interactive`.
- When the site icon's address returns a page that finishes without `load`, the wait for the icon ends
  with `article:favicon-not-image`, and the captured article is kept.
- A page that WebKit never reports as finished is still captured at the article load timeout.
- `docs/architecture/runtime/article_loading_diagnostics.md` describes what starts the capture, and
  what `page_load` means when the script did not receive `load`.

## Tests

`loader_missing_load_event_webview.rs` goes to `src-tauri/tests/`. Add it to `src-tauri/Cargo.toml` with
`harness = false`, and to the first list in `scripts/test-gui.mjs`. It needs a macOS desktop session,
runs for about 10 seconds, and opens one visible window.

These fail until the story is implemented:

- A page with a blocked `load` event is captured when it finishes, with its image and site icon.
- A page with an open child frame is captured when it finishes, with its image and site icon.
- A visible window with an open child frame is captured when its page finishes, with its image.
- An article whose icon address returns a page with an open child frame is kept, and the wait for the
  icon ends before the timeout. This case was added to the project's copy after the claim.

These pass today and must keep passing:

- An ordinary page is captured once, with its image and site icon.
- A page that replaces its own document is captured once, with its image and site icon.
- A page whose image never arrives is captured only at the timeout.

At `ad6f8521`, the checks of new behavior failed and the protection checks passed. All of them passed
in a trial that ran the `load` listener's function from `on_page_load` as well. The trial shows that
the test can pass. It did not settle how to tell that the window has moved to another page.

The script does not cover the following:

- A window that moves to another page between the `Finished` report and the start of the capture.
- The page from the record. If its address is available, load it in the running app and check that
  `page_load` and `dom_settle` are recorded before the timeout.

## Out of scope

- Changing the article load timeout, or how long a page must be still before it counts as settled.
- Saving images or the site icon in the snapshot taken at the timeout.

## References

- `src-tauri/src/article_loader.js`
- `src-tauri/src/article_loader.rs`
- `src-tauri/src/article_loader_bridge.rs`
- [Article loading diagnostics](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/article_loading_diagnostics.md)
- [Fetching untrusted remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md)
- [Verification workflow](https://github.com/reedable/xaga/blob/main/docs/development/verification.md)
