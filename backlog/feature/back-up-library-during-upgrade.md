# Back up the library during an upgrade

## Summary

When the user sees the upgrade dialog box, one more button is available in the
dialog. The button backs up the library and upgrades it.

### Evidence and examples

Checked against Xaga revision `d6ef638f75f956ccef818ce8689ff69076827705`.

- The dialog is `src/components/sidebar/LibraryUpgradeControl.tsx`.
- The dialog shows the upgrade button when the read-only cause is `older`,
  `unversioned`, or `pending_upgrade` (`:178–179`, `:401–413`). The button reads
  **Upgrade**, or **Retry Library Upgrade** after a failed upgrade, and calls
  `start` (`:159`), which calls `platform.startLibraryUpgrade(status.path)` (`:165`).
- When `layoutUpgradeRequired` is true (`mandatory`, `:181`), the dialog also
  shows **Choose another Library** and **Quit** (`:345–368`). Otherwise it shows
  **Continue read-only** (`:369–377`).
- The dialog text says: "Back up the entire library folder and close other Xaga
  windows before upgrading. To undo the upgrade, you must restore that backup."
  (`:308–310`).
- `start_library_upgrade` is at `src-tauri/src/commands/library.rs:324`. It takes
  a `path` argument.
- `Platform` declares `startLibraryUpgrade(path: string)` and
  `openFileDialog(directory: boolean, multiple?: boolean)`
  (`src/platform/Platform.ts:153–166`).

## Requirements

- The upgrade dialog has one more button.
- The button backs up the library and upgrades it.
- The backup is a compressed archive (`.tgz`) at the same level as the library
  directory. For the library directory `/Users/foo/Documents/MyLibrary` at
  library version `0.123`, the archive is
  `/Users/foo/Documents/MyLibrary-0.123-<ts>.tgz`.
- The version in the archive name is the library version in the library
  metadata before the upgrade. If the library has no version, the archive is
  named `MyLibrary-<ts>.tgz`.
- The archive excludes `.xaga`.
- The dialog copy states that index files are not backed up.
- If the backup fails, the library is not upgraded.
- Adding dependencies and changing how existing dependencies are declared is
  permitted for this story, for example adding `tar` and moving `flate2` from
  `[dev-dependencies]` to `[dependencies]` in `crates/xaga-core/Cargo.toml`.

## References

- `src/components/sidebar/LibraryUpgradeControl.tsx`
- `src-tauri/src/commands/library.rs`
- `src/platform/Platform.ts`
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
