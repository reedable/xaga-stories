# Stop parsing every Feed file when counts change

## Summary

The app lists all Feeds again after an unread, Saved or index change, and each time it
reads and parses every Feed file. Those changes affect only the counts. Update the
counts without parsing files that have not changed.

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

## Sequencing

1. [Give app index reads one access path and an index status](../../active/feature/index-status--shared-access.md).
2. [Count Feed articles with one index scan](../../available/feature/collection-counts--feed-scan.md).
   Without it, the counts themselves need the parsed files.
3. This story.

## Requirements

- After an unread, Saved or index change, the Feed list shows the new counts without
  parsing Feed files that have not changed.
- Adding, refreshing, importing, editing and removing a Feed, and emptying Trash, still
  update the title, settings, dates and number of articles.
- The Feed files stay the only authority for these values.
- The time and memory of a count update and of the first list are measured with two
  million rows and 1,000 Feeds, and `design_scale.md` records them.

## Remaining work

The user decides where the list gets Feed details when only counts have changed. None
of these options has been measured.

| Option | Benefit | Cost or risk |
| --- | --- | --- |
| Return counts from their own command, and keep the details already in the UI | Count changes read no Feed files. Nothing new is saved. | The first list still parses every file. Every change to a Feed file must cause a full list, including changes made by another process. |
| Keep parsed details in memory, and parse a file again when its size or modification time changes | The UI does not change. Changes by another process are found when the list is read. | The first list still parses every file. Each list still checks every file. A change that keeps both size and time is missed. |
| Save the details in the index | The first list is fast too. | Changes the library storage model, so it needs a minor-version increment, an upgrade, and recovery that repairs outdated details. |

After the decision, add its requirements and tests, then move this story to
`available/`.

## Out of scope

- Unread and Saved counting, which the previous story in the sequence changes.
- Parsing Feed files during refresh and recovery.

## References

- [`FeedsProvider.tsx`](https://github.com/reedable/xaga/blob/main/src/providers/FeedsProvider.tsx)
- [`persistence/feeds.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/persistence/feeds.rs)
- [`atom.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/atom.rs)
- [Data ownership and derived indexes](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
