# Article and Entry carrier boundary

## Summary

Feed discovery and bookmark import use `Article` as a carrier for entries whose article data is incomplete. This violates the domain definition of `Article` as a loaded, content-bearing entry. Determine how these workflows should represent and carry the available data.

### Evidence and examples

`Article` is defined as a loaded, content-bearing Entry
(`crates/xaga-core/src/domain.rs:364`). Feed discovery and bookmark import create
entries through `write_initial_entry`, which writes frontmatter only: source,
title, aliases, creation, tags, read state, color, and optional published,
updated, and summary values
(`crates/xaga-core/src/persistence/entries.rs:185–238`). It then returns the
`Article` read from that file. Bookmark import returns these as
`BookmarkImportResult.added: Vec<Article>`
(`crates/xaga-core/src/persistence/bookmarks.rs:188–211`), and the feed functions
return `(Feed, Vec<Article>)` (`persistence/feeds.rs:130`, `:270`). The jobs
`UpsertEntry` and `EmbedEntry` carry the `Article`
(`crates/xaga-core/src/embeddings/service.rs:102`, `:144`). The embedded text is
the entry's summary, or the body when there is no summary
(`crates/xaga-core/src/embeddings/row.rs:28–34`).

## Requirements

- Do not construct or carry an `Article` without complete article data.
- Support persistence and indexing of entries created from metadata-only sources.
- Keep domain types and job payloads consistent with their declared meaning.

## Remaining work

- Trace where consumers depend on article-only fields. The creation sites are listed in Evidence and examples; `article_embed_text` is one known consumer.
- Identify options for representing and indexing the available entry data, with their effects on persistence return types and embedding job payloads.
- Replace this spike with implementation tasks after that decision. Implementation applies the chosen representation consistently across the affected workflows.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/persistence/entries.rs`
- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/row.rs`
