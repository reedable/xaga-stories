# Define Saved and Relevant

## Summary

Saved filters the items already in the current EntityList scope. Qualifying
items are tagged or bookmarked articles, articles with annotations, and
annotations as independent results. Topic results use a similarity threshold. Relevance orders those results by cosine
similarity to the Topic's embedding.

## Requirements

- Define Relevant and Similar in terms of result inclusion and ordering.

## References

- [Apply Saved consistently within EntityList scopes](https://github.com/reedable/xaga/pull/185)
- [Migrate manual Topic membership to tags](https://github.com/reedable/xaga/pull/186)
- `crates/xaga-core/src/query/topics.rs`
- `docs/architecture/library/organization_model.md`
