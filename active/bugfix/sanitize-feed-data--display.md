# Close the display holes for Feed data

## Summary

The display side is full of holes. All data that comes from a Feed must be sanitized as
untrusted data when Xaga reads it back from the saved files and displays it.

### Evidence and examples

| Step              | Title                                                 | Summary                                              |
| ----------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| On the disk       | `Drawing with &lt;canvas&gt;<script>steal()</script>` | `<p>Learn <b>shapes</b></p><script>steal()</script>` |
| Display sanitizes | `Drawing with &lt;canvas&gt;`                         | `<p>Learn <b>shapes</b></p>`                         |
| The user sees     | Drawing with `<canvas>`                               | Learn **shapes**                                     |

The table shows data saved after the library upgrade.

## Sequencing

This story lands first. [Capture](sanitize-feed-data--capture.md) follows it.

## Requirements

- Do only what this story lists. Do not add other blocking rules, restrictions or features.
- Do not correct the publisher's content.
- The decisions in this story are final. Do not reopen them.
- All data that comes from a Feed is sanitized when Xaga displays it.
- Annotations, Topics and Tags are the user's own text. They are not sanitized, escaped or
  migrated, even where they share a type or an index column with articles and Feeds.
- HTML is sanitized with DOMPurify. Do not write a sanitizer, in Rust or in TypeScript.
- DOMPurify runs with its default settings, except that titles, Feed names, Feed descriptions
  and author names keep no tags. For these, DOMPurify returns a DOM fragment and the app
  shows the fragment's text content, so `&lt;canvas&gt;` is shown as `<canvas>`.
- Use the functions Xaga already has. In Rust, `html_to_text` turns saved text into what the
  user sees, and `escape_html` escapes. In TypeScript, `escapeText` escapes. Do not write new
  ones. The migration runs `escape_html` only on the parts that are not escaped yet.
- Text that is lost because the publisher did not escape it is acceptable. The purpose is to
  keep Xaga's readers safe.
- A Feed name that the user types in Xaga is escaped when Xaga saves it. `News <local>` is
  saved as `News &lt;local&gt;` and shown as `News <local>`.
- Article titles that come from a website or from imported bookmarks are escaped when Xaga
  saves them. `Using the <canvas> element` is saved as `Using the &lt;canvas&gt; element`
  and shown as `Using the <canvas> element`.
- An address or identifier that Xaga saves as a title, for a PDF, a Feed without a name or an
  article without a title, is escaped when Xaga saves it.
- Xaga still reduces a Feed description to one line of text with `html_to_text`, and then
  escapes that text with `escape_html` before saving it.
  `<p>Q&amp;A for &lt;curious&gt; readers</p><p>Weekly</p>` is saved as
  `Q&amp;A for &lt;curious&gt; readers Weekly` and shown as
  `Q&A for <curious> readers Weekly`.
- Exports, text filters, search, sorting and the CLI use titles, Feed names and Feed
  descriptions as the user sees them, not in their escaped form. An article saved as
  `Using the &lt;canvas&gt; element` is exported, found and printed as
  `Using the <canvas> element`, and importing the export gives the same title.
- The index keeps two forms of each article title, Feed name and Feed description: the saved
  one, which the app sanitizes and displays, and the text that `html_to_text` makes from it,
  which text filters match.
- Article titles, Feed names and Feed descriptions that are already saved unescaped are
  escaped by a one-time data migration, delivered as a library upgrade. A saved
  `Using the <canvas> element` becomes `Using the &lt;canvas&gt; element`. A saved
  `Drawing with &lt;canvas&gt;` is already escaped and does not change. When only part of a
  title is escaped, only the rest is escaped: `R&amp;D <beta>` becomes
  `R&amp;D &lt;beta&gt;`. Only a reference that ends in `;` counts as escaped, so `?a=1&copy=2`
  becomes `?a=1&amp;copy=2`. This requires a minor-version increment.
- The migration covers every file that holds them: articles, Feed files, PDF companions and
  Trash. Until a library is upgraded it opens read-only, and these values can be shown
  without their `<...>` part.

## References

- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`
- `crates/xaga-core/src/html_text.rs`, `crates/xaga-core/src/persistence/bookmarks.rs`
