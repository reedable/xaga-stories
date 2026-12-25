# Rebuild the library index from the app

## Summary

Let a user delete and rebuild a library's index from the app. The app has no way
to do this when the index is damaged. Only the CLI can, through
`xaga-cli embeddings reset` and `reindex`, and the CLI is being phased out.

### Evidence and examples

- `EmbeddingsDb::open_mutating` returns the error when the table exists but cannot
  be opened. It never recreates the table, because a temporary failure must not
  erase a populated index. Its comment calls clearing a damaged index a separate,
  explicit operation.
- When the index cannot be opened, startup reports `Unavailable` and does not start
  the embedding service. The app says: “Embedding features are unavailable. Search
  and related items are disabled. Restart Xaga to retry.”
- Turning **Index documents** off and on opens the existing index again and
  reconciles it. It does not delete it.
- The `reset_embeddings` command is registered but has no `Platform` method or
  caller. It sends a message to the running embedding service, and does nothing
  when the service is not running.
- `EmbeddingsDb::destroy` deletes the index directory without opening it.

These points come from reading the code. A damaged index has not been reproduced in
the app.

## Sequencing

Complete this story before removing the CLI's `embeddings reset` and `reindex`.

## Requirements

- The user can rebuild the index when it opens normally and when it cannot be
  opened.
- Only an explicit user action deletes the index. Startup and a failed open never
  do.
- A rebuild deletes only the index. Articles, Feeds, Topics, Tags, Favorites,
  annotations, images, PDFs, and reading history are unchanged.
- A rebuild restores what the index held: search, related items, counts, and Feed,
  Topic, and Tag membership.
- Changes the user saves during a rebuild are present in the rebuilt index.
- The app does not keep reading the deleted index. Views and counts show the
  rebuilt one without a restart.
- The app shows that a rebuild is in progress, and reports a failure with a way to
  try again.
- If Xaga quits or fails during a rebuild, the next writable launch completes the
  index.
- A rebuild is refused in a read-only library, with document indexing off, and
  while another rebuild, an indexing change, a library upgrade, or shutdown is in
  progress.
- If the search model is missing or cannot be loaded, the existing index is not
  deleted.
- `reset_embeddings` is either the command this action uses or is removed.
- Tests cover a healthy index, an index that cannot be opened, each refusal, an
  interrupted rebuild, and a change saved during a rebuild.
- The User Guide explains when to rebuild the index and what to expect.

## Out of scope

- Detecting a damaged index and rebuilding it automatically.
- Limiting the memory a full rebuild uses. See
  [fresh-reindex memory](../../available/spike/fresh-reindex-memory-ceiling.md).
- Removing the CLI.

## Remaining work

Decisions needed before this story is ready:

- **Where the action appears:** in **Settings → General** beside **Index documents**,
  in the message shown when the index is unavailable, or both.
- **Whether it asks first:** a rebuild loses no user data, but search and counts are
  incomplete until it finishes. The destructive-action convention does not cover
  this case.

## References

- [Index lifecycle](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/db/lifecycle.rs)
- [Embedding service](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/service.rs)
- [App startup](https://github.com/reedable/xaga/blob/main/src-tauri/src/startup.rs)
- [Unused command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/embeddings.rs)
- [CLI commands](https://github.com/reedable/xaga/blob/main/crates/xaga-cli/src/cmd/embeddings.rs)
- [Crash consistency](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
- [Destructive actions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md)
