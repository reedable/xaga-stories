# Delete Articles

## Summary

Let users move Articles to a library-local Trash, browse trashed Articles, and
permanently remove them by emptying Trash. Define the effect on related data
and on the list and reader currently open.

## Sequencing

Land this story before [Reading history](enhancement__article-lifecycle--reading-history.md)
and [Inspector removal](enhancement__inspector--removal.md) start.

## Requirements

- Provide a "Move to Trash" action for an Article.
- Store trashed Articles in a `trash` directory within the library; define its
  path centrally in `crates/xaga-core/src/library.rs`.
- Moving an Article to Trash removes the Article and its annotations from the
  index while preserving them for viewing in Trash.
- Provide a dedicated Trash collection in the UI that lists trashed Articles
  and lets users view them.
- Trashed Articles and their annotations are read-only until restored; enforce
  this in mutation paths as well as UI controls. Restore and Empty Trash remain
  available subject to library write permission.
- Derive an Article's Trash state from its authoritative storage location,
  not from the selected UI collection. The Trash collection projects that state.
- When the currently open Article moves to Trash, keep it visible in the
  reader with an "In Trash" indicator and a Restore action. Update these when
  the Article's location changes, regardless of the selected collection.
- Provide an "Empty Trash" action that permanently removes trashed Articles.
- Before emptying Trash, require confirmation showing the number of Articles
  to be permanently deleted and explaining that deletion is permanent.
- Provide a "Restore" action that moves a trashed Article and its annotations
  back into the library and restores their index visibility.
- Preserve pins and Feed/Topic relationships while an Article is in Trash;
  hide its shortcuts while trashed and make them visible again on Restore.
  Fresh normal collection queries exclude trashed Articles and annotations.
- Empty Trash permanently removes the trashed Articles and their annotations
  and removes their pins and Topic references from authoritative stores.
- Preserve favicon references on Move to Trash and Restore. On Empty Trash,
  consider only shared favicons referenced by the articles being deleted.
  Remove a candidate only when no retained article, including any still in
  Trash, references it. Keep the icon if reference checks are incomplete or
  cannot account for in-progress saves.
- On permanent deletion, retain matching entries in saved Feed `.atom` files
  and mark them with `<xaga:deleted>true</xaga:deleted>` in the existing
  `urn:xaga:atom` namespace. Exclude marked entries from Feed membership and
  counts and prevent Feed refresh from recreating their Articles. Preserve
  markers through parsing, serialization, refresh, and recovery, including
  refreshes concurrent with Empty Trash.
- Do not write deletion markers on Move to Trash. Keep the saved Feed entries
  unchanged while the Article is trashed; its storage location determines
  Trash state. Feed ingestion must recognize Articles in Trash as existing
  and leave them untouched, including when encountered through another Feed.
- Explicitly saving a URL whose Article is in Trash offers to restore the
  existing Article and its annotations. Do not create a duplicate or silently
  restore it; declining leaves the trashed Article unchanged.
- After Empty Trash succeeds while viewing Trash, keep Trash selected and
  show an empty list with an empty state. Clear the reader selection if its
  Article or Annotation was permanently deleted. Permanent deletion is an
  exception to list stability; do not retain rows or reader content for
  deleted items, and do not automatically switch to All items.
- Move to Trash and Restore preserve current list membership, selection, list
  scope, and reader context, including Article-and-annotations lists. Update
  displayed Trash state without removing rows or navigating. Explicit
  navigation, filter changes, or refresh establish a fresh list reflecting
  current storage locations; this also applies to the Trash collection.
- Apply library writer serialization and read-only gating; keep derived stores
  consistent with the authoritative deletion, including after recovery.
- Increment the library storage minor version while the app remains at major
  version 0.

## Remaining work

- Implement Trash lookup and writer operations while preserving Feed-independent
  Article identity and serialized create-if-absent ingestion.
- Verify that Move to Trash and Restore preserve article content, annotations,
  and favicon display. Verify that Empty Trash retains shared icons with a
  surviving reference, removes an icon after its last reference is deleted, and
  skips icon removal when a read fails or an in-progress save makes the
  reference check inconclusive.
- Verify reader and list behavior, read-only gating, authoritative reference
  cleanup, Feed refresh races, interruption, and recovery.

## References

- [ListView behavior](../../xaga/docs/architecture/list_view.md)
- `docs/principles/single_source_of_truth.md`
- `docs/architecture/crash_consistency.md`
- `crates/xaga-core/src/persistence/articles.rs`
- `crates/xaga-core/src/library_writer/mod.rs`
- `src/components/list/EntityList.tsx`
- `src/hooks/useRouter.tsx`
