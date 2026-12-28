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
- DOMPurify runs with its default settings, except that titles, Feed names and author names
  keep no tags.
- A Feed description goes through DOMPurify first. Then Xaga turns it into text and escapes
  it, as the Display story describes.
- Article identifiers and links do not change, so refresh keeps matching saved articles.
- When DOMPurify fails or times out, that Feed's refresh fails and nothing from it is saved.
- Capture adds no other escaping. Escaping is the publisher's responsibility, and text
  that is stripped because it was not escaped as HTML is acceptable. This includes titles
  that an Atom or JSON Feed sends as plain text. The purpose is to keep Xaga's readers safe.
- Tests cover every example in this story, and prove that:
  - A refresh whose DOMPurify step fails leaves the saved Feed and its articles as they were.
  - Refreshing the same Feed twice adds no article twice.
  - Display still sanitizes a script that is already in a saved file.
- Update the documents this story makes wrong in the same change:
  `handling_remote_content.md`, `handling_persisted_content.md` and `feed_refresh.md`.

## References

- [Handling untrusted remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_remote_content.md)
- `crates/xaga-core/src/atom.rs`, `src/text/entryWorker.ts`
