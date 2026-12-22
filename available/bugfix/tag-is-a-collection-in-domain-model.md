# State in the domain model that a Tag is a Collection

## Summary

A Tag is a Collection. The Organization model says otherwise: it defines
Collection as Feed, Topic, and Site, and states that a Tag is not one. A reader
who follows it treats Tags as a separate kind of thing, with their own actions,
their own menu, and their own scope rules, when they are a Collection like the
others.

### Evidence and examples

- `Collection` is defined as "the shared browsing type for Feed, Topic, and Site"
  (`docs/architecture/library/organization_model.md`, Collections and identity).
- "Selecting a collection opens the corresponding Feed, Topic, or Site list" and
  "Managed editing remains specific to Feed and Topic" (same section).
- "Tag is not a `Collection`, so a Tag shortcut opens Tags browsing for that tag"
  (same file, Pins and Shortcuts).
- The Tags list is described by comparison to the others: "as the Collection
  lists do" (same file, Tags).
- The pin store lists Tag targets beside Feed and Topic targets
  (`docs/architecture/library/pins.md`, Tag shortcuts).

## Requirements

- The Organization model defines Collection to include Tag, wherever it lists
  what a Collection is.
- No document states or implies that a Tag is not a Collection. The sentence in
  Pins and Shortcuts is removed, and the Tag shortcut text follows from the new
  definition.
- The Organization model's selection and editing text covers Tags wherever it
  names Feed, Topic, and Site as the Collections.
- The other documents that describe Collections or Tags agree with the
  Organization model.

## References

- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Pins](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md)
- [Tags](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md)
