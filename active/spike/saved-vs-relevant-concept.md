# Define Saved and Relevant

## Summary

Saved filters the items already in the current EntityList scope. Qualifying
items are tagged or bookmarked articles, articles with annotations, and
annotations as independent results. Topic queries currently combine semantic
matches with manually assigned items. Relevance orders that union by cosine
similarity to the Topic's own embedding.

## Requirements

- Define Relevant and Similar in terms of result inclusion and ordering.

## References

- [Apply Saved consistently within EntityList scopes](../../available/feature/saved-qualification-in-entity-list.md)
- [Migrate manual Topic membership to tags](../../available/feature/migrate-manual-topic-membership-to-tags.md)
- `crates/xaga-core/src/query/topics.rs`
- `docs/architecture/library/organization_model.md`
