# Remove unused app routes

## Summary

Remove commands, `Platform` methods, and events that no production screen uses, and
the `list_tags` command, which returns part of what `read_tag_status` returns. The
app's behavior does not change.

### Evidence and examples

A review of every Tauri command and `Platform` method found these. References were
checked again at `e61dcf6d`.

| Route | Finding |
| --- | --- |
| `listAnnotations`, `list_annotations`, `EmbeddingsDb::list_annotations` | Only tests call the `Platform` method. |
| `setFeedPinned`, `set_feed_pinned`; `setTopicPinned`, `set_topic_pinned` | No production code calls them. The functions with the same names in `FeedsProvider` and `TopicsProvider`, exposed by `useFeeds` and `useTopics`, call `setPin` and have no users either. |
| `setEntryPinned`, `set_entry_pinned` | Only an adapter test calls it. |
| `onEntryPinChanged`, `entry-pin:changed` | Only `set_entry_pinned` sends the event, so the listener in `Toolbar.tsx` never runs in the app. The toolbar reads its pin state from `pins`. |
| `onAllowedDomainsChanged`, `settings:allowed-domains` | The event is sent, and nothing subscribes. |
| `onLoaderPageLoaded` | The `Platform` method and its `useEvents` wrapper have no users. |
| `listTags`, `list_tags` | Returns the `tags` field of the `read_tag_status` result. Its only caller, `MissingShortcutDialog`, checks whether a Tag ID exists. |

## Sequencing

Start after
[Rename Shortcuts to Favorites](../../active/feature/rename-shortcuts-to-favorites.md)
merges. It changes many of the same files. In its unmerged work, the routes that end
in `Pinned` become `setFeedFavorite`, `setTopicFavorite`, and `setEntryFavorite`, with
matching command names. `onEntryPinChanged` becomes `onEntryFavoriteChanged`, and
`MissingShortcutDialog` becomes `MissingFavoriteDialog`. The table above uses the
names on `main` at `e61dcf6d`.

## Requirements

- Every route in the table is removed from the UI, the `Platform` interface and its
  implementations, the Tauri command and event registrations, and core, along with
  code that only it used.
- `MissingShortcutDialog` uses `readTagStatus` and behaves as before, including
  Retry, cancellation, and errors.
- Pinning and unpinning articles, Feeds, and Topics works as before, and the toolbar
  shows the current pin state.
- The allowed domains setting works as before.
- The `loader_page_loaded` command and its event remain, because the page loader uses
  them.
- Tests that cover only a removed route are removed. Tests that use a removed route
  to check other behavior keep that coverage.
- Generated names and types match the Rust source, and documentation no longer
  describes the removed routes.

## Out of scope

- `reset_embeddings`, which
  [Rebuild the library index](../../active/feature/rebuild-index-in-app.md) uses or removes.
- `loader_will_unload`, which records a diagnostic.

## References

- [Platform interface](https://github.com/reedable/xaga/blob/main/src/platform/Platform.ts)
- [Command registry](https://github.com/reedable/xaga/blob/main/src-tauri/command_registry.json)
- [Command policy](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/mod.rs)
- [App events](https://github.com/reedable/xaga/blob/main/src-tauri/src/events.rs)
- [Core events](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/events.rs)
- [Toolbar](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [Missing shortcut dialog](https://github.com/reedable/xaga/blob/main/src/components/sidebar/MissingShortcutDialog.tsx)
- [Tag storage](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md)
