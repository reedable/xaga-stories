# Read a library on iPhone and iPad

## Summary

Run Xaga on iPhone and iPad as a read-only app. The user copies a library from a Mac, then browses,
reads, and searches it. Nothing on the device changes the library.

The user reevaluated the story on 2027-01-01 and kept its scope. The app is built and
judged in the simulator first. The user decides when to test on a device.

### Evidence and examples

Found in Xaga at `566a9804` by reading code and package sources, except where noted.

- **Read-only mode exists.** It opens the index without changing it, and starts neither the library
  writer nor recovery, which reads every article file. Lists, saved articles, and search work.
- **Xaga is read-only only when it cannot write.** It becomes writable when the library version
  matches and the lock is free. iOS needs a fixed read-only setting.
- **The core works in the simulator.** On 2027-01-01, `xaga-core` at `e957005b` compiled for
  `aarch64-apple-ios-sim` without changes. A debug program opened a copied library of eight
  articles read-only, in an iOS 27.3 simulator, and searched it. It returned the same results and
  scores as on macOS, and left every library file unchanged. It ran outside an app, so the iOS app
  sandbox is untested. So is a physical device.
- **ONNX Runtime:** the pinned `ort-sys` 2.0.0-rc.4 lists no iOS library. Microsoft's
  `onnxruntime-c` 1.18.0 can no longer be downloaded. The search used the 1.31.0 simulator library
  that `ort-sys` 2.0.0-rc.15 lists, checked against the SHA-256 in that package. It was linked
  through `ORT_LIB_LOCATION` with the CoreML framework, so macOS keeps its version. The same package
  lists a device library.

## Development style

**Rapid iteration.** Tests can show that nothing writes to the library. Only the user can judge
whether reading on an iPhone is comfortable.

Points to judge:

- **Is the iPhone layout easy to move around in?** First build one column at a time: sidebar, list,
  then article. Open a copied library on an iPhone.
- **Does the iPad layout need changes?** First use the Mac layout as it is. Open the same library on
  an iPad.

## Sequencing

The stories that had to land first are merged in
[#368](https://github.com/reedable/xaga/pull/368). The core must work in the simulator before work on
the app starts.

## Requirements

- First, compile `xaga-core` for the iOS simulator, and run a search there. Then build the app and
  open a copied library in the simulator. Stop and report if either fails.
- Nothing is installed on a physical device until the user asks for it. The story is not complete
  without that test.
- `src-tauri` builds the iPhone and iPad app. It installs on the user's own device with a free
  Apple ID.
- The user copies a library, with its index, and the embedding model to the device by cable. Xaga
  verifies the model's checksums as it does now.
- The library is always read-only on iOS. Xaga never takes its lock, upgrades it, or starts recovery.
- The user can browse Feeds, Topics, Tags, and All Items, read saved articles, and search.
- Controls that change the library or load web pages are hidden or disabled. An article that is not
  saved says that it cannot be opened on this device.
- The macOS app is unchanged, and its release process does not build iOS. Pull requests check that
  the iOS code compiles.

## Out of scope

- Marking articles read, annotating, tagging, and refreshing feeds.
- Loading web pages, and downloading the model.
- iCloud, and any other sync. The user copies the library again to see new articles.
- TestFlight and the App Store.

## References

- `src-tauri/src/startup.rs`
- `src-tauri/src/commands/mod.rs`
- `crates/xaga-core/src/embeddings/model.rs`
- `crates/xaga-core/src/library/status.rs`
- [Single-writer library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
