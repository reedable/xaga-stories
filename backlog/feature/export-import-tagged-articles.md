# Export and import tagged articles

## Summary

Let a user export every article with a chosen tag to a bookmarks HTML file, then
import that file into another library with the tag and article details intact.
Xaga already imports and exports bookmarks in this format, but it exports only
bookmarked articles and carries no tags.

### Evidence and examples

Example: a user tags three articles `research` and exports that tag. They open
another library and choose **File > Import Bookmarks…**. The three articles appear
there under `research`.

Read in the code at Xaga `9007ecfe` (2026-12-26):

- `render` and `parse` in `persistence/bookmarks.rs` carry the fields marked
  "Now" below. `export_bookmarks_with_writer` keeps only articles with a color.
- Import gives every article a bookmark color. One without `COLOR` becomes Blue,
  even if the article already had another color. A tagged article that was never
  bookmarked would therefore arrive bookmarked.
- Tag names may contain commas, but `TAGS` separates names with commas.

| Article detail | In the file | Support |
| --- | --- | --- |
| Address | `HREF` | Now |
| Title | Link text | Now |
| Summary | `<DD>` | Now |
| Date added | `ADD_DATE` | Now |
| Date updated | `LAST_MODIFIED` | Now |
| Date published | `PUBLISHED_AT`, a Xaga attribute | Now |
| Bookmark color | `COLOR`, a Xaga attribute | Now |
| Tags | `TAGS`, which Firefox also exports and imports | This story |
| Article comment | A new Xaga attribute | To decide |

## Requirements

### Export

- A tag's context menu in the sidebar offers an export of its articles. It opens a
  save dialog that suggests a file name based on the tag's name.
- The file contains every article and stored PDF that has the tag directly,
  bookmarked or not. It omits those in Trash.
- Export reads the saved article files, so it is complete while the index is
  missing or rebuilding. It works in a read-only library.
- If any article file cannot be read, the user is told that the export is incomplete.
- If no article has the tag, no file is written and the user is told why.
- `TAGS` holds readable tag names separated by commas. A tag name that contains a
  comma survives export and import between Xaga libraries.
- The interface passes only the tag's ID. The save dialog opens in Rust, and no
  file path comes from or goes to the webview.

### Import

- **Import Bookmarks…** reads `TAGS` from any bookmarks file, including one
  exported by another app.
- Each name is matched to an existing tag by the library's tag name rules. A name
  without a match creates a tag.
- A new article gets the details in the file and is marked read, as now.
- An article already in the library gains the tags in the file. It keeps its other
  tags, title, summary, dates, content, comment, annotations, and reading state.
- Importing the same file again changes nothing.
- If an article's tags cannot be saved, it counts as failed in the import result,
  and the rest of the import continues.
- Imported tags appear in the sidebar, counts, and tag lists without a restart.

### Tests and documentation

- Tests export from one library and import into another. They cover several tags on
  an article, names with commas, quotes, and non-Latin text, names that differ only
  in case, an article without a bookmark, an existing article, and one in Trash.
- The user guide says what the file carries and what it leaves out.
  `handling_user_supplied_content.md`, `command_surface.md`, `tags.md`, and
  `organization_model.md` describe the new behavior.

## Out of scope

- Article text, images, and PDF files. The file carries links, so the other library
  loads each article from its website.
- Annotations, including tagged ones. See
  [Export annotations](../../ideas/export-annotations.md).
- Reading state, Favorites, Feeds, and Topics.
- Exporting several tags, a Smart Folder, or another collection.
- Changing which articles **Export Bookmarks…** includes.

## Remaining work

Decide:

- Whether a file entry with `TAGS` but no `COLOR` stays unbookmarked. Proposed: yes.
  An existing article then keeps its color, and an entry with neither still becomes
  Blue. This also applies to tagged bookmarks from other apps.
- Whether the file carries all of each article's tags or only the exported one.
  Proposed: all. A shared file then reveals the other tag names.
- Whether the file carries article comments. Proposed: no, because they are private
  notes and the file may be shared.

## References

- [Bookmark file format](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [Native import and export](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/bookmarks.rs)
- [`BookmarkEntry` write](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library_writer/operations.rs)
- [Tag context menu](https://github.com/reedable/xaga/blob/main/src/components/TagActions.tsx)
- [Tag storage](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md)
- [Bookmarks and color](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md#reading-state-bookmarks-and-color)
- [Imported file security](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_user_supplied_content.md)
- [Native file operations](https://github.com/reedable/xaga/blob/main/docs/architecture/security/command_surface.md#where-native-file-operations-live)
- [Firefox tag export](https://bugzilla.mozilla.org/show_bug.cgi?id=423197) and
  [tag import](https://bugzilla.mozilla.org/show_bug.cgi?id=416611)
