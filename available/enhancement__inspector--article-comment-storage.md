# Store article comments

## Summary

Let a user save a comment on a whole article alongside its bookmark state.
Xaga currently saves article bookmark color and stores passage comments on
individual annotations in the parent article’s Markdown.

## Sequencing

Land this story before [Inspector comments](enhancement__inspector--comments.md).

## Requirements

- Define and implement how article comments and bookmark state are represented
  in the durable article Markdown. A whole-article comment must not require a
  selected passage.
- Keep comment presence independent of bookmark color. Color alone determines
  whether an article is bookmarked. Recoloring or removing the bookmark
  preserves the comment, and editing a comment preserves the current color.
- Support reading, setting, updating, and removing a whole-article comment
  through the existing article persistence boundary. Keep existing bookmark
  colors, article content, and passage annotations intact across the change.
- Apply library writer serialization and read-only gating. Increment the
  library storage minor version while the app remains at major version 0.

- Store the whole-article comment in optional Entry frontmatter `note`,
  following the existing annotation note field. An absent field means no
  comment. Clearing a comment removes the field. Upgrade existing entries
  without inventing comments or rewriting their contents solely to add a field.

## Remaining work

- Reconcile the bookmark representation with whole-article comments and
  document the storage contract and upgrade behavior.
- Verify existing bookmarks, independent article and annotation comments,
  multiline text, readback after reopening, and read-only refusal.

## References

- [Bookmark and color model](../../xaga/docs/architecture/organization_model.md#reading-state-bookmarks-and-color)
- [Article persistence](../../xaga/crates/xaga-core/src/persistence/articles.rs)
