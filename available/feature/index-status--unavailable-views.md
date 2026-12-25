# Show why the library index cannot be used

## Summary

When **Index documents** is on but the index cannot be used, some views look empty,
some collections disappear, and others show a general error. Show an error only when
something has failed. Otherwise, say what Xaga is doing or what the user can do.

### Evidence and examples

These results come from reading the code at `e61dcf6d`. They were not reproduced in
the app.

- An open Topic shows an empty list when the index cannot be opened.
- Feeds and Topics get zero counts when there is no index handle. `matchesCount` hides
  a collection whose count is zero, so all of them can disappear under **Unread** or
  **Saved**. A collection marked `countPending` stays visible.
- `SitesProvider` discards an error and shows no Sites.
- Lists for Feeds, Sites, and Tags report a missing handle as `app:error`, whose
  message is “Something went wrong.”
- The notification for `Unavailable` says “Embedding features are unavailable. Search
  and related items are disabled. Restart Xaga to retry.” It does not say whether the
  model or the index failed, or that lists and counts are affected.

## Sequencing

Start after
[Give app index reads one access path and an index status](../../active/feature/index-status--shared-access.md)
merges. It supplies the statuses used here.

## Requirements

- Views that need the index follow its status:

  | Status | What the user sees |
  | --- | --- |
  | Preparing | Progress, not an error or an empty list. The view loads when the index is ready. |
  | Not built | What is needed: download the search model, or open the library with write access. |
  | Ready, build unfinished | The available results, with a notice that they are incomplete. |
  | Failed | An error saying that the library index is unavailable, that saved articles are not affected, and what to do next. |

- These views are Topics, Sites, Tags, Smart Folders, All Items, Feed article lists,
  Text Search, related items, the library filter, and Saved counts in History.
- The incomplete notice appears only where the missing part matters: missing rows
  affect lists and counts, and missing vectors affect Text Search, related items, and
  Topics.
- If a read fails while the index is Ready, the view reports the error with **Retry**
  and keeps the results already shown.
- Feeds and Topics stay in the sidebar without counts, under **All**, **Unread**, and
  **Saved**, whenever their counts are unknown.
- An unavailable or failed index never looks like a library with no Sites, Tags,
  Topics, or articles.
- One cause produces one notification, not one for each view or count that fails.
- A missing or failed model is described as a model problem. The message names only
  the features that need the model.
- Startup and a running upgrade show no index error. **Updating…** and the upgrade
  progress stay as they are.
- With **Index documents** off, the app behaves as it does now.
- Status text is announced to screen readers and does not rely on color or animation.
- Tests cover each status in each kind of view, the sidebar under all three choices,
  and moving from Preparing to Ready and to Failed.
- The User Guide explains what each status means and what to do.

## Out of scope

- Reading a Feed's articles from files when the index has failed.
- Rebuilding a failed index. See
  [Rebuild the library index from the app](../../active/feature/rebuild-index-in-app.md).
  If that story has landed, the Failed message points to its action.
- A notice during routine recovery at startup.

## References

- [Entity list data](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [Collection counts](https://github.com/reedable/xaga/blob/main/src/utils/collectionCounts.ts)
- [Sites provider](https://github.com/reedable/xaga/blob/main/src/providers/SitesProvider.tsx)
- [Model status notification](https://github.com/reedable/xaga/blob/main/src/components/ModelDownloadControl.tsx)
- [App errors](https://github.com/reedable/xaga/blob/main/src-tauri/src/error.rs)
- [List view](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Writing style for UI copy](https://github.com/reedable/reedable/blob/main/docs/writing/writing-style.md#ui-copy)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#index-documents)
