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

- Land the fix in [Xaga PR #121](https://github.com/reedable/xaga/pull/121).

## References

- [Production menu](../../xaga/src-tauri/src/menus.rs)
- [Library menu updater](../../xaga/src-tauri/src/library_menu.rs)
- [Native library menu test](../../xaga/src-tauri/tests/library_menu.rs)
