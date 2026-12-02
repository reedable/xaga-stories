# Enable File menu imports in a writable library

## Summary

The macOS File menu leaves **Import Bookmarks…** and **Import Feeds From OPML…**
disabled when Xaga opens a writable library.

### Evidence and examples

Reproduced on macOS at Xaga commit `a7c65c0883c8975c624a5968abaccbbbeb99b921`
with an isolated settings directory and a disposable library with a current
format manifest and one annotated article. Start Xaga with that library and
open the **File** menu. The Xaga process held the library's write lock.
Both imports appeared disabled in the accessibility tree, while **Export
Bookmarks…** was enabled. Clicking **Import Bookmarks…** opened no chooser.
Both imports remained disabled after relaunch with the search model installed
and the library index initialized.

## Requirements

- Enable both import menu controls in a writable library. Selecting either
  control opens its native file chooser.
- Disable both import controls in a read-only library. Keep both export
  controls and **Open Library** available in both modes.

## Remaining work

- Update the import controls in the File submenu. The production menu nests
  both controls under File. The library menu updater looks up the control IDs
  on the top-level menu, where Tauri searches only direct children.
- Exercise the production menu hierarchy in the native library-menu test.
  Verify both import controls in a writable and read-only desktop session.

## References

- [Production menu](../../xaga/src-tauri/src/menus.rs)
- [Library menu updater](../../xaga/src-tauri/src/library_menu.rs)
- [Native library menu test](../../xaga/src-tauri/tests/library_menu.rs)
- [Bookmark import verification](../active/test__bookmark-imports.md)
