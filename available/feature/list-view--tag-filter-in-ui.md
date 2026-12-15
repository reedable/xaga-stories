# Match the ListView tag filter in the UI

## Summary

The ListView tag pills send the selected tag IDs and the IDs of the collection's
articles and annotations to the Rust layer, which returns the matching IDs. Make
the UI do the match, using the tag IDs that each article and annotation in the
ListView carries.

### Evidence and examples

- `filterScopeTags` calls `platform.listTagEntities` with the selected tag IDs
  and the IDs of the loaded articles and annotations, then keeps those that
  come back (`src/components/list/useEntityListData.ts:350-365`, called from
  `:466`). The Tauri command is `list_tag_entities`
  (`src-tauri/src/commands/tags.rs:274`).
- `Entry` and `Annotation` carry `tag_ids` in Rust and `tagIds` in the UI, and
  no UI code reads them (`src/platform/native/payloads.ts:137-141`, `:183-187`;
  see the story linked under References).
- The articles and annotations in the ListView do not carry them: the Rust
  `ListEntity` (`crates/xaga-core/src/types.rs:71-84`) and `ListEntitySchema`
  (`src/platform/native/payloads.ts:198-209`) have no tag IDs, so
  `toListEntity` builds them without `tagIds`.

## Sequencing

Start after `entity-types--1-tag-ids` has landed (PR #191, merged).

## Requirements

- Every article and annotation that a ListView query returns carries its tag
  IDs.
- With tag pills selected, the UI keeps an article or annotation only if it
  carries every selected tag ID. The pills no longer call `list_tag_entities`.
- The results match today's: the tag IDs of an article and of its annotations
  are independent, and an article or annotation matches a tag in an active
  merge by either identity, as `list_tag_entity_groups` does.
- Remove the `entityIds` argument of `listTagEntities` and
  `list_tag_entity_groups_in_scope` when no other caller uses it.
- Measure the added size of the ListView payload and the ListView's memory at
  the design scale with `file_backed_browsing_at_design_scale`
  (`docs/development/verification.md`, "Design-scale benchmarks"), using
  fixture articles that have tags. Record the result in
  `docs/architecture/runtime/design_scale.md`.
- Update "Filtering within a collection" in
  `docs/architecture/interface/list_view.md`, which describes the scoped tag
  query and its 1,024-ID limit, and the tag query scaling section of
  `docs/architecture/runtime/design_scale.md`.
- Give the capture platform's list fixtures tag IDs, and extend the browser
  tests for the pills. Run the checks required by
  [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md).
- The change does not alter the library storage model.

## Out of scope

- Tags browsing (the Tags options in the header and the Tags section of the
  Sidebar), whose collection is still queried by tag ID.
- Changing what the pills match or how they look.

## References

- [ListView data loading](../../../../xaga/main/src/components/list/useEntityListData.ts)
- [List payload schema](../../../../xaga/main/src/platform/native/payloads.ts)
- [Tag IDs on Entry and Annotation](../../active/feature/entity-types--1-tag-ids.md)
- [ListView behavior](../../../../xaga/main/docs/architecture/interface/list_view.md)
- [Design scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
