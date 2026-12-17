# Navigate to similar Topics from the Inspector

## Summary

Add a Topics view to the Inspector that lists Topics similar to the inspected
article or annotation and opens the selected Topic. The view only navigates. It
does not assign the inspected item to a Topic or change any Topic.

### Evidence and examples

The Inspector has two views, Related and Tags (`InspectorView` in
`src/components/content/Inspector.tsx`). Topic membership is derived: an article
or annotation belongs to a Topic when its similarity to the Topic's embedding
meets the Topic's saved threshold (`list_topic_entities` in
`crates/xaga-core/src/query/topics.rs`). The library upgrade converted former
manual Topic associations to tags, and no operation adds an item to a Topic.

## Requirements

- The Inspector offers a Topics view between Related and Tags for both
  articles and annotations.
- The view lists Topics whose similarity to the inspected article or
  annotation is at least the similarity threshold, ranked by similarity, using
  the Topics' stored embeddings. A Topic whose similarity equals the threshold
  is listed. It lists every such Topic, with no maximum. Each row shows the
  Topic's title only.
- The list shows similar Topics. It is not the list of Topics the article or
  annotation belongs to, because membership uses each Topic's own saved
  threshold.
- The similarity threshold is a read-only setting in `settings.json` (the
  `UserSettings` struct in `src-tauri/src/settings.rs`), 0.8 when absent. The
  view reads it from there and does not use `RELATED_THRESHOLD`. The setting
  has no Settings UI and no write path in this story.
- Selecting a Topic in the view selects it by updating the selection state, as
  selecting it in the Sidebar's Topics section does. It makes no other change to
  the Sidebar: it does not expand a section, scroll, or clear the Sidebar
  filter, and it does not require the Topic's row to be visible.
  - When the Inspector is in a drawer, the drawer closes.
  - When the Inspector is inline, nothing closes.
- The view has no control that assigns, removes, or edits Topic membership.
- The view shows distinct loading, empty, and unavailable states. Unavailable
  covers indexing off and embeddings not yet available. Related shows nothing
  in the empty and unavailable cases, so the Topics view does not copy it.
- If the query for the view fails, the Inspector reports the failure through
  the error sink, as it does for a failed lookup (`pushError` in
  `Inspector.tsx`). The message follows the UI copy rules for errors in the
  shared writing style.
- The view reloads when the inspected article or annotation changes. It
  refreshes on an embeddings change under the same condition as Related
  (`refreshOnEmbeddingChange` in `Inspector.tsx`).
- The selected Inspector view, its state, and its refresh when the inspected
  article or annotation changes follow the existing Inspector rules in
  [Inspector](../../../../xaga/main/docs/architecture/interface/article_inspector.md).
- Update the Inspector and ListView architecture documents, the User Guide,
  training, and the "Topics view" row in the Xaga terminology table, which
  currently describes a tab for choosing Topics.
- Add browser integration coverage for the view, and run the checks required by
  [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md).
- The change does not alter the library storage model.

## Compliance

- Accessibility: the view is usable by keyboard and screen reader, keeps focus
  visible and in a meaningful order, and does not rely on color alone. Verify
  these with the affected workflow. See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

## Out of scope

- Assigning an item to a Topic, or removing it from one.
- Changing how Topic membership is calculated.
- Creating or editing Topics from the Inspector.

## References

- [Inspector](../../../../xaga/main/src/components/content/Inspector.tsx)
- [Related view](../../../../xaga/main/src/components/content/RelatedEntityList.tsx)
- [Topic membership query](../../../../xaga/main/crates/xaga-core/src/query/topics.rs)
- [Related-entities query](../../../../xaga/main/crates/xaga-core/src/query/entities.rs)
- [Inspector behavior](../../../../xaga/main/docs/architecture/interface/article_inspector.md)
- [Organization model](../../../../xaga/main/docs/architecture/library/organization_model.md)
