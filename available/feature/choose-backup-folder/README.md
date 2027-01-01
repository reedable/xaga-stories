# Ask where to keep the backup

## Summary

**Backup and Upgrade** always saves the backup beside the library folder. Ask the user where to keep
it instead. On iOS, Xaga may not have permission to write beside the library.

## Development style

**Agentic.** The requirements settle the behavior, and tests can show it.

## Requirements

- **Backup and Upgrade** opens a folder picker before it starts. On macOS, the picker starts in the
  folder that holds the library.
- Rust opens the folder picker, so the interface never supplies a path.
- Xaga saves the backup in the chosen folder, with the same name and contents as today.
- Canceling the picker starts neither the backup nor the upgrade.
- Xaga refuses a folder inside the library, and asks again.
- Test that the backup goes to the chosen folder, and that a folder inside the library is refused.
- Update the library upgrade instructions and the User Guide.

## Out of scope

- Remembering the chosen folder.
- The iOS app.

## References

- `crates/xaga-core/src/library/backup.rs`
- `src-tauri/src/commands/library.rs`
- [Upgrading a library](https://github.com/reedable/xaga/blob/main/docs/library_upgrade.md)
