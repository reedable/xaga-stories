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

This story lands first. [Capture](../sanitize-feed-data--capture/) follows it.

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
- Use the functions Xaga already has. Do not copy them, and write no new ones except those that
  this story names.
  - `html_to_text` turns saved text into what the user sees, in Rust.
  - `escape_html` does all escaping on save and in the migration. It is private to
    `bookmarks.rs` today. Move it to where every caller in `xaga-core` can use it.
  - TypeScript does not escape anything before a save. It sends plain text, and Rust escapes
    it once. `escapeText` stays as it is, for the reader page.
  - `html_to_text` stays private to `xaga-core`. `Entry` and `Feed` each get one public method
    that returns the title through it. The CLI and the OPML export in `src-tauri` call that
    method and do not convert anything themselves.
- The app sanitizes titles, Feed names, Feed descriptions and author names in one shared
  TypeScript function that calls DOMPurify. The function runs once for each value, where the
  value enters the app from Rust: in `src/platform/native/payloads.ts`, including the title of
  a Feed refresh failure, and in `readArticleAuthors` in `src/platform/TauriPlatform.ts`.
  Lists, search, sorting, menus and dialogs use the result and do not call the function. A
  second call would remove `<canvas>` from text that is already sanitized. For that reason
  `ErrorConsoleSnapshotSchema` does not call it: the app sanitized that title before it sent
  it to the Error Console.
- Article summaries stay HTML. `markdownToHtml` already sanitizes them with DOMPurify, and that
  does not change.
- The migration splits a value at the references that are already complete, such as `&lt;`, and
  passes each part between them to `escape_html`. That split is its only new text handling.
- Text that is lost because the publisher did not escape it is acceptable. The purpose is to
  keep Xaga's readers safe.
- A Feed name that the user types in Xaga is escaped when Xaga saves it. `News <local>` is
  saved as `News &lt;local&gt;` and shown as `News <local>`.
- Article titles that come from a website or from imported bookmarks are escaped when Xaga
  saves them. `Using the <canvas> element` is saved as `Using the &lt;canvas&gt; element`
  and shown as `Using the <canvas> element`.
- An address or identifier that Xaga saves as a title, for a PDF, a Feed without a name or an
  article without a title, is escaped when Xaga saves it.
- The `aliases` in an article file are saved as they are today. They are not escaped or
  migrated. The alias of a Feed article is still the title from the Feed file, so an article
  without a title gets its escaped identifier there too.
- Xaga still reduces a Feed description to one line of text with `html_to_text`, and then
  escapes that text with `escape_html` before saving it.
  `<p>Q&amp;A for &lt;curious&gt; readers</p><p>Weekly</p>` is saved as
  `Q&amp;A for &lt;curious&gt; readers Weekly` and shown as
  `Q&A for <curious> readers Weekly`.
- Exports, text filters, search, sorting and the CLI use titles, Feed names and Feed
  descriptions as the user sees them, not in their escaped form. An article saved as
  `Using the &lt;canvas&gt; element` is exported, found and printed as
  `Using the <canvas> element`, and importing the export gives the same title. In Rust, this
  covers the bookmark and OPML exports, the text filter in History, the CLI, and the text and
  checksum of each embedding.
- The index keeps two forms of each article title, Feed name and Feed description: the saved
  one, which the app sanitizes and displays, and the text that `html_to_text` makes from it,
  which text filters match. For an Annotation or a Topic the second form is its title,
  unchanged. The CLI command `embeddings list` lists those too, so it prints the second form
  as it is, without converting it. The index of a library that is not upgraded yet lacks the
  second form. There, text filters and `embeddings list` use the saved form, as they do today.
- Article titles, Feed names and Feed descriptions that are already saved unescaped are
  escaped by a one-time data migration, delivered as a library upgrade. A saved
  `Using the <canvas> element` becomes `Using the &lt;canvas&gt; element`. A saved
  `Drawing with &lt;canvas&gt;` is already escaped and does not change. When only part of a
  title is escaped, only the rest is escaped: `R&amp;D <beta>` becomes
  `R&amp;D &lt;beta&gt;`. Only a reference that ends in `;` counts as escaped, so `?a=1&copy=2`
  becomes `?a=1&amp;copy=2`. Whether the name in it is a known one does not matter, so no list of
  names is needed. This requires a minor-version increment,
  from 0.35 to 0.36. 0.35 already has its own upgrade. Raise it with
  `npm run version:minor`.
- After the files, the upgrade writes both forms into every article and Feed row that the index
  already has, and keeps the vectors. It takes them from the migrated files, including files
  that did not change, because an interrupted upgrade can leave a corrected file with an old
  row. Recovery does not find an old title in the index, so do not leave this to recovery and
  do not change recovery. If the index cannot be updated, the upgrade reports an error and
  stays pending, like its other steps. A library without an index has no rows to update.
  Annotation and Topic rows get only the second form, which is their title.
- The migration changes only these values. `patch_string_field` in `library/upgrade.rs` changes
  one field of an article file and keeps the rest of it as it is.
- The migration covers every file that holds them: articles, Feed files, PDF companions and
  Trash. Until a library is upgraded it opens read-only, and these values can be shown
  without their `<...>` part.
- Tests cover every example in this story, and prove that:
  - An annotation, a Topic and a Tag containing `<canvas>` are saved and shown unchanged.
  - Saving Edit Feed without a change leaves the saved Feed name as it was.
  - Running the migration twice gives the same files as running it once.
  - A script in a saved title, Feed name, Feed description, author name or summary never
    reaches the screen as markup.
- Update the documents this story makes wrong in the same change:
  `handling_persisted_content.md`, `handling_remote_content.md`,
  `handling_user_supplied_content.md`, `feed_refresh.md`, `library_layout.md`,
  `library_version.md` and `library_upgrade.md`.
- Existing tests that expect the unescaped form change to expect the escaped form, such as
  `every_feed_format_saves_its_description_as_plain_text` in `atom.rs`.

## Tests

| File                     | Goes to                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| `feed_text_tests.rs`     | `crates/xaga-core/src/`, with `#[cfg(test)] mod feed_text_tests;` in `lib.rs`, so that CI runs it |
| `savedFeedText.test.tsx` | `src/`                                                                                            |

These fail until the story is implemented:

- `feed_text_tests.rs`
  - A typed Feed name, a website title, an imported bookmark title, and an address or
    identifier used as a title are saved escaped. Saving a typed Feed name or a website
    title again does not escape it twice.
  - A Feed description is saved as one escaped line.
  - An exported title is escaped once, and importing the export gives the same title.
  - The text filter finds `<canvas>` and `AT&T`, and does not find `&lt;` or `&amp;`.
  - The upgrade escapes only what is not escaped yet, in articles, Trash, PDF companions and
    Feed files. A second run changes nothing.
  - The upgrade corrects the titles, Feed names and Feed descriptions already in the index and
    keeps the vectors. The text filter then finds `<canvas>` in titles and annotations.
- `savedFeedText.test.tsx`
  - The sidebar, the list, Edit Feed and the reader show saved text as the user should see
    it. In the sidebar, the list and the reader, a script in it never becomes markup.
  - Saving Edit Feed without a change does not save the name.

These pass today and must keep passing:

- A title that the publisher escaped is saved as supplied.
- The upgrade does not change annotations, comments, Topics or Tags.
- An annotation, a Topic and a Tag are saved as typed, and the list shows an annotation
  exactly as the user marked it.
- Edit Feed sends a changed name as the user typed it.

They do not cover CLI output, Feed names in an OPML export, sorting, searching for a Feed by
name, or a script in Edit Feed. Cover these with small tests beside the existing ones. Do not
build new test tooling for them.

## References

- [Handling persisted content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_persisted_content.md)
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
- `src/text/markdownPipeline.ts`, `src/text/buildEntryHtml.ts`
- `crates/xaga-core/src/html_text.rs`, `crates/xaga-core/src/persistence/bookmarks.rs`

## Remaining work: the 0.37 upgrade

The requirements above are delivered in 0.36, except for three gaps. All are closed by one
library upgrade, from 0.36 to 0.37:

1. Text filters match article summaries as saved HTML.
2. Feed data saved before capture sanitized it still holds what the publisher sent,
   including scripts.
3. What the user types in Xaga is saved as typed. It is neither escaped nor sanitized.

The 0.36 upgrade does not change, because libraries that already ran it would not get the
fix. Raise the version with `npm run version:minor`. The rest of the requirements above still
apply.

### Search article summaries as text

Text filters match an
article summary as saved HTML, so searching `<script`, `<p>` or `href` finds articles
where the user never sees those words. This section replaces what the requirements above say
about which rows the second form in the index covers. Everything else in them still applies.

| Saved summary                                        | Text that filters match |
| ---------------------------------------------------- | ----------------------- |
| `<p>Learn <b>shapes</b></p><script>steal()</script>` | `Learn shapes`          |
| `<p>Drawing with &lt;canvas&gt;</p>`                 | `Drawing with <canvas>` |

- Text filters match an article summary as the text that `html_to_text` makes from it, both in
  the index (`contains_text`) and in History (`VisitFilter` in `library/reading_history.rs`).
- The `summary_text` column holds this text for articles, as it already does for Feeds.
  `summary_text` in `embeddings/row.rs` makes it. Add no column and no new text handling.
- Summaries stay HTML in the article files.
- The upgrade fills `summary_text` for the articles that the index already has, and
  keeps the vectors. It uses the summary that each row already holds, and the existing
  `update_saved_text`. If the index cannot be updated, the upgrade reports an error and stays
  pending. A library without an index has nothing to fill.
- Until a library is upgraded, text filters match the saved summary, as they do today.
- Matching articles to Topics, similarity and embeddings use the same text of the summary, in
  place of its HTML. Recovery then processes the articles whose text changed again, once.
- Tests cover both examples in the index and in History, and prove that:
  - `<script`, `<p>` and `steal` do not find the first article, and `learn shapes` does.
  - The upgrade fills the text for an article from a 0.36 library and keeps its vector.
  - Running the upgrade twice gives the same result as running it once.

### Clean Feed data that is already saved

In one library, 39 article files and 13 Feed files hold a `<script>` that was saved before
capture sanitized Feed data. A refresh skips articles that are already saved, so it never
cleans them. The `summary` column in the index copies the article file, so it holds them too.

- The upgrade passes the saved HTML through DOMPurify, with the settings that capture uses:
  - the summary of every article, including articles in Trash
  - the author names, summary and content of every article in a Feed file
- Titles, Feed names and Feed descriptions do not change. The 0.36 upgrade escaped them, so
  they hold no tags.
- Article text does not change.
- It uses the hidden window and the `sanitize` function argument that a refresh uses.
  `src-tauri` passes that argument to `upgrade_library`. Do not write a sanitizer, a second
  window, a trait, a service or a queue.
- One Feed file can be several megabytes, and articles can number in the millions. The
  upgrade sends the HTML in requests small enough to finish within the window's time limit.
- The upgrade writes a file only when DOMPurify changes a value in it, and keeps everything
  else in the file. It then writes the new summary and its text to the index row and keeps the
  vector.
- When DOMPurify fails or times out, the file stays as it was, and the upgrade reports an
  error and stays pending.
- The CLI has no window. `library upgrade` in the CLI refuses a library that needs this step
  before it changes anything, and tells the user to upgrade in the app.
- Tests prove that:
  - A script, an `onclick` and an `<iframe>` are removed from a saved article summary, and
    from the summary and content of an article in a Feed file. Formatting is kept.
  - Identifiers and links do not change, and a refresh after the upgrade adds no article twice.
  - A failed DOMPurify step leaves the file as it was and the upgrade pending.
  - Running the upgrade twice gives the same files as running it once.
  - The CLI refuses the upgrade and leaves the library unchanged.

### Escape and sanitize what the user types

For a Feed, the publisher escapes and Xaga sanitizes. For Topics, annotations, comments, Tags,
Smart Folders and folders in Favorites, Xaga is both the publisher and the reader, so Xaga does
both. This replaces what the
requirements above say about them.

It covers Topic titles and summaries, the highlighted text and the comment of an annotation,
the comment of an article, Tag names, Smart Folder names, and the names of folders in Favorites.

| Step                     | Value                  |
| ------------------------ | ---------------------- |
| The user types           | `Using <canvas>`       |
| Capture escapes          | `Using &lt;canvas&gt;` |
| Capture sanitizes, saves | `Using &lt;canvas&gt;` |
| Display sanitizes, shows | `Using <canvas>`       |

- **Capture:** the app escapes the value with `escapeText`, passes the result through
  DOMPurify, and sends that to Rust, which saves it. Escaping comes first. Sanitizing text
  that is not escaped would remove words such as `<canvas>`. The app makes these values
  itself, so this needs no hidden window. Rust does not escape them again.
- Tag names from an imported bookmarks file are escaped by Rust with `escape_html`, as the
  titles in that file are.
- The description of an imported bookmark is plain text, so Rust escapes it with `escape_html`
  when it saves it as the summary, as it does the title. The bookmarks export writes the
  summary as text, in place of its HTML, so importing the export gives the same words.
- **Display:** the values go through `sanitizeText` once, where they enter the app from Rust,
  in `src/platform/native/payloads.ts`.
- Rust uses the text that `html_to_text` makes, for text filters, the CLI, exports, the
  `title_text` column and embeddings.
- **Tags** are compared by that text. A Tag `R&D` typed in another editor is the same Tag as
  the saved `R&amp;D`.
- **Highlighted text** that is saved and read back is exactly the text that the user selected,
  so Xaga still finds the passage.
- **Migration:** the upgrade escapes the values that are already saved: in articles, Trash, PDF
  companions, Topics, `tags.yaml`, `smart-folders.json` and `favorites.yaml`. All of them are unescaped, so it escapes everything,
  including a reference such as `&lt;` that the user typed. It corrects their index rows and
  keeps the vectors.
- An interrupted upgrade must not escape a value twice. The upgrade first writes every
  converted file to a staging folder in the library, and replaces the originals only when all
  of them are there. A retry starts again if the staging folder is incomplete, and otherwise
  only finishes replacing the files.
- Tests prove, for each kind of value, that:
  - `Using <canvas>`, `AT&T`, `&lt;video&gt;` and `<script>steal()</script>` are saved escaped,
    shown exactly as typed, and never become markup.
  - Saving a value again without a change leaves the file as it was.
  - The upgrade escapes saved values once, also when it is interrupted while staging and while
    replacing files.
  - A highlighted passage that contains `&lt;` is still found after the upgrade.
  - The CLI and exports give each value as the user typed it.

### Documents

Update `library_layout.md`, `library_version.md`, `library_upgrade.md`, `tags.md`, `favorites.md`,
`handling_persisted_content.md`, `handling_remote_content.md`,
`handling_user_supplied_content.md` and `single_writer_library_lock.md` in the same change.
`library_upgrade.md` says that the app and the CLI run the same conversion, which is no longer
true for this upgrade.
