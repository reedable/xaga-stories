# Create a Smart Folder from the menu of a folder

## Summary

The context menu of a folder in Favorites offers **New Folder…**, but not **New Smart Folder…**. Add
it, and create the Smart Folder in the folder whose menu was used.

### Evidence and examples

Checked on `develop` at `b3cadb23`.

- **New Smart Folder…** is in the Sidebar's add menu and the menu of the Favorites header. Both
  create the Smart Folder at the top level. To put one in a folder, the user must then move it.
- The Smart Folder dialog has no way to receive a folder. `setEditing(null)` in
  `SmartFoldersContext` opens it for a new Smart Folder, and nothing else is passed.
- `edit_smart_folder` always adds the favorite of a new Smart Folder at the top level. Its
  journal, `metadata/smart-folder-journal.json`, has no place for a folder and rejects unknown
  fields.
- `organizeFavorites` with the `move` action already moves a Smart Folder into a folder. The edit
  form uses it when **Favorite destination** changes.

## Development style

**Agentic** is recommended. The menu item and dialog follow ones that exist, and tests can show
where the Smart Folder is created.

## Requirements

- The context menu of every folder in Favorites, at any depth, offers **New Smart Folder…** directly
  after **New Folder…**. Its test ID is `add-smart-folder`. No other row's menu offers it.
- It is disabled whenever **New Folder…** is.
- It opens the same **Create Smart Folder** dialog as the add menu does.
- The new Smart Folder is in the folder whose menu was used, and only there.
- If that folder is collapsed, it expands once the Smart Folder is created, as it does when a
  favorite is moved into it.
- **Cancel** creates nothing, leaves a collapsed folder collapsed, and returns focus to the
  folder's row.
- The add menu and the menu of the Favorites header still create at the top level, including
  after the dialog was opened from a folder and canceled.
- Create the Smart Folder, then move it with the existing `move` action. Do not change the
  journal or any other library file format.
- If the Smart Folder is created but cannot be moved, it stays at the top level. The dialog closes,
  so that a second try cannot create another, and Xaga reports that the Smart Folder was
  created but could not be put in the folder.
- If the Smart Folder cannot be created, the dialog stays open with what the user entered, as it
  does now.

Update these documents:

- `docs/user_guide.md`: “Save criteria as a Smart Folder” says how to create one in a folder.
- `docs/architecture/library/favorites.md`: the list of items in a group's context menu, and how a
  Smart Folder created from it reaches the group.
- `docs/development/browser_tests.md`: what the new browser tests cover.

## Tests

`folder-menu-smart-folder.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- The menu of a folder offers **New Smart Folder…** directly after **New Folder…**.
- It creates the Smart Folder in that folder, for a folder at the top level and for a nested one.
- A collapsed folder expands to show its new Smart Folder.
- **Cancel** creates nothing, leaves the folder collapsed, and returns focus to its row. The next
  Smart Folder from the add menu is at the top level.

These pass today and must keep passing:

- The add menu creates a Smart Folder at the top level.
- The menu of a folder still creates a folder in it.
- The menu of a Smart Folder does not offer **New Smart Folder…**.

The script does not cover the following. Add component tests for them with the implementation:

- The Smart Folder is created but cannot be moved.
- The Smart Folder cannot be created.

## Out of scope

- Expanding a collapsed folder when **New Folder…** creates a folder in it. It does not expand today.
- Showing or choosing the destination in the **Create Smart Folder** dialog.

## References

- [Smart Folder favorites](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#smart-folder-favorites-024)
- [Nested groups](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#nested-groups-015)
- `src/components/sidebar/FavoriteTree.tsx`
- `src/components/dialogs/SmartFolderDialog.tsx`
- `src/providers/SmartFoldersContext.ts`
- `src/providers/SmartFoldersProvider.tsx`
- `src/components/dialogs/FavoriteDestination.tsx` (`useFavoriteSelection` and `favoriteSaveError`)
- `crates/xaga-core/src/smart_folders.rs`
