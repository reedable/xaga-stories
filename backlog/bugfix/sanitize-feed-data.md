# Sanitize Feed data before saving, on reading, and at display

## Summary

Treat every value from a Feed server as untrusted at three separate steps: strip it
before it is saved, sanitize it again when it is read back from the library, and make
it safe where it is displayed. No step relies on another having run.

Today only the Feed description is stripped before saving, saved values are trusted
when they are read, and the display side is full of holes.

### Evidence and examples

Read from the code at `df340f4a`. No hostile Feed was run.

| Value                   | Before saving         | On reading            | At display                                 |
| ----------------------- | --------------------- | --------------------- | ------------------------------------------ |
| Feed description        | Reduced to plain text | Nothing               | Text                                       |
| Feed and article titles | Nothing               | Nothing               | Text                                       |
| Article summary         | Nothing, raw HTML     | Nothing               | DOMPurify defaults, then a sandboxed frame |
| Article content         | Nothing, raw HTML     | No reader found       | Not displayed                              |
| Author                  | Nothing               | Email address omitted | Text                                       |
| Dates                   | Must parse            | Must parse            | Future dates skipped                       |

- `to_atom_entry` in `atom.rs` copies titles, summaries, and content into the `.atom`
  file. `commit_via_writer` in `persistence/feeds.rs` also writes titles and summaries
  to each article's `.md` file.
- `repair_summaries` in `persistence/summary_repair.rs` copies summaries from saved
  `.atom` files into `.md` files.
- "Text" stops markup from running. It does not remove control characters or
  characters that reorder or hide text. Nothing in the save path limits the length of
  a title or summary. The only limit is `feed_max_body_bytes` for the whole response,
  10 MiB by default.
- `markdownToHtml` calls `DOMPurify.sanitize` without a configuration, and the app's
  policy allows inline styles, so a summary can carry its own styling into the reading
  pane. How far that styling reaches is untested.
- Any past date is accepted, so a false one changes an article's place in a list.

## Requirements

### Before saving

- Every value taken from a Feed response is stripped before it is written to an
  `.atom` or `.md` file. This covers titles, descriptions, summaries, authors, dates,
  links, and identifiers, for Atom, RSS, and JSON Feed.
- Adding, refreshing, and importing Feeds use the same rules, defined in one place.
- Control characters and characters that override text direction are removed. Text in
  right-to-left and joined scripts, and emoji, still displays correctly.
- Article content that Xaga does not use is not saved.
- A link is saved only when its address is HTTP or HTTPS.
- A date that cannot be parsed or displayed counts as not stated. The
  [Entry timestamp rule](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
  otherwise still applies.

### On reading

- Values read from `.atom` and `.md` files are sanitized again before any other code
  uses them, including lists, the index, summary repair, and the CLI. A file saved by
  an earlier version or edited outside Xaga gets the same treatment.
- Titles and summaries already in the index or a view cache are not displayed
  unsanitized after the update.
- Reading does not rewrite the file. A Feed name that the user entered in Edit Feed
  keeps its saved spelling, including after a refresh.
- Sanitizing identifiers and links does not add a saved article again, merge two
  articles, or bring back a deleted one. Articles saved with another address scheme by
  earlier versions can still be opened, moved to Trash, and deleted.

### At display

- Every place that shows a Feed value is safe when it receives a hostile value
  directly, without the two earlier steps.
- A title, description, or author name cannot change the order or appearance of the
  text around it, or push other content out of view.
- A summary cannot style, cover, or imitate anything outside its own area, and cannot
  show a form or control.
- The reading pane keeps its sandbox, its script policy, and the final DOMPurify pass.

### Verification

- One set of hostile Feeds covers every value in the table, in each Feed format:
  scripts, event handlers, unsafe links, styles that cover the page, forms, hidden and
  direction-changing characters, very long values, and extreme dates.
- Tests check each step alone: the saved files, the values read from a hostile file
  placed in the library, and the display given hostile values directly.
- Tests cover ordinary Feeds, including non-Latin titles, so that legitimate text is
  not damaged.

### Documentation

- `handling_remote_content.md` and `handling_persisted_content.md` describe the three
  steps. They replace the statements that Feed ingestion keeps the supplied summary HTML.

## Compliance

This story is a security obligation. The evidence is the results of the three separate
sets of tests above, plus a check of the reading pane and lists in the bundled app.

## Out of scope

- How article pages and imported bookmarks are processed before saving. Values from
  `.md` files are still sanitized on reading, whatever wrote them.
- Detecting a plausible but false past date.

## Remaining work

Decisions needed before this story is ready:

- **What a summary keeps.** Plain text is the smallest risk, matches the Feed
  description, and removes the need for image recovery in summaries. It loses links,
  emphasis, lists, and images. A short list of allowed tags and attributes keeps those,
  but the list must be enforced in Rust as well as at display.
- **Length limits** for titles, descriptions, summaries, and author names, and whether
  a longer value is cut or dropped.

If the chosen design changes the storage format, it must include the minor-version
increment that a storage change requires.

## References

- [Handling untrusted remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_remote_content.md)
- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- `crates/xaga-core/src/atom.rs`, `html_text.rs`, `md.rs`
- `crates/xaga-core/src/persistence/feeds.rs`, `entries.rs`, `summary_repair.rs`
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`
