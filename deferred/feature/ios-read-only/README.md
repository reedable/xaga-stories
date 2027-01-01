# Read a library on iPhone and iPad

## Summary

Run Xaga on iPhone and iPad as a read-only app. The user copies a library from a Mac, then browses,
reads, and searches it. Nothing on the device changes the library.

**Deferred on purpose.** The user plans to pick this up, but will first reevaluate whether to build
it, and at what scope, after the stories in [Sequencing](#sequencing) land. Do not refine or
implement it before then.

### Evidence and examples

Found in Xaga at `566a9804` by reading code and package sources. Nothing has been compiled for iOS.

- **Read-only mode exists.** It opens the index without changing it, and starts neither the library
  writer nor recovery, which reads every article file. Lists, saved articles, and search work.
- **Xaga is read-only only when it cannot write.** It becomes writable when the library version
  matches and the lock is free. iOS needs a fixed read-only setting.
- **ONNX Runtime:** the pinned `ort-sys` 2.0.0-rc.4 lists no iOS library. Two routes exist:
  - Microsoft's `onnxruntime-c` 1.18.0 for iOS, linked through `ORT_LIB_LOCATION`. It leaves macOS
    unchanged, so try it first. On 2027-01-01 its download host presented a certificate for a
    different name, so the library was not inspected.
  - `ort-sys` 2.0.0-rc.15 lists libraries for iOS devices and the simulator. It needs a newer
    `fastembed`, which also changes macOS.
- **LanceDB:** `lance-linalg` and `lance-core` 9.0.0 contain iOS code for arm64. Whether the locked
  version builds or runs there is unknown.

## Development style

**Rapid iteration.** Tests can show that nothing writes to the library. Only the user can judge
whether reading on an iPhone is comfortable.

Points to judge:

- **Is the iPhone layout easy to move around in?** First build one column at a time: sidebar, list,
  then article. Open a copied library on an iPhone.
- **Does the iPad layout need changes?** First use the Mac layout as it is. Open the same library on
  an iPad.

## Sequencing

1. [Separate desktop code from shared app code](../../../available/feature/desktop-module-layout/README.md),
   which this story needs.
2. [Ask where to keep the backup](../../../available/feature/choose-backup-folder/README.md) and
   [Separate a library's location from its files](../../../available/feature/library-location/README.md),
   which the user wants to land first.
3. The user reevaluates this story.

## Requirements

- First, compile `xaga-core` for iOS, and run a search on a device. Stop and report if either fails.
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
