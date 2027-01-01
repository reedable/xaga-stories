# Separate a library's location from its files

## Summary

Xaga identifies a library by one directory path. Functions derive the lock and the index from that
path, and 23 modules in `xaga-core` access library files directly. Introduce a `LibraryLocation`
that says where a library's files, lock, and index are, and route access to library files through
`crates/xaga-core/src/fs.rs`.

This is an internal change. Every library keeps its current layout and behavior. It gives Xaga one
place to change when a library is kept in a folder that another service syncs, such as iCloud Drive
or an iCloud container. The index cannot be synced with the files there, and a file may have to be
downloaded before it is read.

### Evidence and examples

Found in Xaga at `566a9804`:

- `library.rs` already owns every lock and index path. `index_path`, `retired_index_path`,
  `index_build_path`, `is_lock_current`, and `acquire_lock` each join `.xaga` to the library path.
- `library::open` also names `.xaga` when it decides whether a directory is empty, and
  `library/backup.rs` uses the same name to recognize the internal directory.
- Library writes already share `write_library_file`, `write_markdown_async`, and
  `write_atomic_async` in `fs.rs`. They check write ownership before each commit. Reads, listings,
  existence checks, moves, and deletions do not share one route.
- `src-tauri` and `xaga-cli` access no library content directly. They create or check the library
  directory, and read or write files that the user chose.

## Development style

**Agentic.** The change has no visible effect. Tests, the file access guard, and the recovery
benchmark can show that behavior is preserved.

## Requirements

Deliver the two parts in this order. Each can be its own pull request.

### Library location

- `LibraryLocation`, owned by the `library` module, holds the library's root directory and its
  internal directory. `LibraryLocation::local` puts the internal directory at `.xaga` in the root.
- The lock, the index, the retired index, and the index build record are found only through the
  internal directory of a `LibraryLocation`.
- Functions that open, lock, index, or delete the index of a library take a `LibraryLocation`.
  Functions that need only library files can keep taking the root path.
- A library whose internal directory is outside its root opens, locks, indexes, and deletes its
  index without creating `.xaga` in the root. Only tests construct such a location in this story.
- Two Xaga processes, and the app and the CLI, still exclude each other on the same library.

### File access

- Outside the exemptions below, `xaga-core` reads, lists, checks, moves, and deletes library files
  through functions in `fs.rs`.
- Exempt files are listed with a reason in `library-file-access.test.mjs`: the model files, the
  index files, library backup, and the conversion of older libraries.
- Bookmark export writes to a file that the user chose. Move that write into `fs.rs` too, so that
  `persistence/bookmarks.rs` needs no exemption.
- Each call keeps its current distinctions and protections:
  - a missing file, an unreadable file, and an incomplete listing remain different results
  - symbolic links are treated as they are now
  - size limits, syncing to disk, and the ownership check before a commit remain
- Shared functions are added only for operations that `xaga-core` uses, with the narrowest
  visibility that works. Do not add a trait, or functions that do nothing for a local library.

### Preservation

- The library storage model does not change, so this story needs no minor-version increment.
- The `read` step of `bulk_insert_at_design_scale`, with four files at once, is not slower than
  before the change. Compare alternating runs on the same machine.
- Update [Library directory layout](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md),
  [Layer Ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md),
  and [Single-writer library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
  to describe the location and the file access rule.

## Tests

New behavior, which fails until the story is implemented:

| Script                                                             | Place in Xaga                                     | What it proves                                                                                                                      |
| ------------------------------------------------------------------ | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [library_location_tests.rs](tests/library_location_tests.rs)       | `crates/xaga-core/src/library/`, as a test module | A local location uses `.xaga`. A separate internal directory holds the lock, index, and build record, and excludes a second writer. |
| [library-file-access.test.mjs](tests/library-file-access.test.mjs) | `scripts/`, run by `npm run test:scripts`         | No module outside the exemptions accesses files directly. A second test in the script checks the guard itself and passes today.     |

Protection, which passes today:

| Script                                               | Place in Xaga                                     | What it proves                                                               |
| ---------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------- |
| [local_layout_tests.rs](tests/local_layout_tests.rs) | `crates/xaga-core/src/library/`, as a test module | An ordinary library keeps its lock and index in `.xaga`, and has one writer. |

`library_location_tests.rs` does not compile today, because `LibraryLocation` does not exist. Its
assertions have therefore not run. The guard finds direct access by matching source text, so it can
miss a call made in an unusual form.

The scripts do not cover exclusion between separate processes, error distinctions, symbolic links,
or read speed. Existing tests cover some of the first three. Before routing a call, check that a
test covers the distinctions it makes, and add one where it is missing.

## Out of scope

- iCloud Drive, iCloud containers, and iOS. This story adds no way to download, coordinate, or
  watch files.
- A setting or file that moves the internal directory of a user's library.
- Storage that is not a folder, such as CloudKit.
- Merging changes that two devices made to the same library.
- Changing how backup or the conversion of older libraries access files. See
  [Back up and upgrade a library that iCloud syncs](../../../backlog/feature/synced-library-upgrade-and-backup/README.md).

## References

- `crates/xaga-core/src/library.rs`
- `crates/xaga-core/src/fs.rs`
- `crates/xaga-core/src/library/backup.rs`
- `crates/xaga-core/src/embeddings/db/lifecycle.rs`
- `crates/xaga-core/src/embeddings/rebuild.rs`
- `crates/xaga-core/src/library_writer/mod.rs`
- `scripts/entry-locations.test.mjs`, an existing guard of the same kind
- [Crash consistency](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
