# Stop parsing every Feed file when counts change

## Summary

The app lists all Feeds again after an unread, Saved or index change, and each time it
reads and parses every Feed file. Those changes affect only the counts. Save each
Feed's details in its index row, and list Feeds from the index when it is ready.

### Evidence and examples

- With 1,000 Feeds and 1.8 million articles, reading and parsing the files took 8.3 s
  and 7.6 s of CPU time on a busy machine. The files took 523 MB and held no article
  text. See
  [Feed, Topic and embedding status counts](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#feed-topic-and-embedding-status-counts).
- In 100 Feed files with 180,000 articles, 4 KB of text in each article raised parsing
  from 0.8 s to 1.6 s of CPU time and peak memory from 21 MiB to 500 MiB.
- `FeedsProvider` calls `listFeeds` one second after the last unread, Saved or index
  change.
- These values come only from the Feed file: title, address, description, article view,
  creation and update dates, and the number of articles outside Trash.
- The index already has a row for each Feed, with its title, address, description,
  dates and favorite state. It lacks the article view and the number of articles. A Feed
  without a publisher date gets the time its row was written, so the row cannot say that
  the date is missing (`EmbeddingEntry::from_feed`).
- Without the search model, the index can be read but Feed changes do not reach it until
  the model loads. See
  [Index access](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/index_access.md#without-the-search-model).

## Sequencing

1. [Count Feed articles with one index scan](collection-counts--feed-scan.md).
   Without it, the counts themselves need the parsed files.
2. This story.

## Requirements

- Each Feed's index row holds every detail the Feed list shows, including the article
  view, the number of articles outside Trash, and whether the publisher gave an update
  date.
- When the index is ready and holds complete Feed details, the first Feed list and every
  list after an unread, Saved or index change parse no Feed file.
- The list comes from the Feed files, as it does now, when **Index documents** is off or
  the index is not ready. A Feed whose details are missing from the index, or whose file
  has changed since it was indexed, is read from its file. This covers Feed changes that
  cannot reach the index because the search model is not loaded.
- Both ways of listing return the same Feeds and details for the same library.
- Adding, refreshing, importing, editing and removing a Feed, and emptying Trash, still
  update the title, settings, dates and number of articles. A list read before the index
  applies the change does not bring back the old values or a removed Feed.
- The Feed files stay the only authority for these values. Recovery fills missing details
  and corrects those that differ from the files.
- Xaga's minor version increases, because the library storage model changes. Upgrading an
  existing library keeps its Feed files and saved vectors.
- Tests cover both ways of listing, each case that uses the Feed files, each kind of Feed
  change, recovery of missing and outdated details, and an upgraded library.
- The time and memory of a count update and of the first list are measured with two
  million rows and 1,000 Feeds, and `design_scale.md` records them.
- The architecture documents describe the saved details, when the list uses them, and the
  new library version.

## Out of scope

- Unread and Saved counting, which the previous story in the sequence changes.
- Parsing Feed files during refresh and recovery.
- A faster Feed list with **Index documents** off.

## References

- [`FeedsProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/FeedsProvider.tsx)
- [`persistence/feeds.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [`atom.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/atom.rs)
- [Data ownership and derived indexes](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
