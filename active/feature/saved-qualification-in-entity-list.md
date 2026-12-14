# Apply Saved consistently within EntityList scopes

## Summary

Saved helps people return to articles, stored PDFs, and annotations they
deliberately kept. Apply one qualification rule within each EntityList scope
and show annotations as independently selectable results.

## Requirements

- Treat Saved as a subset of All for the same collection and text and tag
  filters. Switching to Saved preserves collection scope and sort order.
- Include an article or stored PDF when its Entry has a tag, a bookmark, or
  at least one annotation. Include annotations as their own rows when they
  are in scope. Each annotation retains its own identity, tags, and navigation
  to the selected passage.
- Apply the rule wherever EntityList exposes Saved, including All Items,
  Feeds, Sites, Topics, Tags, Smart Folders, and History. Preserve each
  collection's existing All membership. Tagging an annotation qualifies its
  parent through the presence of the annotation, while tag scope still
  follows direct assignments.
- Keep the rule consistent across indexed and file-backed paths where
  supported. Returning to or refreshing Saved after a tag, bookmark, or
  annotation edit reflects the resulting qualification.
- Verify tagged-only, bookmarked-only, annotated-only, and untouched articles,
  including removal of the last qualifying action. Verify that an article
  and its annotation can both appear when both are in scope. Verify that a
  tagged article below a Topic's threshold stays outside that Topic's Saved
  results when it has no manual membership.
- Update the domain documentation and user guidance for Saved.
- Offer Unread, Saved, and All in Tag collections. Apply Unread within the
  selected tag scope, including when navigation retains the Unread filter.
  A tagged article marked unread appears when the list is refreshed. A tag
  collection with no unread articles shows an empty Unread list. Saved and
  All return the same rows because direct tag assignment qualifies every item.

## References

- `docs/architecture/interface/list_view.md`
- `docs/architecture/library/organization_model.md`
- `crates/xaga-core/src/query/filter.rs`
- `src/components/list/useEntityListData.ts`
