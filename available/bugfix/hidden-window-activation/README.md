# Keep hidden windows from bringing Xaga to the front

## Summary

During a refresh, the development app keeps coming in front of the app the user is working in.
Create the hidden windows that clean Feeds and load articles without bringing Xaga forward.

### Evidence and examples

The user sees this with `npm run dev`, started from the terminal in VS Code.

There are two causes:

- **`wry` activates the app for every web view.** `InnerWebView::new` in `src/wkwebview/mod.rs` of the
  pinned fork calls `NSApplication::activate` each time, even when the window is hidden. A refresh
  cleans each Feed in its own hidden window, so it asks to come forward once per Feed.
- **Xaga does not mark its hidden windows as unfocused.** `wry` fixed the first cause upstream in
  [66cdfa1d](https://github.com/tauri-apps/wry/commit/66cdfa1d) (0.57.1): it activates the app only
  for a web view that is visible and focused. Tauri 2.12.1 does not tell `wry` that a window is
  hidden, so the fix has no effect until the window is built with `.focused(false)`.

macOS decides whether to grant the request. Measured on macOS 27.2.1 with a test app launched from
VS Code, at `3e064514`:

| App in front               | Hidden windows brought the test app forward |
| -------------------------- | ------------------------------------------- |
| VS Code, which launched it | Yes, every kind                             |
| Finder                     | No                                          |
| Another Xaga               | No                                          |

This is why it shows in development. An installed Xaga was not tested.

In a trial, the script below gave these results with VS Code in front:

| Change                                  | Feed    | Article load | Article processing | Visible article window |
| --------------------------------------- | ------- | ------------ | ------------------ | ---------------------- |
| None                                    | Forward | Forward      | Forward            | Forward                |
| `wry` fix only                          | Forward | Forward      | Forward            | Forward                |
| `wry` fix and `.focused(false)` in Xaga | Stays   | Stays        | Stays              | Forward                |

`article_processor_webview` also passed with both changes.

## Development style

**Agentic** is recommended. The script measures whether the app comes forward.

## Sequencing

The change to the `reedable/wry` fork lands first. Xaga then pins the new revision.

## Requirements

- Cleaning a Feed, loading an article in a hidden window, and processing an article leave the app
  that the user is working in at the front.
- An article window that opens visibly still comes to the front with focus. So do Settings and the
  Error Console.
- In the `reedable/wry` fork, apply only upstream commit `66cdfa1d` to the revision that Xaga pins,
  `343436e2f856f941fb311cde9299fbc95a372901`. The user chose this over moving the fork to a newer
  `wry`. The commit applies cleanly.
- Xaga pins the new revision, and `docs/architecture/security/wry_pdf_routing.md` records it and why the
  fork carries the commit.
- PDF and attachment downloads keep working: every `resource_download_webview` case in
  `scripts/test-gui.mjs` passes with the new pin.
- `docs/development/verification.md` describes the new test, including that it must be run from a
  terminal in a desktop app.

## Tests

`hidden_window_activation.rs` goes to `src-tauri/tests/`. Add it to `src-tauri/Cargo.toml` with
`harness = false`, and to `scripts/test-gui.mjs` beside `article_processor_webview`, which needs the
same built frontend and `tauri/custom-protocol` feature. It puts the app that launched it in front,
because macOS refuses the request in front of most others.

These fail until the story is implemented:

- Cleaning Feeds does not bring the app forward.
- Loading an article in a hidden window does not bring the app forward.
- Processing an article does not bring the app forward.

This passes today and must keep passing:

- Loading an article in a visible window brings the app forward.

The script does not cover the following:

- A refresh in the running development app. Start `npm run dev` from VS Code, start a refresh, and
  switch to VS Code. Xaga must stay behind it.
- Settings and the Error Console. Open each one and check that it comes forward with focus.

## Out of scope

- Moving the fork to a newer `wry`.
- Reducing the number of hidden windows that a refresh opens.

## References

- `src-tauri/src/article_processor.rs` (`run_window`)
- `src-tauri/src/article_loader.rs` (`load_one`)
- `Cargo.toml` (`[patch.crates-io]`)
- [Wry download response routing](https://github.com/reedable/xaga/blob/main/docs/architecture/security/wry_pdf_routing.md)
- [Feed refresh](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/feed_refresh.md)
