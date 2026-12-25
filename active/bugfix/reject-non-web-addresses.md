# Reject addresses that are not web pages

## Summary

Xaga saves feeds, bookmarks, and articles whose address is not HTTP or HTTPS,
such as `javascript:`, `file:`, or `data:`. These items can never load. Reject
such an address when an item is first saved, and document that Xaga changes
`http://` addresses to `https://`.

### Evidence and examples

Read in the code at Xaga `7826bf57`. Nothing was run.

- `normalize_url` accepts any address that parses, whatever its scheme.
- Bookmark import saves an entry for every link that `normalize_url` accepts.
- `add_feed` saves the feed's `.atom` file even when the fetch fails, so a feed
  with an address that cannot be fetched stays in the library.
- A feed refresh saves an entry for each item link that `normalize_url` accepts.
  When one entry cannot be saved, it logs a warning and saves the others.
- The article loader and PDF saving already refuse other schemes.
- `normalize_url` and the feed `fetch_url` change `http://` to `https://` whatever
  the **Allow unencrypted HTTP** setting. The setting's description and the User
  Guide do not say so.

## Requirements

- Adding a feed, importing feeds or bookmarks, refreshing a feed, and creating an
  article do not save a new item whose address is not HTTP or HTTPS.
- Adding such a feed by address shows the existing invalid address message and
  leaves no `.atom` file.
- An import treats such an address like one that does not parse, and still imports
  the other items in the file. A feed refresh still saves the feed's other items.
- Items already saved with such an address can still be listed, opened, moved to
  Trash, and deleted. `normalize_url` therefore keeps accepting their addresses.
- The ID and saved address of an HTTP or HTTPS item do not change.
- `http://` still becomes `https://` in saved addresses and feed requests, whatever
  the setting. The User Guide, the setting's description, and
  `fetching_remote_content.md` say so.
- Tests cover each way of saving an item, an import that mixes valid and rejected
  addresses, and an existing item with a rejected address.

## Out of scope

- Adding feeds that are available only over HTTP.
- Removing or repairing items already saved with such an address.
- Changing how `www.`, trailing slashes, or fragments are normalized.

## References

- [`util.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/util.rs)
- [`feeds.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [`bookmarks.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/bookmarks.rs)
- [`entries.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/entries.rs)
- [`articles.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/articles.rs)
- [`native/feeds.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/native/feeds.rs)
- [`SecuritySettings.tsx`](https://github.com/reedable/xaga/blob/main/src/components/settings/SecuritySettings.tsx)
- [Fetching remote content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md)
- [Handling user-supplied content](https://github.com/reedable/xaga/blob/main/docs/architecture/security/handling_user_supplied_content.md)
