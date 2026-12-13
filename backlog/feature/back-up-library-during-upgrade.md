# Back up the library during an upgrade

## Summary

When the user sees the upgrade dialog box, one more button is available in the
dialog. The button backs up the library and upgrades it.

### Evidence and examples

Checked against Xaga revision `994bb1225b1aca0cebaa4bf9d5fdaa337d7cd948`.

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
- The upgrade button is also shown for `pending_upgrade`, a library whose earlier
  upgrade failed or was interrupted (`LibraryStatus::can_upgrade`,
  `crates/xaga-core/src/library/status.rs:69–77`). Starting a backup in that
  state is not a concern, because the library's recorded version does not change
  until the upgrade completes:
  - `begin_upgrade` writes the pending target and keeps the previous
    `format_version` (`crates/xaga-core/src/library/manifest.rs:305–307`). A
    retry with the same target does not rewrite the manifest (`:316–318`), and
    only `complete` replaces `format_version` with the target (`:330–340`).
  - `upgrade_library` reads that `format_version` as the source version and
    applies the conversions that version still needs
    (`crates/xaga-core/src/library/upgrade.rs:575–582`), so a retry resumes from
    the original version.
  - The archive name therefore carries the same version in a first attempt and
    in a retry. See also `docs/library_upgrade.md`, Failure and retry.

## Requirements

- The upgrade dialog has one more button.
- The button backs up the library and upgrades it.
- The button label is **Backup and Upgrade**.
- The backup is a compressed archive (`.tgz`) at the same level as the library
  directory. For the library directory `/Users/foo/Documents/MyLibrary` at
  library version `0.123`, the archive is
  `/Users/foo/Documents/MyLibrary-0.123-<ts>.tgz`, where `<ts>` is `yyyymmdd_hhmmss`.
- The version in the archive name is the library version in the library
  metadata before the upgrade. If the library has no version, the archive is
  named `MyLibrary-<ts>.tgz`.
- The archive excludes `.xaga`.
- The archive is written to `<name>-<version>-<ts>.tgz.wip` and renamed to
  `<name>-<version>-<ts>.tgz` when it is complete. A file with the `.tgz`
  extension is always a complete backup.
- The archive code implements the same publish mechanism as the existing atomic
  writers (fsync the file, rename, fsync the parent directory) separately,
  rather than sharing a function with them. This is the user's decision. The
  existing implementations are `write_atomic_bytes`
  (`crates/xaga-core/src/fs.rs:112`), `replace_dir_atomic`
  (`crates/xaga-core/src/fs.rs:174`), and `write_atomic`
  (`crates/xaga-core/src/library/upgrade.rs:331`).
- The dialog copy states that index files are not backed up.
- If the backup fails, the library is not upgraded.
- Adding dependencies and changing how existing dependencies are declared is
  permitted for this story, for example adding `tar` and moving `flate2` from
  `[dev-dependencies]` to `[dependencies]` in `crates/xaga-core/Cargo.toml`.

## Out of scope

- Cleanup of a leftover `<name>-<version>-<ts>.tgz.wip` file. After a crash no
  process can remove it, and this story does not add cleanup for it.

## References

- `src/components/sidebar/LibraryUpgradeControl.tsx`
- `src-tauri/src/commands/library.rs`
- `src/platform/Platform.ts`
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
