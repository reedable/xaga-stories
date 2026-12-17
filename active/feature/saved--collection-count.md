# Saved count for Feeds, Topics and Sites

## Summary

Each Feed, Topic and Site carries an unread count and an entry count. Add a
Saved count, computed and kept current the same way as the unread count, so
that a later story can filter collections by Saved. A pinned Tag or Smart folder
gets a Saved count as well, so Shortcuts can be filtered.

### Evidence and examples

- `Countable` holds `entryCount` and `unreadCount` (`src/domain.ts:22`). No
  type carries a Saved count.
- The Sidebar filter matches collections on `unreadCount` only
  (`src/components/sidebar/Sidebar.tsx:97-100`).
- The unread count is computed where each collection is built: for a Feed in
  `crates/xaga-core/src/persistence/feeds.rs:546`, for a Topic in
  `src-tauri/src/commands/topics.rs:88`, and for a Site in
  `crates/xaga-core/src/query/sites.rs:12-28`.
- A Feed's unread count joins the Feed's Atom entries with the unread article
  IDs read from the index: `count_unread_feed_entries`
  (`crates/xaga-core/src/atom.rs:807-809`) and `db.unread_ids()`
  (`queries.rs:97`). Read state is not stored in the Atom file.
- A pinned Tag and a pinned History period carry `unreadCount: 0` and
  `entryCount: 0` (`src/hooks/useShortcutTargets.ts:53-58`,
  `src/readingHistory.ts:53-54`). A pinned Smart folder takes `unreadCount`
  from its status (`useShortcutTargets.ts:41`).
- Saved is a color, a tag, or at least one annotation on the article
  (`SAVED_ENTRY` in `crates/xaga-core/src/embeddings/db/queries.rs:253`).

## Sequencing

Start after [One definition of Saved in the Rust layer](saved--definition.md)
has landed.

## Requirements

- Each Feed, Topic and Site carries a Saved count beside its entry count and
  unread count, in the Rust types, the payloads and the UI types.
- The count uses the Saved rule from the module that story provides. It adds no
  new definition of Saved.
- The count is the number of articles and annotations that are Saved in the
  collection, each counted once. It equals the number of articles and
  annotations the ListView shows for that collection under the Saved filter.
- The count is computed in the same places as the unread count for each of the
  three collections.
- For a Feed, the Saved article IDs are read from the index with the LanceDB
  filter for Saved and joined with the Feed's Atom entries, as the unread IDs
  are. The Atom file gains no data and the storage model does not change.
- A pinned Tag and Smart folder each carry a Saved count: the number of
  articles and annotations the ListView shows for it under the Saved filter.
- The count changes when an article gains or loses its Saved state, through
  the path that updates the unread count when read status changes.
- Update the documents that describe the counts, including "Unread counts" in
  `docs/architecture/library/organization_model.md`.
- The change does not alter the library storage model.
- Measure at the design target the cost of a Smart Folder's Saved count when its
  criteria set a read status. A count request for such a folder returns before
  the corpus walk today (`crates/xaga-core/src/smart_folders.rs:440-442`), and
  a Saved count cannot. Record the measurement, its conditions and its limits
  in the Smart Folder section of `docs/architecture/runtime/design_scale.md`.

## Out of scope

- Showing the Saved count in the Sidebar.
- Filtering the Sidebar by the Saved count.
- Counts for All items.
- Separate counts for Shortcuts to a Feed, Topic or Site, which read the
  Collection's count.
- A Saved count for a pinned History period. Counting one walks the period's
  visit files and reads each visited article, and its cost is unmeasured at the
  design target.

## References

- [Count types](../../../../xaga/main/src/domain.ts)
- [Sidebar filter](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Saved definition](../../../../xaga/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [Organization model](../../../../xaga/main/docs/architecture/library/organization_model.md)
- [Design scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
