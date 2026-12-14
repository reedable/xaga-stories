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
  omits the Related list for a trashed article (line 180) and replaces Tags with
  "Restore this article to edit its tags." (line 166).
- Moving an article to Trash deletes its index rows and its annotations' rows
  (`reconcile_article_trash`,
  [`service.rs`](../../../../xaga/main/crates/xaga-core/src/embeddings/service.rs),
  line 933). Related searches from the article's stored vector and fails with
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
- Fresh normal collection queries keep excluding trashed articles and
  annotations.
- Index recovery keeps and rebuilds rows for articles in `trash/`, including
  articles trashed before this change.
- For an article in Trash, the inline Inspector's Related view works as it does
  for any other article.
- For an article in Trash, the inline Inspector's Tags view shows tags as it does
  in a read-only library: assigned tags are marked, and changing assignments and
  creating tags are disabled.

## Out of scope

- The Inspector drawer.

## Remaining work

Resolve these decisions before moving the story to `available/`.

- Do search, counts, and other articles' Related results include trashed
  articles and annotations?
- Does the new column require a library minor-version increment?
- What happens to a trashed article's tags when a tag is renamed, merged, or
  deleted? Tag changes currently skip files in `trash/`
  ([`tags.rs`](../../../../xaga/main/crates/xaga-core/src/tags.rs), line 738),
  so a kept index row and its file could disagree.

## References

- [Inspector](../../../../xaga/main/docs/architecture/interface/article_inspector.md)
- [Library directory layout: Trash](../../../../xaga/main/docs/architecture/library/library_layout.md#trash)
- [Crash consistency: Article Trash](../../../../xaga/main/docs/architecture/runtime/crash_consistency.md#article-trash)
- [Tag storage](../../../../xaga/main/docs/architecture/library/tags.md)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
