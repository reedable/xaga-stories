# Strip Feed data before saving it

## Summary

Strip all data that comes in from a Feed of potential dangers before Xaga saves it to
`.atom` or `.md`. This must hold on its own, whatever the display does.

### Evidence and examples

These are the holes:

- Titles, summaries, author names, author addresses, links, and identifiers are saved with
  any control characters and any characters that hide text or change its direction. So is
  the Feed description, which is otherwise reduced to plain text. Some of those characters
  also belong to ordinary right-to-left text, joined scripts, and emoji, where removing
  them would corrupt the text.
- Summaries are saved as the raw HTML that the server sent, including scripts, event
  handlers, styles, and forms.
- `html_to_text`, which reduces the Feed description to text, also decodes what the
  publisher escaped. A harmless `&lt;canvas&gt;` is saved as `<canvas>`.
- The full article content in a Feed is saved to `.atom` as raw HTML. No code was found
  that reads it back.

Every Feed response enters through `apply_incoming_xml` in
`crates/xaga-core/src/atom.rs`. Outside tests, it is called only from
`persistence/feeds.rs:440`, which adding, refreshing, and importing Feeds all reach. At
`22005048` the values are set here:

| Data                                        | Set by                                | Saved to                                   |
| ------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| Feed identifier                             | `atom.rs:591`                         | `.atom`                                    |
| Feed title                                  | `atom.rs:598`, `incoming_title`       | `.atom`                                    |
| Feed description                            | `atom.rs:604`, `incoming_description` | `.atom`                                    |
| Article identifier                          | `atom.rs:1019`, `feed_entry_id`       | `.atom`                                    |
| Article title                               | `atom.rs:1020`                        | `.atom` and `.md`                          |
| Author name, email address, and web address | `to_atom_person`, `atom.rs:985`       | `.atom`                                    |
| Article links                               | `atom.rs:1033`                        | `.atom`; the article address also to `.md` |
| Article summary                             | `atom.rs:1045`                        | `.atom` and `.md`                          |
| Article content                             | `atom.rs:1050`                        | `.atom`                                    |

`commit_via_writer` in `persistence/feeds.rs` makes the `.md` values from the ones above.

Dates are parsed and saved in Xaga's own format, never as the Feed's text.

Display escapes titles and descriptions today. It would escape a saved `&lt;` a second time
and show `&lt;` to the user, so display must change before this story lands.

A refresh finds new articles by comparing each identifier with the ones already saved in
the `.atom` file (`merge_entries`, `atom.rs:1075`). If stripping changes an identifier, it
no longer equals the one saved earlier.

A refresh sets the Feed title only when none is saved, so it does not replace a name that
the user entered.

The security documents say that ingestion keeps the supplied summary HTML:
`handling_persisted_content.md:63` and `:193`, and `handling_remote_content.md:112` and
`:132`. This story changes that decision, and the documents change with it. Images in a
summary are recovered from the `img src` in that saved HTML.

## Sequencing

[Display](../../active/bugfix/sanitize-feed-data--display.md) lands first. This story follows it.

## Requirements

- All data that comes in from a Feed must be stripped of potential dangers before it is
  saved to `.atom` or `.md`. Every hole listed above is closed for every kind of data in
  the table. How each hole is closed is left to the implementation.
- Capture does not escape anything, and does not undo the publisher's escaping. After the
  Feed's XML is parsed, dangers are removed and what remains is saved as it is.
- Feed and article titles and the Feed description are treated as HTML, and their tags are
  removed. After parsing, `Drawing with &lt;canvas&gt;` is saved unchanged, and
  `Drawing with <canvas>` is saved as `Drawing with`.
- The purpose is to keep Xaga's readers safe, not to catch or repair mistakes in the
  publisher's content. Text lost because the publisher did not escape it is acceptable.

## Out of scope

- Files that are already saved, and how saved files are read.
- How Xaga displays Feed data, covered by
  [Close the display holes](../../active/bugfix/sanitize-feed-data--display.md).

## References

- [Handling untrusted remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_remote_content.md)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- `crates/xaga-core/src/atom.rs`, `html_text.rs`, `util.rs`
- `crates/xaga-core/src/persistence/feeds.rs`, `entries.rs`
