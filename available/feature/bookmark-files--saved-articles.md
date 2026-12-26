# Export everything in Saved

## Summary

**Export Bookmarks…** exports only articles with a bookmark color. Export every
Saved article instead: those with a color, tag, comment, or annotation. Rename the
menu item to match, and explain what the file leaves out.

### Evidence and examples

Read in the code at Xaga `9007ecfe` (2026-12-26):

- `export_bookmarks_with_writer` keeps articles with a color through its own check
  and does not use `entry_is_saved`.
- The user guide mentions bookmark import only for its file size limit. Training does
  not mention bookmark import or export.

Read in the code at Xaga `658e3d67` (2026-12-26), and not reproduced:

- A tagged export can leave out an article, or one of its tags, while a tag is being
  renamed or merged. `for_each_entry` reads an article's file and then looks its tag
  names up in the current tag registry. A rename rewrites the files and then drops the
  old name from the registry. If it finishes between those two steps, the old name
  read from the file matches no tag. The export does not report this.

## Sequencing

1. [Show imported articles in an Imported collection](../../active/feature/bookmark-files--imported-collection.md).
   Until it lands, an article exported only for its comment or annotation arrives
   Blue.
2. [Count commented articles as Saved](../../active/feature/saved--commented-articles.md)
3. This story.

The second story does not depend on the first.

## Requirements

- **File > Export Saved Articles…** replaces **Export Bookmarks…**. The save dialog
  suggests `Saved Articles.html`.
- The file contains every Saved article and stored PDF, as `entry_is_saved` defines
  it, and omits those in Trash. An article with an annotation is exported once, as
  the article.
- The file has the same format as a tagged export, including all of each article's
  tags in `TAGS`.
- Export reads the saved article files, so it is complete while the index is
  rebuilding or off. It works in a read-only library.
- If any article file cannot be read, the user is told that the export is incomplete.
- A tag renamed or merged during an export does not cause a Saved or tagged export to
  leave out an article or a tag. Each such tag is exported under its old or its new
  name.
- If nothing is Saved, no file is written and the user is told why.
- Tests cover an article Saved for each of the four reasons alone, one that is not
  Saved, one in Trash, and an import of the exported file into another library.
- A test finishes a rename after an export has read an article's file and before it
  looks up the tags. It fails without the fix. Another does the same for a merge.

### Limitations to document

The user guide and training state these limits in terms of what the user sees:

- The file does not carry comments or annotations. An article Saved only for one of
  those arrives without it. It is listed under Imported in the other library but is
  not Saved there, so exporting Saved articles from that library leaves it out.
- An annotation's tags are not carried. The article arrives only with its own tags.
- An article imported from another app without tags or a color is not Saved. It is
  not exported until the user tags, colors, comments on, or annotates it.
- The file carries links, not article text, images, or PDF files.
- A tag name that contains a comma arrives as several tags.

### Documentation and training

- The user guide has a section on moving articles between libraries. It covers
  exporting a tag, exporting Saved articles, importing, the Imported collection, and
  the limitations above.
- The product owner / UX designer training track has a lesson on the same subject. Its
  questions check that the learner can tell which articles an export includes and
  what does not arrive with them.
- `organization_model.md` and `handling_user_supplied_content.md` describe the new
  export rule.

## Out of scope

- Carrying comments or annotations in the file. See
  [Export annotations](../../ideas/export-annotations.md).
- The `xaga bookmarks list` command, which lists articles with a color.

## References

- [Bookmark file format](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [Saved rule](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/saved.rs)
- [File menu](https://github.com/reedable/xaga/blob/main/src-tauri/src/menus.rs)
- [User guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
- [Training](https://github.com/reedable/xaga/blob/main/docs/training/README.md)
