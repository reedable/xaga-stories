# Separate desktop code from shared app code

## Summary

One app crate, `src-tauri`, will build Xaga for macOS and iOS. Before iOS is added, move the
desktop-only code and the WebKit code into their own folders. macOS stays the only target, and
nothing changes for the user.

```text
src-tauri/
├── tauri.conf.json          settings that every platform shares
├── tauri.macos.conf.json    window, macOS bundle, and DMG settings
└── src/
    ├── lib.rs               shared setup, which calls desktop setup
    ├── commands/            shared
    ├── desktop/             menus, windows, and relaunching
    └── webkit/              WebKit code that iOS can share
```

## Development style

**Agentic.** The existing tests can show that macOS behaves as before.

## Requirements

- `desktop/` holds the menus, full screen, window address, Error Console window, window state, signal
  handling, and relaunching. Split a file where only part of it is desktop code, such as
  `shutdown.rs` and `commands/library.rs`.
- `webkit/` holds the modules that use WebKit without AppKit: `article_loader_bridge`,
  `loader_rule_store`, `loader_image_policy`, `webview_policy`, `website_data`, and
  `model_download_native`.
- Only `desktop/` uses AppKit. This includes the system accent color, now in `commands/settings.rs`.
- The app's setup registers desktop plugins, menus, and handlers through one call into `desktop/`.
- `tauri.macos.conf.json` holds the macOS settings. Tauri replaces whole lists when it merges the two
  files, so move each list complete. The version, identifier, and content security policy stay in
  `tauri.conf.json`, where scripts and tests read them.
- The merged macOS configuration is the same as before the change.
- Update the native tests that include source files by path, and the documents that name moved files.
- Add the folders and the AppKit rule to
  [Layer Ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md).

## Out of scope

- Building for iOS: the Xcode project, iOS settings, and iOS conditions in the code.
- Changing what any moved code does.
- `xaga-core`, `xaga-cli`, and the React interface.

## References

- `src-tauri/src/lib.rs`
- `src-tauri/Cargo.toml`
- `src-tauri/tauri.conf.json`
- `src-tauri/tests/`
- `scripts/bump-version.mjs`, `scripts/build-alpha.mjs`, and `scripts/build-beta.mjs`
