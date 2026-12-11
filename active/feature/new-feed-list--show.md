# Show a new feed's articles as soon as it is added

## Summary

Adding a feed should show its articles right away. Return them from Add Feed,
built from the feed's `.atom`, and display them when Xaga selects the new feed.

### Evidence and examples

From reading the code, not yet reproduced: `add_feed` returns after queuing the
index jobs, and the selected feed's list is then read from the index. It can
show "No unread items" while those jobs wait.

## Sequencing

Part 1 of 2. Land this before
[Keep a new feed's articles while the index catches up](../../available/feature/new-feed-list--cache.md).

## Requirements

- Add Feed returns the new feed's articles from its `.atom`, identified by their
  saved Entry IDs. Omit articles in Trash.
- Selecting the new feed displays the returned articles, with the current filter
  and the usual sort order, without replacing them with an index read.
- Show them as unread, without pins or bookmarks. An article already in the
  library may show this way until the list is next read from the index.
- Opening an article from this list works before it is indexed.
- Navigating away, changing the filter, and refreshing read the list as they do
  today.
- Cover a new feed and the retry of a saved feed whose first refresh failed.
  Re-adding an existing feed and browsing with indexing off are unchanged.
- Update the ListView documentation.

## Out of scope

- Keeping the returned articles after the user leaves the feed.
- Feed import and feed refresh.

## Remaining work

- Reproduce the empty list while other Interactive work is queued.
- Implement and verify the requirements, including browser coverage.

## References

- [Add Feed command](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/feeds.rs)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Batching when adding a feed](interactive-batching--add-feed.md)
