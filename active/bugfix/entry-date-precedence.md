# Date feed Entries from the publisher's statements

## Summary

After a refresh, feed Entries show an age such as "1 minute ago" instead of
the date the publisher gave them. Xaga must date each Entry from what the
publisher stated about that Entry, in this order:

1. The update time the publisher stated for the Entry.
2. Otherwise, the publication time the publisher stated for it.
3. Otherwise, the time Xaga first saw the Entry. Use it only when the
   publisher stated neither.

A date that describes the feed or channel as a whole is not a statement about
an Entry. A value Xaga cannot parse counts as not stated.

[Entry timestamps](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/entry_timestamps.md)
defines this rule and the publisher times for each feed format. The ingest path
has never followed it. Fix the implementation.

### Evidence and examples

The user reported that every Entry shows "1 minute ago" right after a refresh.
That report has not been reproduced with the user's own feeds. The probes below
ran the real functions on small fixtures in a throwaway test, which was
reverted. "Now" was `2026-12-12T18:39Z`.

- **RSS 2.0 channel with a build date.** A channel with
  `<lastBuildDate>` 18:30 and two items whose `<pubDate>` are 2024-01-01 and
  2024-01-02 gives both Entries the date 18:30. `feed-rs` 1.5.3 overwrites every
  item's update time with the channel's build date, or with nothing when the
  channel has none, whatever the item says (`rss2/mod.rs:76-78`). The channel
  build date is not a statement about an Entry.
- **RSS 2.0 channel without a build date.** The same two items both get the
  fetch time as their date. Their `<pubDate>` is saved as the publication time
  but loses.
- **Atom Entry with only a publication time.** `<published>` 2024-02-01 and no
  `<updated>` gives the fetch time as the date.
- **Atom Entry whose update time cannot be parsed.** `feed-rs` rejects
  `2024-03-01T10:00:00` (no timezone), so the Entry gets the fetch time. It
  also ignores `<dcterms:issued>`.
- **Atom Entry with both times.** `<updated>` 2024-03-01 and `<published>`
  2024-02-01 gives 2024-03-01. This case is correct.
- RSS 1.0 and JSON Feed were not run. By reading, `feed-rs` leaves the update
  time empty for RSS 1.0 items (`rss1/mod.rs:103`), so they take the same path
  as the RSS 2.0 case without a build date. JSON Feed supplies both times
  (`json/mod.rs:139-141`).

Where the code goes wrong, in `crates/xaga-core/src`:

- `atom.rs:886`: `to_atom_entry` saves the update time as the parsed value or
  the current time. It never distinguishes the two.
- `atom.rs:795` and `atom.rs:806`: `atom_to_entry` sets both the Entry's
  `updated_at` and `created_at` from that value.
- `persistence/feeds.rs:359-371`: `commit_via_writer` writes that `updated_at`
  and the publication time into each new Entry file.
- `domain.rs:34-40`: `effective_at` returns the first valid value of `updated_at`,
  `published_at`, `created_at`. `docs/architecture/library/organization_model.md:107`
  documents this order. `src/utils/formatDate.ts:41` and the Smart Folder
  evaluation (`smart_folders.rs:487`) use it. The order is correct, but its
  first input is already wrong, so the update time always wins.
- `atom.rs:722` and `atom.rs:949`: the saved Feed's entries are sorted
  newest-first by the same value.
- `atom.rs:740-746`: `unread_entries` builds a Feed's member rows from the saved
  Feed alone, using `atom_to_entry`.
- `atom.rs:605-608`: the Feed's own date already uses `<pubDate>` for RSS and
  ignores the channel build date. Entries have no equivalent rule.

What already works: `persistence/entries.rs:128-141` (`write_entry`) records the
time Xaga first saved an Entry in the Entry file's `created` field
(`persistence/entries.rs:212`). An Entry that already exists is left untouched.
The saved Feed file's entries have no way today to tell a time the publisher
stated from a time Xaga filled in. The `atom_syndication` writer always emits an
`<updated>` element for an entry from a non-optional value (`atom_syndication`
0.12.7, `entry.rs:587`), so the fetch time is written when the publisher stated
none, and nothing distinguishes it. Xaga owns these files and already stores its
own entry-level extensions in the `urn:xaga:atom` namespace, such as the
`deleted` tag (`atom.rs:643-667`).

## Requirements

- Every place that dates an Entry from feed data follows the rule in Summary.
  Cover the Entry file written on refresh, the Entry rows built from the saved
  Feed, the Feed's newest-first order, the date shown in lists, and the Smart
  Folder date criteria. One implementation of the rule serves all of them.
- The channel-level date of an RSS or other feed never becomes an Entry's date.
- Fetch time is never saved as, or mistaken for, a time the publisher stated.
  The Entry's first-seen time stays separate from the publisher's times and is
  not changed by later refreshes.
- The saved Feed file keeps the publisher's times in the Atom elements that name
  them and Xaga's own time in the `urn:xaga:atom` namespace. `<published>` holds
  the publication time the publisher stated and is absent when it stated none.
  `<updated>` holds the update time the publisher stated, and
  `1970-01-01T00:00:00Z` when it stated none, because Atom requires the element
  and the Atom library reads a missing one as that value. The `created_at`
  extension holds the time Xaga first saw the Entry. The Entry rows built from
  the saved Feed give no update time when `<updated>` is that value. Entries
  saved before this change have no `created_at` and are not corrected.
- A timestamp `feed-rs` cannot parse counts as not stated. Xaga adds no parsing of
  its own for such shapes.
- This changes saved library data, so the change raises the minor version to
  `0.25.0-dev` with `npm run version:minor`. Add a 0.25 section to
  `docs/architecture/library/library_version.md` that describes the `created_at` field, and
  state that explicit upgrade advances the manifest without rewriting saved
  entries.
- The implementation conforms to `docs/architecture/runtime/entry_timestamps.md`.
  Add the saved representation of the Entry times to that document in this change.
  The Smart Folder date description in
  `docs/architecture/library/organization_model.md` stays consistent with it.
- Automated tests cover each of these cases through the interface that builds
  the date, using fixtures, with the expected date stated by the rule and not
  by hardcoded fetch times:
  - RSS 2.0 items with different `<pubDate>` values in a channel with a build
    date: each Entry keeps its own `<pubDate>`.
  - The same items in a channel without a build date.
  - Atom Entry with both `<updated>` and `<published>`: the update time.
  - Atom Entry with only `<published>`: the publication time.
  - Entry with neither, and Entry whose only date cannot be parsed: the first-seen
    time, and the same value after a second refresh.
  - RSS 1.0 and JSON Feed Entries, each with the times the format provides.
- Verify the story as the
  [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  requires, using the `verify-implementation` skill. Review the User Guide and
  training for statements about Entry dates.

## Out of scope

- Correcting Entries already saved with a wrong update time.
- Parsing timestamp shapes `feed-rs` rejects, such as no timezone or
  `<dcterms:issued>`. The spec treats them as not stated.

## References

- `docs/architecture/runtime/feed_refresh.md` ("Feed timestamps")
- `docs/architecture/library/organization_model.md` (line 107)
- `docs/architecture/security/handling_remote_content.md` (Feed XML)
- `crates/xaga-core/src/atom.rs`
- `crates/xaga-core/src/persistence/feeds.rs`
- `crates/xaga-core/src/persistence/entries.rs`
- `crates/xaga-core/src/domain.rs`
