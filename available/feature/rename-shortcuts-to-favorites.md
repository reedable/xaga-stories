# Rename shortcuts and pins to favorites

## Summary

Use **favorite** for an item saved in **Favorites**. The interface mostly says
Favorites already, but the code, documentation, some messages, and the library
file still call the same feature shortcuts or pins. Rename them all, including
the library file.

### Evidence and examples

Read in the code at Xaga `92daf7b2` (2026-12-25). The app was not run.

- `crates/xaga-core/src/pins.rs` holds the ordered items and folders shown in
  Favorites, saved in `metadata/pins.yaml` under a `pins` key.
- Two messages in that file still use the old word: “Couldn't read or save
  Shortcuts.” and “This shortcut folder is no longer available. Choose another
  location.”
- Commands and events use both old words, such as `set_feed_pinned`, `list_pins`,
  `organize_pins`, `set_shortcuts_menu`, `pin:changed`, and `menu:shortcut`.
- The semantic vocabulary does not define favorite, shortcut, or pin.
- `shortcutId`, `SHORTCUTS`, and the `Shortcut` type mean the built-in All Items and
  Trash views. Those views used to be in Favorites and no longer are.

## Requirements

- The semantic vocabulary defines **favorite**, **Favorites**, and **favorite
  folder**, and keeps **shortcut** for keyboard shortcuts.
- Labels, menus, dialogs, accessibility names, and messages use the new terms.
- Code, tests, commands, events, and error codes that mean Favorites use
  **favorite**, not shortcut or pin. `pins.rs` becomes `favorites.rs`.
- The library file is `metadata/favorites.yaml` with a `favorites` key. The format of
  its entries is otherwise unchanged.
- Upgrading a library moves its favorites to the new file and keeps every item,
  folder, target, and their order. An interrupted upgrade can be resumed without
  losing favorites. A library without `pins.yaml` upgrades with no favorites.
- Xaga's minor version increases, because the library storage model changes.
- In a library created before the rename, favorites and folders appear in order, open
  their original targets, and can be added, moved, and removed. This is checked in
  the sidebar, the responsive navigation, and the native menu.
- The User Guide, training, and architecture and development documentation use the
  new terms, and `pins.md` is renamed. Screenshots that show an old name are replaced.

## Out of scope

- Renaming `shortcutId`, `SHORTCUTS`, the `Shortcut` type, and other names for the
  All Items and Trash views. See
  [Name the built-in views](../../backlog/feature/name-built-in-views.md).
- Changing how Favorites behaves.

## References

- [Xaga semantic vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
- [Favorites store code](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/pins.rs)
- [Favorites store documentation](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md)
- [Library versions and upgrades](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [Native menu](https://github.com/reedable/xaga/blob/main/src-tauri/src/shortcuts_menu.rs)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
