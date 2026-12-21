# Close the focused window with Command-W

## Summary

On macOS, support Command-W for closing the focused Xaga window. Xaga builds
its own application menu, which currently has no Close Window command.

## Requirements

- Provide a native **File → Close Window** command that displays Command-W.
  Selecting the command or pressing Command-W requests a close on the focused
  Xaga window. With no focused closable Xaga window, the command has no effect.
- Follow the same close behavior as the focused window's title-bar close
  button. The main window runs its normal library shutdown. Settings saves
  pending changes and stays open when saving prevents closure. The visible
  article loader follows its existing capture-on-close behavior when applicable.
- Verify on a macOS desktop. With the main window open, focus Settings and
  press Command-W with a pending change. Confirm the change persists on
  reopening. Verify that a save failure keeps Settings open. Focus the Error
  console and use **File → Close Window**. Confirm the main window stays open
  after each auxiliary close. Verify Command-W in a visible article loader and
  confirm that it follows the title-bar close behavior. Finally, focus the
  main window, press Command-W, and verify that Xaga shuts down and the library
  can be reopened.

## Compliance

Verify that Close Window and its shortcut are discoverable in the macOS menu
with VoiceOver and that the focused window can be closed using the keyboard.

## References

- [Native menu](https://github.com/reedable/xaga/blob/main/src-tauri/src/menus.rs)
- [Main-window shutdown](https://github.com/reedable/xaga/blob/main/src-tauri/src/shutdown.rs)
- [Settings save on close](https://github.com/reedable/xaga/blob/main/src/components/settings/SettingsSaveProvider.tsx)
- [Article loader close handling](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [Native shutdown verification](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#native-shutdown-verification)
- [Accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
