# Show Related and read-only Tags for articles in Trash

## Summary

When an article is in Trash and the inline Inspector panel is visible, show its
Related and Tags views. Related works as it does for any other article. Tags is
read-only. Keep the article's index rows while it is in Trash and delete them
only when Trash is emptied.

### Evidence and examples

The inline panel already stays visible in Trash, but neither view shows the
article's data.

- [`Inspector.tsx`](../../../../xaga/main/src/components/content/Inspector.tsx)
  omits the Related list for a trashed article (line 135) and replaces Tags with
  "Restore this article to edit its tags." (line 121).
- Moving an article to Trash deletes its index rows and its annotations' rows
  (`reconcile_article_trash`,
  [`service.rs`](../../../../xaga/main/crates/xaga-core/src/embeddings/service.rs),
  line 905). Related searches from the article's stored vector and fails with
  `id not found` without one
  ([`similarity.rs`](../../../../xaga/main/crates/xaga-core/src/embeddings/db/similarity.rs),
  line 326).
- `read_entry_tags_with_writer`
  ([`entries.rs`](../../../../xaga/main/crates/xaga-core/src/persistence/entries.rs),
  line 338) looks up the Entry outside `trash/`, so it cannot read the tags of a
  trashed article.

## Requirements

- Moving an article to Trash keeps the index rows and vectors of the article and
  its annotations. Delete them only when Trash is emptied. This replaces the
  current removal on Move to Trash.
- Add an index column that records whether a row is in Trash, and filter on it.
- Trashed articles and annotations stay excluded, as they are today, from fresh
  normal collection queries, search, counts, and other articles' Related results.
- Index recovery keeps and rebuilds rows for articles in `trash/`, including
  articles trashed before this change.
- For an article in Trash, the inline Inspector's Related view works as it does
  for any other article, including for an article trashed before it had a
  vector. The article's own annotations are not left out for being in Trash.
  A read-only library builds no rows, so Related stays empty there for an
  article without one.
- For an article in Trash, the inline Inspector's Tags view shows tags as it does
  in a read-only library: assigned tags are marked, and changing assignments and
  creating tags are disabled.
- Tag rename, merge, and delete also apply to files in `trash/`, with the same
  guarantees as for other files. Trashed articles remain read-only to the user.
  Changes skipped before this work are not repaired; the user can delete a tag
  that reappears.
- Queries that filter out trashed rows must not hide them from tag rename,
  merge, and delete. Trashed items still do not count when a merge chooses the
  surviving tag.
- An index without the new column stays readable when the library is opened
  read-only.
- Increment the library minor version.
- Browser tests cover Related and Tags for a trashed article and unchanged
  drawer behavior, with the capture platform's fixtures extended as needed.

## Out of scope

- The Inspector drawer, including Annotation inspection opened from a trashed
  article. Its behavior does not change.
- Related and Tags for trashed articles in narrow windows, which have no inline
  panel.

## References

- [Inspector](../../../../xaga/main/docs/architecture/interface/article_inspector.md)
- [Library directory layout: Trash](../../../../xaga/main/docs/architecture/library/library_layout.md#trash)
- [Crash consistency: Article Trash](../../../../xaga/main/docs/architecture/runtime/crash_consistency.md#article-trash)
- [Tag storage](../../../../xaga/main/docs/architecture/library/tags.md)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
