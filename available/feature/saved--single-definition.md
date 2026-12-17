# One definition of Saved in the Rust layer

## Summary

The rule for whether an article or annotation is Saved is written in several
places, in Rust and in TypeScript. Give the Rust layer one authoritative
definition and make every other place use it or follow it, so that the Saved
count for collections adds no further copy. The meaning of Saved does not
change.

### Evidence and examples

- `Entry::is_saved`: a color, or `has_saved_associations`, or non-empty tags
  (`crates/xaga-core/src/domain.rs:241-246`).
- `has_saved_associations` is set differently per source: from the index row
  as tags or items (`crates/xaga-core/src/embeddings/db/schema.rs:292`), from a
  Markdown file as having annotations (`crates/xaga-core/src/md.rs:211`,
  `:229`), and to `false` in several constructors
  (`crates/xaga-core/src/embeddings/row.rs:201`,
  `crates/xaga-core/src/embeddings/pipeline.rs:771`).
- `SAVED_ENTRY`, a LanceDB filter: a color, a tag, or items
  (`crates/xaga-core/src/embeddings/db/queries.rs:253`). In a list that mixes
  articles and annotations, every annotation is Saved
  (`crates/xaga-core/src/embeddings/db/queries.rs:304-307`).
- `Filterable::is_saved`: for an article it calls `Entry::is_saved`, for any
  other kind it is true when `reference` is not empty
  (`crates/xaga-core/src/query/filter.rs:41-46`).
- Annotation rows are built with `is_saved: true` written in place
  (`src-tauri/src/commands/annotations.rs:105`,
  `crates/xaga-core/src/events.rs:151`,
  `crates/xaga-core/src/smart_folders.rs:514`).
- TypeScript decides Saved itself: `entry.isSaved ?? entry.color != null`
  (`src/components/list/newFeedList.ts:94-98`), and the Smart Folder list keeps
  an annotation, or an article that passes that check, under the Saved filter
  (`src/components/list/useEntityListData.ts:523-528`).
- The rule is also described in prose in
  `docs/architecture/library/organization_model.md` ("Saved").

## Sequencing

Land before `collections--saved-count`, which needs the definition.

## Requirements

- The Rust layer has one authoritative definition of Saved for articles and
  one for annotations. The documentation names where they are.
- Every Rust place that decides Saved uses the authoritative definition: the
  `Filterable` implementations, the Smart Folder and reading history checks,
  and the code that builds annotation rows.
- Every source that builds an `Entry` sets the inputs of the definition the
  same way. A source that cannot know them says so, as `Unknown` tags do.
- The LanceDB filter must remain a separate form of the rule. The
  documentation says which form is authoritative, and a test checks that both
  select the same articles and annotations for fixtures with a color, a tag,
  an annotation, and none of them.
- No TypeScript code decides whether an article or annotation is Saved. The
  UI reads `isSaved` from the payload, which carries it for every article and
  annotation the ListView shows.
- Saved means what it means today.
- Update "Saved" in `docs/architecture/library/organization_model.md`.
- Add or update tests, and run the completion gate in
  `docs/development/verification.md`.
- The change does not alter the library storage model.

## Out of scope

- The Saved count for collections.
- Changing what Saved means.

## References

- [Entry::is_saved](../../../../xaga/main/crates/xaga-core/src/domain.rs)
- [LanceDB queries](../../../../xaga/main/crates/xaga-core/src/embeddings/db/queries.rs)
- [Query filters](../../../../xaga/main/crates/xaga-core/src/query/filter.rs)
- [ListView data loading](../../../../xaga/main/src/components/list/useEntityListData.ts)
- [Organization model](../../../../xaga/main/docs/architecture/library/organization_model.md)
- [Saved count for collections](collections--saved-count.md)
