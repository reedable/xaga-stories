# Export and import tagged articles

## Summary

Let a user export every article with a chosen tag to a bookmarks HTML file, then
import that file into another library with the tags intact. Follow the format that
Firefox uses, and add no new Xaga attributes.

### Evidence and examples

Example: a user tags three articles `research` and exports that tag. They open
another library and choose **File > Import Bookmarks…**. The three articles appear
there under `research`, along with any other tags they had.

Read in the code at Xaga `9007ecfe` and in Firefox's `BookmarkHTMLUtils.sys.mjs`
(2026-12-26):

| Article detail | In the file | Xaga now | Firefox |
| --- | --- | --- | --- |
| Address | `HREF` | Yes | Yes |
| Title | Link text | Yes | Yes |
| Date added | `ADD_DATE` | Yes | Yes |
| Date updated | `LAST_MODIFIED` | Yes | Yes |
| Tags | `TAGS` | No | Yes |
| Summary | `<DD>` | Yes | Ignored on import |
| Date published | `PUBLISHED_AT` | Yes | No |
| Bookmark color | `COLOR` | Yes | No |

- Firefox writes tag names in `TAGS` separated by commas, and splits on every comma
  when importing. It has no way to escape one.
- Xaga allows commas in tag names.
- `export_bookmarks_with_writer` keeps only articles with a bookmark color.
- `Op::BookmarkEntry` uses Blue for an entry without `COLOR`, and replaces an existing
  article's color with it. A tagged article without a bookmark would arrive Blue.

## Sequencing

1. This story.
2. [Show imported articles in an Imported collection](../../available/feature/bookmark-files--imported-collection.md)

## Requirements

### Export

- With one tag open, the **Edit** button above the list leads to **Export
  Articles…** in the Edit Tag dialog. The tag's context menu may offer it too, but
  only as a shortcut.
- Export opens a save dialog that suggests a file name based on the tag's name.
- The file contains every article and stored PDF that has the tag directly,
  bookmarked or not. It omits those in Trash.
- `TAGS` holds all of each article's tags, not only the exported one.
- Export reads the saved article files, so it is complete while the index is
  rebuilding. It works in a read-only library.
- If any article file cannot be read, the user is told that the export is incomplete.
- If no article has the tag, no file is written and the user is told why.
- The interface passes only the tag's ID. The save dialog opens in Rust, and no
  file path comes from or goes to the webview.

### Import

- **Import Bookmarks…** reads `TAGS` from any bookmarks file, including one
  exported by Firefox.
- `TAGS` is split on every comma, as in Firefox. Surrounding spaces and empty names
  are dropped. A Xaga tag whose name contains a comma therefore arrives as several
  tags.
- Each name is matched to an existing tag by the library's tag name rules. A name
  without a match creates a tag.
- An entry with tags but no `COLOR` gets no bookmark color, and an article already in
  the library keeps its color. A supported `COLOR` applies as now. An entry with
  neither still becomes Blue until the Imported collection story lands.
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
  They also import a file exported by Firefox.
- The user guide says what the file carries, what happens to tag names with commas,
  and that comments, annotations, article text, images, and PDF files are left out. `handling_user_supplied_content.md`,
  `command_surface.md`, `tags.md`, `organization_model.md`, and `list_view.md`
  describe the new behavior.

## Out of scope

- Any change to **Export Bookmarks…**. See
  [Export everything in Saved](../../available/feature/bookmark-files--saved-articles.md), which also adds the
  training lesson on moving articles between libraries.
- New Xaga attributes, including ones for article comments or for tag names with
  commas.
- Article text, images, and PDF files. The file carries links, so the other library
  loads each article from its website.
- Website icons, which Firefox writes in `ICON`.
- Annotations, including tagged ones. See
  [Export annotations](../../ideas/export-annotations.md).
- Reading state, Favorites, Feeds, and Topics.
- Exporting several tags, a Smart Folder, or another collection.

## References

- [Bookmark file format](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [Native import and export](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/bookmarks.rs)
- [Firefox's import and export](https://searchfox.org/firefox-main/source/toolkit/components/places/BookmarkHTMLUtils.sys.mjs)
- [Collection Edit button](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#collection-edit-button)
- [Edit Tag dialog](https://github.com/reedable/xaga/blob/main/src/components/EditTagDialogs.tsx)
- [Tag storage](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md)
- [Imported file security](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_user_supplied_content.md)
- [Native file operations](https://github.com/reedable/xaga/blob/main/docs/architecture/security/command_surface.md#where-native-file-operations-live)
