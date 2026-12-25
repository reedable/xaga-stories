# Give app index reads one access path and an index status

## Summary

App commands get the library index in different ways, see saved changes at different
times, and report a missing index as an error, an empty list, or zeros. Give them one
access path that applies the same freshness rule and says why the index cannot be
used. Track the state of the index separately from the search model.

### Evidence and examples

These results come from reading the code at `e61dcf6d`. The app was not run.

- **Access:** most commands clone `AppState::embeddings_read`, and ten repeat the
  check for a missing handle. `list_embedded_entities`, `search_similar_topics`,
  `list_all_entities`, `list_similar_topics`, and `list_topic_entities_with_writer`
  in `crates/xaga-core/src/query` open a new connection on each call.
- **Freshness:** Tag, Site, Topic count, Smart Folder, library filter, and Saved
  History reads call `reload()`. The Feed article list, `get_feed_state_ids`, and
  `get_bookmarked_ids` do not, so in a read-only window they can return older data. A
  comment in `startup.rs` says a read-only window sees later changes only after a
  relaunch.
- **Shared state:** clones of a handle share LanceDB's table state, so a `reload()`
  through one advances all of them. The comment on `embeddings_read` describes a
  separate connection, which is true only in a read-only window.
- **Hidden failures:** `list_topic_entities_with_writer` returns an empty list when
  the index cannot be opened or queried. `get_feed_state_ids`, `get_bookmarked_ids`,
  and `list_topics` return empty sets or zero counts when there is no handle.
- **Model and index share a status:** `EmbeddingStartupState::Unavailable` can mean
  that either failed. In a window with write access, a model that is installed but
  fails to load ends startup before the index is opened, so counts and lists that do
  not need the model fail too. When the model is missing, the index is opened for
  reading, but a failure to open it is not logged.
- **The UI waits for the model:** Sites, Tags, their counts, Saved History counts,
  related items, and similar Topics are turned off unless the status is `available`.
  They stay off when the model is missing, even if the index is open. Related items
  and similar Topics use vectors already saved in the index.
- **Incomplete index:** startup reports `Available` right after it queues recovery, so
  an index being built for the first time looks complete.

## Sequencing

1. Start after
   [Rename shortcuts and pins to favorites](../../active/feature/rename-shortcuts-to-favorites.md)
   merges. It changes many of the same files.
2. Complete this story before
   [Show why the library index cannot be used](../../available/feature/index-status--unavailable-views.md).

[Rebuild the library index from the app](../../active/feature/rebuild-index-in-app.md)
also reports build progress. Whichever story lands second uses the status the first
one added.

## Requirements

- The app reports one index status, separate from the model status:

  | Status | Meaning |
  | --- | --- |
  | Off | **Index documents** is off. |
  | Preparing | The index is not open yet: Xaga is starting, indexing was just turned on, a library upgrade is running, or Xaga is waiting for the user's choice about a read-only library. |
  | Not built | No index exists, and none can be built until the search model is installed or the library is open with write access. |
  | Ready | The index is open. |
  | Failed | An index exists but could not be opened. |

- While a first build or full rebuild is unfinished, Ready also says which part is
  missing: rows, which lists and counts need, or vectors, which Text Search, related
  items, and Topic membership need. This includes a build that Xaga resumes after
  quitting. Routine recovery at startup is not reported.
- The UI receives the current status on request and an event when it changes.
- Every app command that reads the index uses the shared access path. It applies the
  indexing setting, the upgrade state, and the index status in one place. Core query
  functions receive a handle and do not open their own.
- Every read sees the latest index changes saved when it starts, in windows with write
  access and in read-only windows.
- A command that needs the index returns an error whose code tells Preparing, Not
  built, and Failed apart. A read that fails while the index is Ready returns its own
  error and does not change the status.
- No command reports an unavailable index as an empty list or as zero. Feeds and
  Topics are still returned, with their counts marked unknown, and the UI treats those
  counts as `countPending`.
- Refreshing, adding, importing, exporting, and editing Feeds work in every index
  status.
- A missing or failed model disables only what must embed new text: Text Search and
  the similar Topics check for a Topic being written. If the index can be opened,
  lists, counts, Sites, Tags, the library filter, related items, and Topic membership
  work. The UI uses the index status for these features and the model status for the
  others.
- A failure to open the index is logged with its cause. No status change deletes or
  recreates an index.
- With **Index documents** off, All Items and Feeds still read files.
- Tests cover each status, a missing model and a failed model with a healthy index,
  an upgrade that cannot reopen the index, a failed read while Ready, an interrupted
  first build, and a read-only window that sees another process's changes.
- The time added by refreshing the handle on every read is measured with two million
  rows and recorded in `design_scale.md`.
- Architecture documentation describes the access path, the freshness rule, and the
  statuses. The comments on `embeddings_read` and in `startup.rs` match them.

## Out of scope

- A trait or a second implementation for index reads.
- Index reads by the CLI, recovery, the embedding pipeline, Tag conversion, and
  library upgrades.
- Paging, and moving sorting or Site grouping into index queries.
- Updating the index while the model is missing or has failed. Changes saved then
  reach the index after the model loads, as they do now when it is missing.
- Reporting in a read-only window that another Xaga process is still building the
  index.
- `list_annotations`, which
  [Remove unused app routes](../../active/feature/remove-unused-app-routes.md)
  removes.
- Changing the library storage model.

## References

- [App state](https://github.com/reedable/xaga/blob/main/src-tauri/src/lib.rs)
- [App startup](https://github.com/reedable/xaga/blob/main/src-tauri/src/startup.rs)
- [Write ownership](https://github.com/reedable/xaga/blob/main/src-tauri/src/write_ownership.rs)
- [Library upgrade command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/library.rs)
- [Model and index status](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/embeddings/status.rs)
- [Core queries](https://github.com/reedable/xaga/tree/main/crates/xaga-core/src/query)
- [Providers that wait for the model](https://github.com/reedable/xaga/blob/main/src/App.tsx)
- [Collection counts](https://github.com/reedable/xaga/blob/main/src/utils/collectionCounts.ts)
- [Layer ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md)
- [Data ownership and derived indexes](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
- [Library lock](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/single_writer_library_lock.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md)
