# Offer every collection action from the Edit button

## Summary

The Edit button in the List View header is the authoritative source of the
actions a user can take on a selected collection. It is the only entry point that
remains when the Sidebar is hidden. A History Collection's list has no Edit
button, and a Smart Folder's Edit button omits actions that exist only in the
Favorites tree menu. Those actions live in row menus instead of the Edit button.

### Evidence and examples

The Edit button appears when the selected scope is a Feed, Topic, Site, or Smart
Folder (`src/components/list/EntityList.tsx:302-310`).

Covered. The Feed, Topic, and Site Edit dialogs offer every action in the Sidebar
row menu: Edit, Favorite destination (**No favorite** removes the favorite; a
folder moves it), and Delete for Feed and Topic (`EditFeedDialog.tsx`,
`EditTopicDialog.tsx`, `EditSiteDialog.tsx`).

Gap, History. A History Collection's list has no Edit button. Its Favorite
destination (add, move, remove) exists only in the Sidebar row menu
(`src/components/sidebar/HistoryList.tsx:80`).

Gap, Smart Folders. The Smart Folder's Edit button opens the criteria dialog
(`SmartFolderDialog.tsx`), which has no Favorite destination or Delete control.
The Favorites tree menu also offers Move to… and Remove Smart Folder
(`src/components/sidebar/ShortcutTree.tsx:460-520`). A Smart Folder exists only in
Favorites, and removing it removes its definition
([Library pin store](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md#smart-folder-shortcuts-024)).

## Requirements

- A History Collection's list shows an Edit button offering a Favorite
  destination control, as the Site Edit dialog does (`EditSiteDialog.tsx`).
- A Smart Folder's Edit button offers its criteria (View criteria when read-only),
  a Favorite destination control to move it within Favorites, and Delete to remove
  it, as the Feed and Topic Edit dialogs do, with the confirmations and
  read-only behavior of the Favorites tree menu.
- With the Sidebar hidden, browser tests move and remove a Smart Folder, and add
  and remove a History Collection in Favorites, from the Edit button.

## Out of scope

- Tags. A Tag is not a Collection, and its rename, merge, and delete stay with
  the tag.
- Favorite folders. A folder does not open a list; its actions stay in the
  Favorites tree menu.
- The Sidebar row buttons. See
  [collection-context-menu](../feature/collection-context-menu.md).

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
