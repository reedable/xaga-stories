# Metadata-only articles travel as Entry

## Summary

Feed discovery and bookmark import pass an `Article` for an article that has only
metadata. `Article` is defined as a loaded, content-bearing Entry. Pass an
`Entry` when metadata is all there is.

### Evidence and examples

- Both create articles through `write_initial_entry`, which writes frontmatter
  only and returns the `Article` read from that file
  (`crates/xaga-core/src/persistence/entries.rs:185-238`).
- Bookmark import returns `added: Vec<Article>`
  (`crates/xaga-core/src/persistence/bookmarks.rs:188-211`), and the feed
  functions return `(Feed, Vec<Article>)`
  (`crates/xaga-core/src/persistence/feeds.rs:130`, `:270`).
- The embedded text is the summary, or the body when there is no summary
  (`crates/xaga-core/src/embeddings/row.rs:28-34`).

## Sequencing

Part 3 of `entity-types`, after part 2.

## Requirements

- Feed discovery and bookmark import return and queue `Entry`.
- `Payload` gains an `Entry` variant.
- A metadata-only article is persisted and indexed as it is today, including its
  read status, color and tags.
- An `Entry` in the payload builds no annotation rows. Its upsert still removes
  annotation rows the index holds for it, as an `Article` upsert does today
  (`crates/xaga-core/src/embeddings/pipeline.rs:389-391`, `:168-174`). Like an
  `Article` upsert, it first rereads the file's annotations when the entry has
  queued annotation work (`crates/xaga-core/src/embeddings/service.rs:959-961`),
  so it never removes an annotation added after the entry was read.
- `is_trashed` moves from `Article` to `Entry`. `Article` keeps it through the
  `Entry` it contains, so an `Entry` in Trash is indexed as in Trash.
- Recovery sends a saved article with an empty body and no annotations as
  `Entry`. An empty body is exactly empty, not whitespace, so the checksum stays
  the one computed from the `Article` (`crates/xaga-core/src/embeddings/row.rs:28-34`).
  This covers every recovery path: incremental, the fresh-index bulk insert
  (`bulk_insert_articles`, `crates/xaga-core/src/recovery/dispatch.rs:215`) and
  CLI recovery (`crates/xaga-core/src/recovery/inline.rs`).
- Update the module comment in `crates/xaga-core/src/embeddings/row.rs`, which
  names only `Article` and `Topic`.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/persistence/`
- `crates/xaga-core/src/embeddings/`
- `crates/xaga-core/src/recovery/`
- `src-tauri/src/commands/feed_ingest.rs`
- `src-tauri/src/native/bookmarks.rs`
