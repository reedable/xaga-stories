# Navigate history with Command-[ and Command-]

## Summary

On macOS, use Command-[ to go Back and Command-] to go Forward in the main
Xaga window. The toolbar already provides both actions. The native History
menu currently contains only Clear Website Data.

## Requirements

- Add **Back** and **Forward** to the native **History** menu and display
  Command-[ and Command-] beside them, respectively.
- Invoking a shortcut or its menu command in the main window navigates one
  step in the same direction as the corresponding toolbar button. Use saved
  reading history when enabled and the existing session history when disabled.
- Menu availability matches the corresponding toolbar button in the main
  window. Invoking an unavailable direction or pressing either shortcut in an
  auxiliary Xaga window leaves the main window's navigation position unchanged.
- Verify on macOS with recording enabled and disabled. Open three articles
  in sequence and use the shortcuts to move backward and forward. Compare the
  restored selections and endpoint behavior with the toolbar. Also verify both
  menu commands and confirm that pressing the shortcuts with Settings focused
  leaves the main window on the same article.

## Compliance

Verify that VoiceOver identifies the History menu commands and their shortcuts
and announces when a direction is unavailable.

## References

- [Toolbar navigation controls](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [Navigation and availability](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [Native History menu](https://github.com/reedable/xaga/blob/main/src-tauri/src/menus.rs)
- [User Guide history behavior](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#revisit-articles-with-history)
- [Accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
