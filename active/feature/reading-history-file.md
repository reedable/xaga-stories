# Store Reading History visits in one append-only file

## Summary

Xaga saves each visit as its own file and walks every visited article's folder to
list or count a History Collection. Store visits in one append-only file, read it
once when the library opens, and answer History requests from memory.

### Evidence and examples

Read in the code at Xaga `4045af67` (2026-12-24).

- A visit is `metadata/reading-history/visits/<entry-id>/<microseconds>.visit`. Its
  contents are empty or name the article view. Nothing prunes visits.
- `list_entries`, `list_years`, `count_entries`, and `count_entries_among` in
  `reading_history.rs` each walk all of these folders, whatever the period.
- `history_counts_at_design_scale`, with 100,000 visited articles and 300,000 visits,
  took 13.0 s for four periods: about 5 s for the walk and 7.5 s to read unread and
  Saved state from the index. The sidebar repeats the count after each visit and each
  change of reading or Saved state, under Unread and Saved. Under All it requests no
  History or Tag counts, so they are missing or out of date there.
- `filter_entry_ids` looks up 1,024 visited articles per query, so those 100,000
  articles take 98 queries for unread state and 98 for Saved state.
- Opening an article marks it read, so a visited article is unread only if the user
  marked it unread again.
- A record in the new format is 32 bytes. Estimated, not measured: 300,000 visits are
  about 10 MB, or 19 MB if every visit also has one change of view.

## Requirements

### File format

Visits are in `metadata/reading-history/visits.log`. The first line identifies the
file. Each record starts with a newline instead of
ending with one, so a partial record cannot run into the next.

```text
xaga-history
1798140604123456 a1b2c3d4e5f6 S
1798140671881204 a1b2c3d4e5f6 R
```

- A record is a UNIX timestamp in microseconds, an article ID, and optionally `S`
  (Summary) or `R` (Reader). Without a view, the article opens in its default view.
- A record is valid only if it starts with exactly 16 digits, with no leading space
  removed, and its ID is exactly 12 lowercase hexadecimal characters, the form of every
  article file name. Any other line is skipped without an error. Any record can be
  partial, and losing one is acceptable.
- A new file is written atomically with `xaga-history` and no newline after it.
- Xaga adds to or changes the file only if its first line is exactly `xaga-history`.
  If the file was read and that line differs, the writable instance replaces it with a
  new file. If the file cannot be read, Xaga reports the error and leaves it alone.

### Recording and reading

- Opening an article adds a record. Changing its view adds another with the current
  time. The same article can have many records, including on one day.
- Opening an article from a History Collection, or changing its view there, adds none.
- A Collection lists an article once, at its latest record in the period, and opens it
  in that record's view. Counts include it once per period. An article read in two
  years appears under both.
- Listing and counting do not read the whole file again for each request.
- A read-only instance still shows visits that the writing instance has added.
- History lists still work with document indexing off.
- Under **All**, a Collection includes visited articles that are in Trash, with the
  existing **In Trash** label on the row. Today it leaves them out when the list loads.
  Opening one shows **In Trash** and **Restore**, as elsewhere. **Saved** and
  **Unread** leave out articles in Trash.

### Sidebar counts

- **All** counts from the history in memory alone, with no index query and no check of
  article files. Its number includes articles in Trash, as the list does. An article
  whose file was deleted outside Xaga can still be counted, although the list skips it;
  see [Integrity](#integrity).
- **Saved** reads the Saved article IDs in one query and compares them with the history
  in memory, instead of looking up the visited articles in batches. The query already
  leaves out articles in Trash.
- **Unread** shows no number for History Collections or their favorites, and Xaga does
  not count them. They stay visible, as Collections without a count do today, and
  opening one still lists its unread articles. A folder's total leaves them out.
- The library filter still shows how many matching articles each period lists.

### Integrity

Reading History is a convenience, and losing some of it is acceptable. Keep it as cheap
as possible at runtime.

- Recovery does not check, repair, or reconcile history against the article files or the
  index. Adding a record does not wait for a disk sync.
- These results are intended, not bugs: a crash can lose recent visits, a damaged record
  is dropped without a message, a damaged first line starts a new history, and a count
  under **All** can include an article whose file was deleted outside Xaga.
- `library_layout.md` and `crash_consistency.md` state this exception and these results,
  so that they are not reported or fixed as bugs. A comment where the count is computed
  points there.

### Emptying Trash

- Moving an article to Trash and restoring it leave its records unchanged. Emptying
  Trash is what takes an article out of History.
- Emptying Trash removes the articles' history first, whether or not recording is on:
  their records, then their saved Back/Forward destinations. The Trash journal record,
  Feeds, Favorites, article files, and index rows follow.
- If removing history fails, nothing else is deleted, the articles stay in Trash, and
  the user sees an error. Trying again is safe.
- Records are removed in one scan for all the articles, by overwriting each one with
  spaces in place. This needs no second copy, because users empty Trash to free a full
  disk. The scan and new records use the same writer lane.

### Upgrade and verification

- The change increments the minor version. The explicit upgrade copies every valid
  visit, with its time and view, then deletes the old `visits/` folder. An interrupted
  upgrade can run again.
- A test cuts and blanks a record at every position and checks that it is never read
  as another article or another time.
- Browser tests cover an article in Trash in a History list under each filter.
- Tests cover a failure at each step of emptying Trash, and a damaged first line.
- The benchmark covers at least 600,000 records, with repeat visits and changes of
  view. `design_scale.md` records the time to read the file and to count.

## Out of scope

- Shrinking the file or removing repeated records.
- The format of saved Back/Forward destinations.
- Showing which History Collections have unread articles. See
  [Decide how History Collections show unread articles](../../backlog/spike/unread-history-collections.md).
- Unread counts for Feeds and other Collections.

## References

- [`reading_history.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history.rs)
- [`library_writer/trash.rs`](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library_writer/trash.rs)
- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md#collection-filter)
- [Reading History Collections](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#reading-history-collections)
- [Library directory layout](https://github.com/reedable/xaga/blob/main/docs/architecture/library/library_layout.md#data-ownership-and-derived-indexes)
- [Crash consistency](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#sidebar-filter-counts)
