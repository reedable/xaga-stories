# Mark a Collection as read from its context menu

## Summary

Add **Mark All as Read** to the context menu of a Collection in the sidebar, so the user can
mark its articles as read without opening it. Today the only action for a whole Collection is
**Mark All Read** in the ListView footer, which requires opening the Collection first.

### Evidence and examples

| Sidebar row                        | Context menu today          |
| ---------------------------------- | --------------------------- |
| Topic, Feed, Site, History period  | `CollectionContextMenu.tsx` |
| Tag                                | `TagActions.tsx`            |
| Any Collection in Favorites        | `FavoriteTree.tsx`          |
| All Items, Imported                | None                        |

The footer button marks the articles in the displayed list, after the All, Unread, or Saved
choice and the library filter. It does not mark articles in Trash. The list keeps its rows
after they are marked.

## Requirements

- The context menu of every Collection in the sidebar offers **Mark All as Read**, except
  Trash. This includes All Items and Imported, which gain a context menu, and Collections
  shown in Favorites, including Smart Folders.
- Choosing it marks the Collection's unread articles as read, including those that are not
  loaded in the ListView. It does not open or select the Collection, change the open article,
  or ask for confirmation.
- Annotations, their parent articles that the Collection does not itself list, and articles in
  Trash are unchanged.
- The item is disabled in a read-only library and when the Collection is known to have nothing
  to mark. A count that has not been read does not disable it.
- Sidebar counts update. If the Collection is open, its list keeps its rows and shows them as
  read, as after **Mark All Read**.
- An article that cannot be saved stays unread and is reported, and the others stay marked. If
  the Collection's articles cannot be listed, the failure is reported and nothing is marked.
- The item works by pointer and by keyboard, and focus returns to the row, as for the other
  items in these menus.
- The user guide and the architecture documents describe the new item. `app_layout.md` and
  `list_view.md` say that the Edit button offers every action on a Collection; correct them to
  say that the ListView footer offers this one.

## Out of scope

- Favorite folders, article favorites, and section headers such as **Feeds**, which are not
  Collections.
- Tag menus outside the sidebar.
- The label and behavior of the footer's **Mark All Read**.
- Undo, and marking a whole Collection as unread.

## Remaining work

Decide what the item marks while **Saved** or a library filter is on. The choice does not
matter under **All** or **Unread** without a library filter, where both options mark the same
articles.

- **Only the articles that opening the Collection would list.** This matches **Mark All Read**
  and the count beside the row. Recommended, because marking cannot be undone and this never
  marks articles that the filter hides.
- **Every unread article in the Collection**, whatever the filter.

Add the choice to the requirements, then move the story to `available/`.

## References

- [Sidebar context menus](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Footer bulk actions](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#footer-bulk-actions)
- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#collection-filter)
- [Collection vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md#collection)
- `handleMarkEntriesRead` in `src/components/list/useEntityListData.ts`, `mark_entries_read` in
  `src-tauri/src/commands/entries.rs`, `e2e/mark-all-read.spec.ts`
