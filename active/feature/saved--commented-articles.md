# Count commented articles as Saved

## Summary

An article or stored PDF is Saved when it has a bookmark color, a tag, or an
annotation. Count one with a whole-article comment as Saved too.

### Evidence and examples

Example: a user comments on an article without bookmarking it. The article does not
appear under **Saved**.

Read in the code at Xaga `9007ecfe` (2026-12-26):

- The rule has three forms: `entry_is_saved` for articles read from files,
  `row_is_saved` for index rows, and `IS_SAVED_SQL` in `embeddings/db/filter.rs`.
- The index does not record whether an article has a comment. A change of color or
  tags derives `is_saved` again from the index row, so without that record, removing
  the color of a commented article would make it not Saved.
- `set_article_note` writes the article's file and does not update the index.

## Sequencing

1. This story.
2. [Export everything in Saved](../../available/feature/bookmark-files--saved-articles.md)

## Requirements

- An article or stored PDF with a nonempty whole-article comment is Saved wherever
  Xaga uses the Saved rule: lists, counts, filters, and Smart Folders.
- Adding the first comment or clearing it updates the index and the Saved counts as
  bookmark and tag changes do. An open Saved list keeps its articles, as it does when
  a bookmark is removed.
- Changing or removing a color, tag, or annotation keeps a commented article Saved.
- The index records only whether an article has a comment. The comment's text is not
  copied to the index or embedded.
- The library upgrade fills in the record from the article files, and an index
  rebuild restores it. Xaga's minor version increases.
- With document indexing off, lists read from files follow the same rule.
- The database test that compares the Rust rule with `is_saved` covers comments.
- `organization_model.md`, `library_version.md`, and the user guide describe the new
  rule. The training lesson "Read status, bookmarks, and tags" teaches what makes an
  article Saved, including a comment, with a question that checks it.

## Out of scope

- Comments on annotations. An annotation is already Saved.
- Searching comments.

## References

- [Saved rule](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/saved.rs)
- [Index filters](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/filter.rs)
- [Comment command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/articles.rs)
- [Saved](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md#saved)
- [Training](https://github.com/reedable/xaga/blob/main/docs/training/README.md)
