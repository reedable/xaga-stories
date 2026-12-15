# Metadata-only entries travel as Entry

## Summary

Feed discovery and bookmark import pass an `Article` for an entry that has only
metadata. `Article` is defined as a loaded, content-bearing Entry. Pass an
`Entry` when metadata is all there is.

### Evidence and examples

- Both create entries through `write_initial_entry`, which writes frontmatter
  only and returns the `Article` read from that file
  (`crates/xaga-core/src/persistence/entries.rs:185-238`).
- Bookmark import returns `added: Vec<Article>`
  (`crates/xaga-core/src/persistence/bookmarks.rs:188-211`), and the feed
  functions return `(Feed, Vec<Article>)`
  (`crates/xaga-core/src/persistence/feeds.rs:130`, `:270`).
- The embedded text is the summary, or the body when there is no summary
  (`crates/xaga-core/src/embeddings/row.rs:28-34`).

## Sequencing

Part 3 of `record-types`, after part 2.

## Requirements

- Feed discovery and bookmark import return and queue `Entry`.
- `Payload` gains an `Entry` variant.
- A metadata-only entry is persisted and indexed as it is today, including its
  read status, color and tags.
- An `Entry` in the payload builds no annotation rows.
- Recovery sends a saved record with an empty body and no annotations as
  `Entry`, except a stored PDF's record, which it sends as `Article`.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/persistence/`
- `crates/xaga-core/src/embeddings/`
- `crates/xaga-core/src/recovery/`
- `src-tauri/src/commands/feed_ingest.rs`
- `src-tauri/src/native/bookmarks.rs`
