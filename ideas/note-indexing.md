# Index Notes

`Note` is a content entity with no web presence
(`crates/xaga-core/src/domain.rs`). Notes are not indexed: the embedding service
has no job for them, and nothing writes an index row for a `Note`. This is a gap;
Notes will need to be indexed.
