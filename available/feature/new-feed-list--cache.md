# Keep a new feed's articles while the index catches up

## Summary

If the user leaves a newly added feed and returns before it is indexed, keep
showing the articles Add Feed returned, updated with what the index has.

## Sequencing

Part 2 of 2. Claim after [Show a new feed's articles](../../active/feature/new-feed-list--show.md) lands.
The [startup viewport cache](https://github.com/reedable/xaga/pull/160) provides
the IndexedDB view-state mechanism.

## Requirements

- Save the returned articles with the IndexedDB view-state mechanism, separately
  for each library and feed, without displacing the startup snapshot.
- On return, show the saved articles. For each one the index has, use the index's
  information. Keep the others as saved.
- Stop using and remove the saved articles once the index has all of them.
- A missing or unreadable cache falls back to the ordinary list.

## References

- [IndexedDB view-state store](https://github.com/reedable/xaga/blob/main/src/storage/viewState.ts)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
