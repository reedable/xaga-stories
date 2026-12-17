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
- While an upgrade runs, the dialog shows its progress as text in a
  `<div role="status">`: a phase message ("Preparing library upgrade…",
  "Converting library and reconciling cache…", "Finishing conversion and cache
  reconciliation…"), a line of counts, and "Keep Xaga open until the upgrade
  finishes." (`LibraryUpgradeControl.tsx:275–287`). The dialog title is
  "Upgrading library" (`:256`). The file does not use `CircularProgress` or
  `LinearProgress`. `LibraryUpgrade` carries
  `phase: "preparing" | "converting" | "finishing"` for the running state
  (`src/platform/Platform.ts:109–128`).
- `close()` returns while the dialog is busy (`busy` at `:182`, `close` at
  `:186–187`), so the user cannot close the dialog while an upgrade runs.
- A failed upgrade shows an error alert in the dialog (`:314`).
- Current behavior for libraries older than 0.17 or without a version: they are
  upgradable. `upgrade_required` is true for a version below 0.17, no version,
  and unreadable or conflicting metadata
  (`crates/xaga-core/src/library/layout.rs:5–16`). Status reports `Unversioned`
  and `Older` and offers **Upgrade** (`status.rs:58–59`, `:69–77`). The layout
  conversion runs for a source version below 0.17 (`upgrade.rs:594–595`). The
  dialog shows **Upgrade**, **Choose another Library**, and **Quit**
  (`LibraryUpgradeControl.tsx:345–368`). This story changes that behavior (see
  Requirements).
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
  - Upgrading a library that an earlier attempt partly upgraded is the normal
    retry path, not an error case. Status `PendingUpgrade` offers **Upgrade**
    (`crates/xaga-core/src/library/status.rs:50–53`, `:69–77`).
    `docs/library_upgrade.md`, Failure and retry, says a retry applies the same
    conversions and keeps work already done, and adds "The same is true after
    an interruption." `docs/development/library_upgrade_verification.md` lists
    automated coverage of interrupted checkpoints, mixed-file failures, and
    retries.
  - A backup made on a retry contains whatever the earlier attempt already
    converted, and it is accepted as is (user decision). Restoring it gives a
    library with the same pending marker and original version, which Xaga
    upgrades the same way (`manifest.rs:305–307`, `:316–318`).
  - Each backup has its own `<ts>`, so a retry's archive does not replace an
    earlier archive, and the user can tell the archives apart by `<ts>`.

## Requirements

- The upgrade dialog has one more button.
- The button backs up the library and upgrades it.
- The button label is **Backup and Upgrade**.
- The backup is a compressed archive (`.tgz`) at the same level as the library
  directory. For the library directory `/Users/foo/Documents/MyLibrary` at
  library version `0.123`, the archive is
  `/Users/foo/Documents/MyLibrary-0.123-<ts>.tgz`, where `<ts>` is
  `yyyymmdd_hhmmss` in local time.
- The version in the archive name is the library version in the library
  metadata before the upgrade.
- This story changes the current behavior for old and unversioned libraries
  (see Evidence and examples). Xaga no longer supports library version 0.17 or
  earlier and offers no upgrade for it. If the library version cannot be
  determined, Xaga refuses to open the library. In both cases the only action
  the user has is to close the app.
- The archive excludes `.xaga`.
- The archive expands into a single folder named `<name>-<version>-<ts>/`.
- The backup does not follow symlinks, ignores special files, and silently
  skips unreadable files.
- The backup runs while the library write lock is held, before any conversion
  starts.
- If the archive's `.tgz` name already exists, the backup fails and the dialog
  shows an error. If the archive cannot be written, for example because the
  parent directory is not writable, the backup fails and the dialog shows an
  error.
- The archive is written to `<name>-<version>-<ts>.tgz.wip` and renamed to
  `<name>-<version>-<ts>.tgz` when writing the archive has finished. A file
  with the `.tgz` extension has been completely written.
- The archive code implements the same publish mechanism as the existing atomic
  writers (fsync the file, rename, fsync the parent directory) separately,
  rather than sharing a function with them. This is the user's decision. The
  existing implementations are `write_atomic_bytes`
  (`crates/xaga-core/src/fs.rs:112`), `replace_dir_atomic`
  (`crates/xaga-core/src/fs.rs:174`), and `write_atomic`
  (`crates/xaga-core/src/library/upgrade.rs:331`).
- The process must not remove a leftover `<name>-<version>-<ts>.tgz.wip` file,
  whether the backup failed or the process crashed. It does not clean up that
  file.
- While the backup runs, the dialog follows the existing upgrade progress
  pattern: a status message in the same `role="status"` area. The copy says the
  library is being backed up. No new progress pattern is introduced.
- If the backup fails and the process is still running, the dialog shows an
  error message and the user can retry.
- After a failed backup the user can choose any button the dialog offers.
- The dialog copy states that index files are not backed up.
- The documentation that describes the old upgrade behavior is updated in the
  same change to describe the new behavior, including `docs/library_upgrade.md`,
  `docs/user_guide.md`, `docs/architecture/library/library_version.md`,
  `docs/architecture/library/library_layout.md`,
  `docs/development/library_upgrade_verification.md`, and
  `docs/training/lessons.js`.
- If the backup fails, the library is not upgraded.
- Adding dependencies and changing how existing dependencies are declared is
  permitted for this story, for example adding `tar` and moving `flate2` from
  `[dev-dependencies]` to `[dependencies]` in `crates/xaga-core/Cargo.toml`.

## Remaining work

### Verification handoff

Run the desktop smoke test on macOS in a logged-in test account with a working
Xaga development environment. Fetch Xaga's
`origin/feature/back-up-library-during-upgrade` and check out
`4742856d64268d285aaa683e1f6199dd1534acc9`. Run `npm ci` and launch with
`npm run dev`. Use disposable library copies. While Xaga is closed, set
`library` in the test account's
`~/Library/Application Support/xaga/settings.json` to the absolute path of
the copy for each run.

1. Open a supported older library with saved articles, reading state, tags,
   pins, and an index. Choose **Backup and Upgrade**. Confirm the backup status
   precedes conversion and the app reopens the upgraded copy. Use `tar -tzf`
   on the sibling archive to confirm it has one top-level folder named with the
   original version and local timestamp, contains the saved files, and excludes
   `.xaga`. Extract it to a disposable location and confirm the manifest still
   has the previous version. Check the reopened library retains the saved state.
2. Open a fresh supported copy whose parent directory is writable only after
   restoring its owner write permission. Before restoring it, choose
   **Backup and Upgrade**. Verify the error leaves the source version and pending
   target unchanged, and that the backup, regular upgrade, and read-only choices
   are available. Restore the permission and retry the backup successfully.
3. Open a version 0.17 library, then a nonempty library without version metadata.
   Verify each dialog offers only **Quit**, rejects Escape and backdrop dismissal,
   and keeps browsing and library switching unavailable.
4. Complete the remaining appearance, lock-contention, newer-version, and
   model-independence checks in Xaga’s
   [desktop smoke procedure](https://github.com/reedable/xaga/blob/4742856d64268d285aaa683e1f6199dd1534acc9/docs/development/library_upgrade_verification.md).

Record the commit, macOS version, pass or fail for each step, the archive listing,
the manifest versions before and after, and the visible result of any failure.

## References

- `src/components/sidebar/LibraryUpgradeControl.tsx`
- `src-tauri/src/commands/library.rs`
- `src/platform/Platform.ts`
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
