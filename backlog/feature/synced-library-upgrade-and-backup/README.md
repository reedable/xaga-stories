# Back up and upgrade a library that iCloud syncs

## Summary

iCloud can remove a file's contents from a device and leave a placeholder until the file is needed.
Backup and upgrade both need nearly every file in a library. Make sure that neither runs on a
library whose files are not all on the device, and that no other device changes the library while
it is upgraded.

This matters once Xaga supports libraries in iCloud Drive or an iCloud container. Xaga does not
detect placeholders today, so a user who already keeps a library in iCloud Drive on a Mac may also
be affected.

### Evidence and examples

Found in Xaga at `566a9804` by reading the code. Nothing was tested with a folder in iCloud.

- **Backup leaves out files that it cannot read, and still succeeds.** In `library/backup.rs`,
  `append_directory` continues when a file cannot be opened, and `copy_readable_file` returns
  `false` when a read fails. The [upgrade guide](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md#upgrade-in-xaga)
  documents this, but the result does not report which files were left out.
- **The upgrade continues after that backup.** With **Backup and Upgrade**, conversion starts when
  `backup_library` returns without an error. If a placeholder cannot be downloaded, for example
  when the Mac is offline, the backup could lack articles that the user believes are saved in it.
- **The write lock covers one device.** It is an advisory file lock, so it cannot stop another
  device from changing the library during an upgrade. The upgrade guide warns that retrying an
  interrupted upgrade to 0.37 can overwrite edits made in the meantime.
- **Devices can run different versions of Xaga.** A library that one device upgrades becomes
  read-only on a device with an older version.

## Development style

**Agentic.** Tests can show that an incomplete library is refused and that a backup is complete,
once the open decisions are made.

## Sequencing

1. [Separate a library's location from its files](../../../available/feature/library-location/README.md)
   lets Xaga tell what kind of location a library has. It leaves backup and upgrade as they are.
2. Support for opening a library in iCloud, which has no story yet.
3. This story. It must land before Xaga offers to upgrade a library in iCloud.

## Requirements

- Before a backup or upgrade of a library in iCloud, every file that it needs is on the device. If
  one cannot be downloaded, Xaga changes nothing and says what is missing.
- Xaga shows the progress of the download, and the user can cancel it.
- Xaga checks that the device has room for the library, and for the archive when it makes one,
  before it starts.
- A file that iCloud removes from the device after the check cannot be left out of a backup or
  skipped by an upgrade without a report.
- A backup that leaves out a library file is not reported as complete, and **Backup and Upgrade**
  does not continue after one without the user's decision.
- Changes that arrive from another device during an upgrade are not overwritten silently.
- A library in an ordinary folder is backed up and upgraded as it is today, except for a change that
  the user approves under [Open decisions](#open-decisions).

## Open decisions

- **How do backup and upgrade get the files?**
  - _Download the whole library first, then run the current code._ The code that rewrites the
    library stays as it is. The device needs room for everything, and files could be removed again
    before they are used.
  - _Send their file access through the shared functions in `fs.rs`_, which would download each file
    as it is needed. This needs less room, but changes the code that rewrites the library, and a
    lost connection can interrupt an upgrade partway.
- **Should backup report the files it leaves out for every library?** Doing so for ordinary folders
  could be a separate `bugfix/` story that does not wait for iCloud.
- **Which devices can upgrade a library in iCloud?** Allowing only a Mac is simpler, but leaves the
  library read-only on an iPhone or iPad with a newer version until the Mac upgrades it.
- **How does Xaga learn that no other device is using the library?** The choices include asking the
  user to close Xaga elsewhere, and a record in the library that other devices respect. iCloud can
  deliver such a record late.

## Out of scope

- Where a backup is kept. See [Ask where to keep the backup](../../../available/feature/choose-backup-folder/README.md).
- Opening a library in iCloud, and everyday reading and writing there.
- Merging edits that two devices made to the same file.

## Remaining work

- Put a library in iCloud Drive on a Mac, remove some downloads, and record what backup and upgrade
  do online and offline.
- Script the story's tests after the decisions.

## References

- `crates/xaga-core/src/library/backup.rs`
- `crates/xaga-core/src/library/upgrade.rs`
- `crates/xaga-core/src/library/upgrade/user_text.rs`
- `src-tauri/src/commands/library.rs`
- [Library version metadata](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [Single-writer library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
