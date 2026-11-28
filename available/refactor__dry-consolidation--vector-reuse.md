# Share the embedding vector reuse rule

## Summary

Article, Topic, and Feed vector jobs each check for a stored vector whose
checksum matches the current embedding input. Share that eligibility rule.

## Requirements

- Compute a vector when none is stored or the input checksum differs.
- Preserve Article's metadata-only gate and annotation embedding.
- Preserve Feed's row-kind check and its ability to write changed pin or
  date metadata while reusing the vector.
- Preserve row writes, error handling, and priorities.

## Remaining work

- Share the vector eligibility check in the embedding job paths.
- Verify absent, pending, stale, and reusable vectors. Cover metadata-only
  Articles, Feed kind mismatches, and Feed pin or date updates.

## References

- [Embedding jobs](../../xaga/crates/xaga-core/src/embeddings/pipeline.rs)
