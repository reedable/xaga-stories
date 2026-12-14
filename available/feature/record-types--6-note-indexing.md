# Index Notes

## Summary

`Note` is a content entity with no web presence. Notes are not indexed. Index
them.

### Evidence and examples

- `Note` is defined in `crates/xaga-core/src/domain.rs:434-442`.
- The embedding service has no message for it, and nothing writes an index row
  for a `Note`.
- Nothing saves a `Note`: the library layout has no place for one, and Markdown
  writing refuses a reference to one (`crates/xaga-core/src/md.rs:415`).

## Sequencing

Part 6 of `record-types`, after part 2. Saving Notes must also exist first.

## Requirements

- A saved `Note` gets an index row and a vector through the `Upsert` and `Embed`
  messages.
- Recovery rebuilds Note rows from the saved library files.

## Out of scope

Saving and editing Notes.

## Remaining work

- Write the story for saving Notes. None exists.

## References

- `crates/xaga-core/src/domain.rs`
- `crates/xaga-core/src/embeddings/`
- `crates/xaga-core/src/recovery/`
- `docs/architecture/library/library_layout.md`
