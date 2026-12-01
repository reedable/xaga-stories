# Filter the current EntityList by text and tags

## Summary

Let users narrow the current list by tag without leaving its collection.
Combine the existing text Filter and tag selection in one input.

### Evidence and examples

While browsing a Feed, type a tag name and choose **Research** from the
suggestions. The tag becomes a pill in the filter input. Add free text
`protocol` to show only Feed members tagged Research that also match the
text. Adding another tag narrows the result further.

## Sequencing

Land this story before the [Sidebar and EntityList filter review](spike__tags--filter-cohesion.md).

## Requirements

- Offer matching library tags as the user types in the ListView filter.
  Selecting a suggestion adds a removable pill for that tag and applies it
  to the existing list scope. Typing without selecting a suggestion
  continues to filter by free text.
- Combine the existing list scope and other active filters with the free
  text and every selected tag using AND. Preserve existing text matching.
- Match direct tag assignments on each entity. An article’s tags do not
  satisfy a filter for its annotation, and an annotation’s tags do not
  satisfy the filter for its parent article.
- Support the filter in All items, Feed, Topic, and Site lists. Editing the
  filter keeps the current collection selected and follows the existing
  ListView behavior for explicit filter changes.
- Support keyboard selection and removal of tags. Preserve text filtering
  where tag browsing is unavailable, including with indexing disabled.

## Remaining work

- Integrate tag typeahead and pills into the shared ListView filter.
  Apply the combined predicate to each supported list query.
- Verify free text alone, tags alone, mixed filters, multiple tags,
  removing a pill, no matches, keyboard interaction, and keeping the
  current collection selected. Cover direct annotation assignments and
  indexing disabled.
- Document the combined filter in the User Guide and ListView architecture.

## References

- [ListView behavior](../../xaga/docs/architecture/list_view.md)
- [Direct tag assignments](../../xaga/docs/architecture/tags.md)
- [List data loading](../../xaga/src/components/list/useEntityListData.ts)
