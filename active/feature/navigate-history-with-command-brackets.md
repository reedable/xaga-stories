# Navigate history with Command-[ and Command-]

## Summary

On macOS, use Command-[ to go Back and Command-] to go Forward in the main
Xaga window and in a visible article loader. The main toolbar already provides
both actions. The native History menu currently contains only Clear Website Data.

## Requirements

- Add **Back** and **Forward** to the native **History** menu and display
  Command-[ and Command-] beside them, respectively.
- In the main window, each shortcut and menu command moves one step through
  the same history as the corresponding toolbar button. Use saved reading
  history when enabled and session history when disabled.
- In a visible article loader, each shortcut and menu command moves one step
  through that loader's web navigation history. Keep the main window and any
  other loader at their current positions.
- Enable each command when the focused window can navigate in that direction.
  At either end of the history or with another window such as Settings focused,
  an unavailable command leaves all navigation positions unchanged.
- Verify on macOS with reading history recording enabled and disabled. Open
  three articles in the main window and compare shortcut and menu navigation
  with the toolbar, including at both endpoints.
- In a visible article loader, follow same-window links through three pages.
  Use the shortcuts and menu commands to move back and forward, check both
  endpoints, and confirm that the main window's selection stays in place.
  Return focus to the main window and confirm its shortcuts use its own history.

## Compliance

Verify that VoiceOver identifies the History menu commands and their shortcuts
and announces when a direction is unavailable.

## References

- [Toolbar navigation controls](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [Navigation and availability](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [Article loader webview](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [Native History menu](https://github.com/reedable/xaga/blob/main/src-tauri/src/menus.rs)
- [User Guide history behavior](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#revisit-articles-with-history)
- [Accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
