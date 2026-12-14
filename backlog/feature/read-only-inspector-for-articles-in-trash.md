# Show Related and read-only Tags for articles in Trash

## Summary

When an article is in Trash and the inline Inspector panel is visible, show its
Related and Tags views. Related works as it does for any other article. Tags is
read-only.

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

- For an article in Trash, the inline Inspector's Related view works as it does
  for any other article.
- For an article in Trash, the inline Inspector's Tags view shows the article's
  tags and does not allow changing them.

## Out of scope

- The Inspector drawer.

## Remaining work

Resolve these decisions before moving the story to `available/`.

### Where Related gets the trashed article's vector

The current design has no vector for a trashed article. None of these options is
chosen.

| Option | Benefit | Cost and risk |
| --- | --- | --- |
| Compute it when Related is requested, without saving it | Index contents stay as they are | Needs the embedding model and adds a wait each time it is computed |
| Keep trashed rows in the index and exclude them elsewhere | The vector is ready | Every list, search, and count must exclude them; a missed filter shows trashed items; rebuild must cover `trash/` |
| Save the vector separately when the article moves to Trash | The vector is ready and list queries stay as they are | Adds derived data with its own cleanup and rebuild rules; articles already in Trash have no saved vector |

### Other behavior

- What does the Topics view show for a trashed article? It currently says
  "Restore this article to edit its Topics."
- What does read-only Tags show: every library tag with the assigned ones marked
  and all controls disabled, as in a read-only library, or only the assigned
  tags?
- Annotation inspection uses the same component in the drawer. Must its behavior
  for a trashed article stay unchanged if the shared component changes?
- What should Tags show after a tag is renamed, merged, or deleted while the
  article is in Trash? Current behavior has not been verified.

## References

- [Inspector](../../../../xaga/main/docs/architecture/interface/article_inspector.md)
- [Library directory layout: Trash](../../../../xaga/main/docs/architecture/library/library_layout.md#trash)
- [Crash consistency: Article Trash](../../../../xaga/main/docs/architecture/runtime/crash_consistency.md#article-trash)
- [Tag storage](../../../../xaga/main/docs/architecture/library/tags.md)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
