# Remove reading traces kept outside the library

## Summary

Xaga leaves records of what the user read in macOS folders outside the library,
and **Clear Website Data…** appears to miss those of the installed app. Make
that command clear the data it promises to clear, remove data that Xaga no longer
uses, and keep identifying content out of the logs.

### Evidence and examples

Found by reading the code at `012e4d7b` and listing folders on one development
Mac with Xaga 0.31.0 installed. The clear command was not run.

| Location | What remains | Cause |
| --- | --- | --- |
| `~/Library/WebKit/app.xaga` | Cookies, caches, and other data of external sites | `clear_webview_history` deletes `~/Library/WebKit/<productName>`, which is `Xaga`. The installed app's bundle identifier is `app.xaga`. On a case-insensitive volume, `Xaga` matches the `xaga` folder, which development builds appear to use. |
| `~/Library/Caches/app.xaga/WebKit` and `~/Library/Caches/xaga/WebKit` | Cached responses with readable URLs. They held about 1.3 GB, and no network cache file was newer than August 2026. | Appears to predate nonpersistent loader stores. Nothing removes it. |
| `WebsiteDataStore/<id>` in the WebKit folder | Data of a site removed from **Keep website sessions** | `set_allowed_domains` saves the list and does not remove the site's store. |
| `WebsiteDataStore/3a3f461d-…` | The main window's saved view: up to 100 article titles, sites, and visit times | Turning off **Keep main window state between launches** stops using the store and keeps its data, as the User Guide says. |
| `~/Library/Logs/xaga/Xaga.log` | Feed URLs, article URLs, bookmark URLs, and article IDs | Release builds log Feed refresh failures, Feed entry commit failures, and failed bookmark imports with the URL. Development builds also log article and Topic titles. |

- The clear command returns success when its folder does not exist.
- The confirmation promises to clear “all cookies and website data from external
  sites visited in Xaga.”
- A site's store identifier is an unkeyed hash of its domain, and an article ID
  is often an unkeyed hash of its URL. Someone who suspects a particular site or
  article can compute either one and look for it.

## Requirements

### Clear Website Data

- The command clears website data for the running app, whether it is the
  installed app or a development build, and does not touch the other's data.
- It covers the default store, the store of every kept site including sites no
  longer listed, and leftover WebKit caches.
- It works while loader windows are open, or tells the user what to close first.
- If any part cannot be cleared, the user sees an error. The command never
  reports success for data that remains.
- Library files and settings, including the list of kept sites, do not change.

### Data Xaga no longer uses

- Leftover WebKit caches from earlier versions are removed without the user
  having to run a command. Data still in use is kept.
- Removing a site from **Keep website sessions**, and turning off **Keep main
  window state between launches**, follow the behavior chosen under
  **Remaining work**.

### Logs

- Release logs contain no article, Feed, or bookmark URLs and no titles. This
  includes URLs inside error values that are logged.
- Log messages still identify the operation and the kind of failure.
- The error shown to the user can still name the Feed or bookmark that failed.
- Logs written by earlier versions do not keep these values indefinitely.

### Verification

- A native test creates data in a disposable default store and a disposable
  per-site store, clears it, and confirms that the records are gone.
- The clear command is checked in a bundled build as well as a development
  build, using a disposable identity. Tests never clear a real user's data.
- Tests cover a failed clear and the log messages for a failed Feed refresh and
  a failed bookmark import.
- The User Guide and the security architecture documents describe the resulting
  behavior.

## Out of scope

- Library encryption, privacy presets, and new identifiers for articles or site
  stores.
- Upgrade archives. The user chooses to create them and needs them to undo an
  upgrade.
- PDFs opened in another app, and copies made by macOS or backup software.
- The wording of the **Clear Website Data…** confirmation about undoing the
  action, covered by
  [Align the remaining destructive prompts](../feature/align-remaining-destructive-prompts.md).

## Remaining work

Confirm in a bundled build with a disposable identity that the clear command
misses the installed app's data.

Decide:

1. **Removing a kept site.** Delete its saved data immediately, ask each time, or
   keep the data and say so in Settings.
2. **Turning off main window state.** Delete the saved state, or keep the current
   documented behavior. If it is kept, decide whether **Clear Website Data…**
   also removes it.
3. **Article IDs in logs.** Remove them, or keep them for diagnosis even though
   they can be matched to a known URL.
4. **Existing logs.** Delete them once after updating, or let them be replaced as
   the log rotates.
5. **Scope.** Keep one story, or split the clear command fix from the rest so it
   can be released first.

## References

- [`clear_webview_history`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/articles.rs)
- [`set_allowed_domains`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/settings.rs)
- [`domain_store_id`](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [`webview_policy.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/webview_policy.rs)
- [`startup.rs`, log setup](https://github.com/reedable/xaga/blob/main/src-tauri/src/startup.rs)
- [`startupViewSnapshot.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/startupViewSnapshot.ts)
- [Feed errors](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [Bookmark import](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [Fetching remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md)
- [User Guide: Privacy](https://github.com/reedable/xaga/blob/main/docs/user_guide.md#privacy)
