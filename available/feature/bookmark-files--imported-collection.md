# Show imported articles in an Imported collection

## Summary

Importing bookmarks gives an article a Blue bookmark when the file has no color for
it. Stop adding or changing colors the file does not contain. Instead, list
imported articles in a built-in **Imported** view, between All Items and Trash, as
Imports does in Apple Photos.

### Evidence and examples

Read in the code at Xaga `9007ecfe` (2026-12-26):

- `Op::BookmarkEntry` uses Blue for an entry without `COLOR`. For an article already
  in the library, it replaces the existing color with Blue. The test
  `imports_fallback_and_export_all_marked_articles` expects a green article to become
  Blue this way.
- Browsers do not write `COLOR`, so every article imported from one becomes Blue.
- `ADD_DATE` becomes the article's `created` date. Nothing records that an article
  was imported, or when.

## Sequencing

1. [Export and import tagged articles](../../active/feature/bookmark-files--tagged-articles.md), which stops
   using Blue for entries with tags.
2. This story, which stops using it for all others.

## Requirements

- An imported article gets a bookmark color only when the file has a supported
  `COLOR`. Without one, a new article has no bookmark and an existing article keeps
  its color.
- **Imported** appears below All Items and above Trash in the sidebar, and in the
  collection menu used while the sidebar is hidden.
  It is always visible, even before anything is imported.
- It lists every article from an imported bookmarks file, including those already in
  the library, so the user can see that nothing was missed. Articles are grouped by
  import date with the latest import first.
- The import date is saved in the article's file and can be restored to the index
  from there. It is separate from the date added, which still comes from the file.
- Importing an article again updates its import date, so the latest import always shows
  everything it contained. Each article is listed once.
- Imported works with document indexing off, as All Items and Trash do.
- Articles in Trash do not appear in Imported. Restoring one returns it.
- Being imported does not make an article Saved.
- Articles imported before this change keep their colors and are not listed, because
  nothing identifies them as imported.
- Xaga's minor version increases, because the library storage model changes.
- Tests cover new and existing articles with and without `COLOR`, a repeated import,
  Trash and restore, an index rebuild, and indexing off.
- `organization_model.md`, `library_layout.md`, `library_version.md`,
  `handling_user_supplied_content.md`, and the user guide describe the new behavior
  and no longer describe the Blue fallback.

## Out of scope

- Removing an article from Imported without moving it to Trash.
- Feeds imported from OPML.
- Removing Blue from articles imported earlier.
- Any change to **Export Bookmarks…**. It exports only articles with a color, so it
  leaves out articles imported without one. See
  [Export everything in Saved](bookmark-files--saved-articles.md).

## References

- [`BookmarkEntry` write](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library_writer/operations.rs)
- [Bookmark file format](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [Built-in views](https://github.com/reedable/xaga/blob/main/src/Shortcuts.ts)
- [Sidebar](https://github.com/reedable/xaga/blob/main/src/components/sidebar/Sidebar.tsx)
- [Bookmarks and color](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md#reading-state-bookmarks-and-color)
- [Data ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
- [Name the built-in views](../../backlog/feature/name-built-in-views.md), which renames the code this
  story extends
