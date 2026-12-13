# Spike: Targeted updates for Entry embeddings

## Decision

Should Xaga save newly computed Entry embeddings by updating the embedding
fields on the existing LanceDB row, or keep deleting and reinserting the whole
row?

## Current behavior

The `EmbedEntry` job reads the existing Entry row to check whether its vector can
be reused. When it computes a new vector, it builds a replacement row, copies
state and membership fields from the existing row, then deletes and reinserts
the row. The delete also clears any duplicate rows for that ID. Xaga already
uses targeted updates for unread state and color.

## Investigation

- Check whether a targeted update can write the vector and its associated
  metadata together while preserving checksum gating and leaving other fields
  untouched.
- Determine how a targeted update should handle missing or duplicate rows and
  how an interrupted run resumes from durable state.
- Compare targeted updates with the current write path during a full rebuild
  and incremental embedding jobs. Measure index write time separately from
  embedding compute, and verify that foreground work stays responsive.
- Recommend adopting targeted updates or retaining whole-row replacement based
  on correctness and measured write costs.

## References

- `crates/xaga-core/src/embeddings/service.rs`
- `crates/xaga-core/src/embeddings/pipeline.rs` (`store_entry_vector`)
- `crates/xaga-core/src/embeddings/db/mutations.rs` (`upsert` and `set_entry_column`)
- [Fresh-reindex memory investigation](../../available/spike/fresh-reindex-memory-ceiling.md)
