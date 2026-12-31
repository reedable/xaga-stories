# Open the default library on a first launch

## Summary

On a first launch in a new account, Xaga cannot open its own default library. It installs the
EasyPrivacy files in the default library's directory before it opens the library, then refuses the
directory because it is not empty. Open the default library on a first launch, and in accounts where
an earlier launch was already refused.

### Evidence and examples

- `initialize` in `src-tauri/src/startup.rs` calls `install_easyprivacy_at_startup` and then
  `library_writer_for_startup`. Both use `xaga_core::fs::data_root()` when no library is configured.
- The installation leaves `settings.json`, which is also the account lock, `easyprivacy.txt` and
  `easyprivacy.json`. `library::open` in `crates/xaga-core/src/library.rs` initializes a directory
  only when it holds nothing but the library lock.
- The library's status is then `Unversioned` with `open_blocked` set. For that status,
  `LibraryUpgradeControl.tsx` shows "Library cannot open." with "Xaga cannot open this library
  because its version is unknown." Its only button is **Quit**. Xaga also disables the File menu.
- The files stay, so every later launch is refused too.
- In a debug build started with an empty home folder, the library was not writable, and Xaga refused
  the page's `receive_html` call, so an article could not load.
- The order of these steps is the same in v0.37.1. The released app was not run.
- The existing test `first_launch_initializes_a_missing_default_library` passes because it does not
  install EasyPrivacy first.

## Development style

**Agentic** is recommended. The scripts show whether the library opens, and nothing in the interface
changes.

## Requirements

- With EasyPrivacy enabled, which is the default, a first launch creates the default library and opens
  it for writing.
- A default directory that holds only Xaga's account files also opens as a new library. This repairs
  accounts where an earlier launch was refused. The account files keep their contents.
- A directory with any other content and no library version is still refused and left unchanged.
- EasyPrivacy is still installed before the first article can load.
- `docs/architecture/library/library_version.md` and
  `docs/architecture/runtime/single_writer_library_lock.md` state which files a new library's
  directory may already hold.

## Tests

`startup_first_launch_tests.rs` goes to `src-tauri/src/`. Declare it in `startup.rs`:

```rust
#[cfg(test)]
#[path = "startup_first_launch_tests.rs"]
mod first_launch_tests;
```

These fail until the story is implemented:

- A first launch opens a writable default library.
- An account that was refused before opens a writable default library and keeps its account files.

This passes today and must keep passing:

- A default directory with unversioned content is still refused, and the content is unchanged.

At `91128647`, the first two failed because the library was blocked as `Unversioned`, and the third
passed. All three passed in a trial that let `library::open` ignore the three account files. The trial
shows that the tests can pass. It does not settle how to make the change.

The scripts do not cover the running app. Start a build with an empty home folder, and check that the
main window opens without the "Library cannot open." dialog and that an article can be saved.

## Out of scope

- Moving the account files or the default library to another directory.
- Adding other choices to the "Library cannot open." dialog.

## References

- `src-tauri/src/startup.rs`
- `src-tauri/src/settings.rs`
- `crates/xaga-core/src/library.rs`
- [Library version](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_version.md)
- [Single-writer account lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_account_lock.md)
- [Single-writer library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
