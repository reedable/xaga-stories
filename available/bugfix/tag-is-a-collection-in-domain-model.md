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
- "Choosing another collection closes it and leaves Tags browsing"
  (`docs/architecture/interface/list_view.md`, Tag header menu) sets Tags apart
  from collections.
- `isCollection` "accepts either a managed collection or a Site"
  (`docs/architecture/interface/type_identity.md`, Type guards).
- The User Guide sets Tags beside collections: "Browse collections and tags" and
  "like Feeds and Topics" (`docs/user_guide.md`, Tags).

## Requirements

- The Organization model defines Collection to include Tag, wherever it lists
  what a Collection is.
- No document states or implies that a Tag is not a Collection. The sentence in
  Pins and Shortcuts is removed, and the Tag shortcut text follows from the new
  definition.
- The Organization model's selection and editing text covers Tags wherever it
  names Feed, Topic, and Site as the Collections.
- `list_view.md` no longer sets Tags apart from collections in the sentence
  above.
- `type_identity.md` describes `isCollection` so that a Tag is a Collection.
- The User Guide describes Tags as Collections where it separates them from
  Feeds, Topics, and Sites.

## References

- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Pins](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Type identity](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/type_identity.md)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
