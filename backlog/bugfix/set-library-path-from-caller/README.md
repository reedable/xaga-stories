# Settle how `set_library` receives its path

## Summary

The `set_library` command accepts any path from the JavaScript that calls it. The security
documentation says that no command does this. Decide which is right, and make the code and the
documentation agree.

A script that ran in the main window could use the command to create a directory anywhere the
user can write and to make it the library. `create_article` could then write text of the
script's choice inside it, under filenames that Rust chooses. See
[Prompt injection in saved content](../prompt-injection-in-saved-content.md) for how a script
could get there.

### Evidence and examples

- `docs/architecture/security/command_surface.md` says: "Xaga's invoke surface accepts no
  user-selected disk paths."
- `set_library` in `src-tauri/src/commands/library.rs` takes `path: String`, calls
  `create_dir_all` on it, saves it as the library and restarts Xaga. It does not check that the
  user chose the path.
- `SettingsProvider.tsx` opens the file dialog from JavaScript and passes the result to
  `setLibrary`.
- Feed and bookmark import and export open their dialogs in Rust, so JavaScript never supplies
  a path. `start_library_upgrade` takes a path only to compare it with the selected library.
- The main, Settings and Error Console windows can call `set_library`. Loader windows cannot.

This was found by reading the code. No attack was run.

## Development style

**Agentic.** Tests can show who chooses the path, once the decision below is made.

## Requirements

- The code and `command_surface.md` agree on how a library path is chosen.

## Open decision

Who should choose the path?

- **Rust opens the dialog.** JavaScript asks to switch libraries and never supplies a path, as
  with import and export. This matches the documentation. It changes the command and the
  Settings flow.
- **JavaScript keeps supplying the path.** This needs no change to the code. The documentation
  must record the exception and its risk.

## Remaining work

- Script the story's tests after the decision.
