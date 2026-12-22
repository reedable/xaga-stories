# Replace the row actions button with a context menu

## Summary

Remove the three-dot actions button from every collection row: in the Sidebar
(Feed, Topic, Site, Tag, History Collection, and Favorites rows) and in the
collection dropdown of the List View header shown when the Sidebar is hidden. A secondary click on a row
opens a context menu with the actions that row's menu offers today. The
menu is an optional convenience: it offers no action that deletes a collection,
such as Delete Feed or Delete Topic, and it offers Remove Favorite. The Edit
button remains the authoritative source of every collection action.

### Evidence and examples

The button exists in `src/components/sidebar/CollectionActions.tsx` (Feeds,
Topics, Sites, History Collections), `src/components/TagActions.tsx` (Tags, in the Sidebar and in the header dropdown
at `src/components/list/EntityListHeader.tsx:379`), and the Favorites tree's
action menu
(`src/components/sidebar/ShortcutTree.tsx`). Row geometry and
the count's hiding on hover are in `RowActions.module.css` and
`ShortcutTree.module.css`. No context menu exists today (`onContextMenu` appears
nowhere in `src`).

## Requirements

- No collection row shows the three-dot actions button, in the Sidebar or in the
  hidden-Sidebar collection dropdown. The styles and tests that exist
  only for it are removed, and a row's count stays visible on hover.
- A secondary click, Control-click, or the keyboard context-menu key on a row
  opens a context menu at the pointer or the row. Escape or an outside click
  closes it and returns focus to the row.
- A secondary click does not select the row or change the List View.
- The menu offers each action that row's actions menu offers today, and no
  action that deletes the collection. Favorite folder rows keep Add folder,
  Rename folder, and Remove folder.
- Reduced-motion and read-only behavior match the menus they replace.
- Browser tests open the menu on each row type, by pointer and by keyboard, and
  perform each item.

## Out of scope

- Adding actions to the Edit button. See
  [collection-edit-button-action-gaps](../bugfix/collection-edit-button-action-gaps.md).
- Context menus on article rows, List View rows, or the reading pane.
- Renaming Shortcuts to Favorites in code. See
  [rename-shortcuts-to-favorites](../../backlog/feature/rename-shortcuts-to-favorites.md).

## References

- [Context menus, Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/context-menus)
- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
