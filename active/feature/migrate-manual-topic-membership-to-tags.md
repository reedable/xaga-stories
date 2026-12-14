# Migrate manual Topic membership to tags

## Summary

People manually add articles and annotations to Topics so they can find them
later, including items with little semantic similarity to the Topic. Convert
those associations to retrievable tag assignments and make Topic results
depend on the semantic scan.

## Sequencing

Stack this change on [Apply Saved consistently within EntityList scopes](saved-qualification-in-entity-list.md)
and merge Saved first so a migrated tag qualifies its article for Saved.

## Requirements

- In a one-time library upgrade, create a tag for each Topic with surviving
  manually assigned items and apply it to the directly assigned articles
  and annotations. Preserve existing tags and keep annotation assignments
  on the annotation. Similarity matches alone create no assignments.
- Use the existing tag name comparison rules to resolve collisions. Reuse
  the matching tag's identity and display name and add the migrated
  assignments once. Topics with the same comparison name share a tag.
- Skip confirmed missing targets without creating assignments. Surface read
  errors and keep the upgrade retryable.
- Verify that a migrated item below the Topic threshold is findable by its
  migrated tag and that the user can use the existing tag merge flow to
  consolidate that tag into another tag.
- Use the shared library upgrade workflow and increment the minor version.
  Verify an interrupted upgrade can resume without duplicate tags or
  assignments and that the upgraded library can find migrated items through
  both tag browsing and Saved.
- Retire the manual add and remove controls and the create-with-member flow
  in the release that migrates the associations. Keep ordinary Topic creation
  available. Remove manual membership from Topic results, leaving threshold
  inclusion and similarity ordering.
- Retire manual membership write and index maintenance paths after the last
  supported consumer moves off them. Keep the compatibility reads needed
  for the library upgrade.

## Out of scope

- Preserving the previous result sets of Smart Folders with Topic criteria.

## References

- `docs/architecture/interface/article_inspector.md`
- `docs/architecture/library/tags.md`
- `docs/architecture/library/library_version.md`
- `crates/xaga-core/src/query/topics.rs`
- `crates/xaga-core/src/smart_folders.rs`
