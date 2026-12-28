# Strip Feed data before saving it

## Summary

All data that comes in from a Feed is untrusted. It must be stripped of potential dangers
before Xaga saves it.

### Evidence and examples

| Step                        | Title                                                    | Summary                                                                |
| --------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- |
| After the XML is parsed     | `Drawing with &lt;canvas&gt;<img src=x onerror=steal()>` | `<p onclick="steal()">Learn <b>shapes</b></p><script>steal()</script>` |
| Capture sanitizes and saves | `Drawing with &lt;canvas&gt;`                            | `<p>Learn <b>shapes</b></p>`                                           |
| The user sees               | Drawing with `<canvas>`                                  | Learn **shapes**                                                       |

## Sequencing

[Display](../sanitize-feed-data--display/) lands first. This story follows it.

## Requirements

- Do only what this story lists. Do not add other blocking rules, restrictions or features.
- Do not correct the publisher's content.
- The decisions in this story are final. Do not reopen them.
- All data that comes in from a Feed is sanitized before it is saved.
- HTML is sanitized with DOMPurify. Do not write a sanitizer, in Rust or in TypeScript. Rust
  saves the Feed, so its HTML goes through DOMPurify before Rust saves it, following the
  pattern that website articles use in `src/text/entryWorker.ts`.
- The HTML reaches DOMPurify through the hidden window that website articles already use, in
  `src-tauri/src/article_processor.rs`. Articles and Feeds share its code. Do not copy it, and
  do not build a second kind of window. One Feed's refresh sends all its HTML in one request.
  The window's request, result, page script, commands and permissions change only as much as
  carrying Feed HTML needs. Cancelling a load and its diagnostics stay with articles. A Feed's
  request has neither.
- `xaga-core` does not know about the window. `src-tauri` passes the sanitizing step to the
  existing add and refresh functions as one function argument. Do not add a trait, a service
  or a queue for it.
- DOMPurify runs with its default settings, except that titles, Feed names and author names
  keep no tags.
- A Feed description goes through DOMPurify first. Then Xaga turns it into text and escapes
  it, as the Display story describes.
- Article identifiers and links do not change, so refresh keeps matching saved articles.
- When DOMPurify fails or times out, that Feed's refresh fails and nothing from it is saved.
  Report it as the existing `FeedError::FeedParse`. Adding a new Feed that fails this way still
  keeps the Feed's address, as every other failed first refresh does.
- Capture adds no other escaping. Escaping is the publisher's responsibility, and text
  that is stripped because it was not escaped as HTML is acceptable. This includes titles
  that an Atom or JSON Feed sends as plain text. The purpose is to keep Xaga's readers safe.
- Tests cover every example in this story, and prove that:
  - A refresh whose DOMPurify step fails leaves the saved Feed and its articles as they were.
  - Refreshing the same Feed twice adds no article twice.
  - Display still sanitizes a script that is already in a saved file.
- Update the documents this story makes wrong in the same change:
  `handling_remote_content.md`, `handling_persisted_content.md`, `command_surface.md` and
  `feed_refresh.md`.

## Tests

| File                       | Goes to                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `feed_capture_tests.rs`    | `crates/xaga-core/src/`, with `#[cfg(test)] mod feed_capture_tests;` in `lib.rs`, so that CI runs it |
| `capturedFeedHtml.test.ts` | `src/text/`                                                                                          |

The step that these tests check does not exist yet. Each file has one function that reaches
it: `refresh` in `feed_capture_tests.rs` and `sanitize` in `capturedFeedHtml.test.ts`. The
implementation connects those two functions to the new step and changes nothing else in the
tests. Rust cannot run DOMPurify, so its tests put a stand-in in the place of DOMPurify. The
stand-in is for these tests only.

These fail until the story is implemented:

- `feed_capture_tests.rs`
  - The Feed name and description, and each article's title, author, summary and content, are
    sanitized before they are saved, in the Feed file and in the article file. The
    description is sanitized before Xaga turns it into text.
  - The name in an RSS `<author>` is sanitized too.
  - A refresh whose sanitizing fails returns an error and leaves every saved file as it was.
- `capturedFeedHtml.test.ts`
  - Titles, Feed names and author names keep their text and no tags.
  - Summaries, article content and descriptions keep their formatting and lose their scripts.
  - A title that the publisher did not escape loses its tag.

These pass today and must keep passing:

- Refreshing the same Feed twice adds no article twice, and identifiers and links are saved
  as the Feed sent them.
- Text that the publisher escaped is saved as supplied.

`savedFeedText.test.tsx`, from the Display story, proves that a script already in a saved
file is still sanitized.

They do not cover passing the HTML between Rust and DOMPurify in the running app. Add a case
for it to the existing `src-tauri/tests/article_processor_webview.rs`. The existing
`src-tauri/tests/feed_refresh_webview.rs` refreshes a Feed, so it needs the window's commands
and state registered to keep passing.

Adding a new Feed needs no test of its own. It uses the same step as a refresh, and it fetches
over HTTPS, which the test servers do not support. The time limit is the one that the shared
window code already has. Do not build new test tooling for any of these.

## References

- [Handling untrusted remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_remote_content.md)
- `crates/xaga-core/src/atom.rs`, `src/text/entryWorker.ts`
