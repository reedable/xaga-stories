# Let the user switch library when the current one is missing

## Summary

When Xaga starts and its library folder is gone, the user cannot choose another library. Xaga opens
in read-only mode, still tied to the old location, and does not save a new one. The user must
recreate the old folder to get out.

### Evidence and examples

The user hit this on 2027-01-01 with Xaga 0.37.2:

1. The library was at `~/Documents/x2a`, and Xaga was closed.
2. The user moved the folder to `~/Development/x2a`, then opened Xaga.
3. Xaga looked in the old location, opened in read-only mode, and could not switch.
4. The user created an empty `~/Documents/x2a`. Switching then worked.

Found by reading the code at `e957005b`:

- A missing folder has no version, so `LibraryStatus::read` reports `open_blocked`. The same state
  covers unreadable or unsupported libraries.
- In that state, `is_library_open_gate_allowed` in `src-tauri/src/commands/mod.rs` refuses
  `set_library`, before the new path is saved. A test there requires the refusal.
- `disable_when_library_cannot_open` in `src-tauri/src/desktop/library_menu.rs` disables the whole
  File menu, including Open Library.
- The startup message in `LibraryUpgradeControl.tsx` says that the library's "version is unknown"
  and offers only Quit. Settings still shows Switch Library, which fails.

## Development style

**Agentic.** Tests can show that the user can switch, and the requirements settle what the message
offers.

## Requirements

- When the current library cannot open, the user can switch to another from the startup message,
  Settings, and the File menu. Xaga saves the choice and restarts with it, as it does today.
- When the folder is missing, the message says that the library was not found, and shows the path
  where Xaga looked. It no longer says that the version is unknown.
- The message offers Switch Library and Quit. Canceling the folder picker returns to the message.
- Xaga does not create the missing folder, and does not change the saved location until the user
  chooses another.
- Every other library command stays refused in this state.

## Tests

`tests/LibraryUpgradeControl.test.tsx` goes in `src/components/sidebar/`.
`tests/library_open_gate_tests.rs` replaces the body of the module of that name in
`src-tauri/src/commands/mod.rs`, because the current test requires the bug.

New behavior, which fails today:

- The startup message offers Switch Library, and it starts the switch.
- The startup message shows the missing folder's path.
- The command gate accepts `set_library` when the library cannot open.

Protection, which passes today:

- The startup message offers Quit, and does not offer a read-only start.
- The command gate refuses the other library commands.

Not covered by the scripts: the message's wording for a missing folder, the File menu, canceling the
picker, and the whole path from a missing folder to the restarted app.

## Out of scope

- Finding the moved folder automatically.
- Choosing whether Rust or JavaScript opens the folder picker. See
  [Settle how `set_library` receives its path](../../../backlog/bugfix/set-library-path-from-caller/README.md).

## References

- [Library version manifest](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md#library-version-manifest)
- [Command surface](https://github.com/reedable/xaga/blob/main/docs/architecture/security/command_surface.md)
