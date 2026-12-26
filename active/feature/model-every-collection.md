# Model everything Xaga opens as a Collection

## Summary

A Collection is something the user opens to browse the items in it. The code models only
Feeds, Topics, Sites, and Tags that way. All Items, Imported, Trash, Smart Folders, and
History periods are Collections too, but each is a special case. Model them all as
Collections, and open and remember them the same way.

### Evidence and examples

Read in the code at Xaga `4b6bf063` (2026-12-26).

- `Collection` in `src/domain.ts` allows only a Feed, Topic, Site, or Tag.
- All Items, Imported, and Trash are a `Shortcut`, which Xaga does not have.
  `HistoryCollection` is built on `Shortcut`. An open Smart Folder is an object made up in
  `useEntityListData.ts`, and so are open Tags. All of them carry a made-up creation date.
- `SmartFolderFavorite` and `TagFavorite` in `src/utils/projectFavoriteTree.ts` model a
  Smart Folder and a Tag a second time, for Favorites.
- Six fields record which Collection is open: `feedId`, `topicId`, `siteHostname`,
  `smartFolderId`, `historyPeriod`, and `shortcutId`. Nothing prevents two from being set.
  `useEntityListData.ts` checks them in turn to find the open Collection. An open Tag is
  recorded in `tagIds` instead.
- The startup view in `startupViewSnapshot.ts` saves the open Collection separately, as a
  kind and an ID.
- `articleScopeId` is set only when an article is opened from Favorites.
- Saved reading history has five of the six. It omits `smartFolderId`, so Back and Forward
  do not return to a Smart Folder.
- `find_destination` in `navigation.rs` uses the field names to drop a deleted Feed or
  Topic, and to drop Topics and Sites when indexing is off.

## Requirements

- All Items, Imported, Trash, Smart Folders, and History periods are each modeled as a
  Collection. None carries a made-up creation date.
- Every Collection opens the same way.
- `collectionId` records which Collection is open, in the navigation state, saved reading
  history, and the startup view. It replaces the six fields and the startup view's kind
  and ID.
- An optional `isFavorite` qualifies `collectionId`. When true, the open Collection is the
  one in Favorites, not the one in its own list, such as Feeds.
- `isFavorite` qualifies `entryId` in the same way when an article itself is opened from
  Favorites. There is then no `collectionId`. This replaces `articleScopeId`.
- Opening another article from Related or Search while a favorite article is open switches
  the list to All Items. Selecting one of the favorite article's annotations does not.
- Returning to a Collection or a favorite article looks for it in this order, once the
  lists have loaded:
  1. In Favorites, if `isFavorite` is true.
  2. In its own place in the sidebar. An article has none.
  3. If it is in neither, Xaga opens All Items. An article stays open for reading.
- The sidebar highlights only the place where that order finds what is open. A
  Collection opened from Favorites is highlighted there and not also in its own list.
- Opening one Tag sets `collectionId`. `tagIds` is only for browsing several Tags together,
  which still works.
- A favorite resolves to the Collection it refers to. `SmartFolderFavorite` and
  `TagFavorite` are deleted.
- No type, list, field, or name groups All Items, Imported, and Trash.
- Nothing in the code, saved data that Xaga writes, or documentation is called a shortcut,
  except keyboard shortcuts.
- Back and Forward return to the Collection an article was opened from, including a Smart
  Folder.
- Reading history saved with the old fields still opens the same Collections.
- The saved reading history format changes, so the change ships in a new minor version.
- The organization model, type identity, and vocabulary documents describe every
  Collection as one. The ListView document describes the new behavior.

## Out of scope

- Changing what a Collection lists or where it appears.
- The format of `favorites.yaml`, which stores references.
- `openingFeedId`, which records the Feed whose reading preference applies to an article.

## References

- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Type identity](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/type_identity.md)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Xaga domain vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
- [Domain types](https://github.com/reedable/xaga/blob/main/src/domain.ts)
- [Open list](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [Saved reading history](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
