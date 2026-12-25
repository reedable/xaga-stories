# Share one Tag selection rule in core

## Summary

Tag browsing, the library filter, and Smart Folders each decide whether a selected
Tag can be used and which Tag IDs it matches. Replace the three versions with one
rule in `xaga-core`.

### Evidence and examples

These results come from reading the code at `e61dcf6d`. A core test confirms the
Smart Folder result during a merge; the other results have not been tested.

| Selected Tag | Tag browsing | Library filter | Smart Folder |
| --- | --- | --- | --- |
| Being deleted, or not in the registry | Matches nothing | Matches nothing | `MissingCriteria` |
| Survivor of an unfinished merge | Matches both Tags | Matches both Tags | Matches both Tags |
| Losing Tag of an unfinished merge | Matches both Tags | Matches nothing | `MissingCriteria` |

- Tag browsing's version is `selected_ids` and `selected_groups` in
  `src-tauri/src/commands/tags.rs`. It is logic in the command layer, which
  `layer_ownership.md` assigns to core.
- The library filter's version is `context` in `query/library_filter.rs`. The Smart
  Folder version is in `evaluate_within` in `smart_folders.rs`.
- `count_tags` and `match_library` each build the same map from merging Tag IDs to
  the survivor.
- A merge replaces the losing ID in Smart Folders as its last step, so a folder that
  uses the losing Tag is unavailable until then.

## Requirements

- One rule in core decides whether each selected Tag can be used and which Tag IDs it
  matches. Tag browsing, Tag unread counts, the library filter, and Smart Folders use
  it.
- A Tag that is being deleted or is not in the registry cannot be used. Tag browsing
  and the library filter then match nothing, and a Smart Folder reports which Tags
  are missing.
- The survivor of an unfinished merge matches items with either Tag.
- The losing Tag of an unfinished merge resolves to the survivor everywhere, so it
  matches items with either Tag. A Smart Folder saved with the losing Tag stays
  available during the merge and shows the survivor's name.
- Selecting both Tags of an unfinished merge gives the same result as selecting the
  survivor.
- One implementation in core maps merging Tag IDs to the survivor for Tag counts.
- Reading a selection never changes the Tag registry or a saved Smart Folder.
- Tests cover each row of the table for every caller, with Match all and Match any
  for Smart Folders. The test
  `merge_retires_only_losing_id_and_keeps_old_labels_matching_survivor` expects the
  new Smart Folder result.
- `tags.md`, `organization_model.md`, and `list_view.md` describe the shared rule.
  Only the survivor can be chosen when editing a Smart Folder, as now.

## References

- [Tag commands](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/tags.rs)
- [Library filter](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/query/library_filter.rs)
- [Smart Folders](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/smart_folders.rs)
- [Tag registry](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/tags.rs)
- [Layer ownership](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/layer_ownership.md)
- [Tag query API](https://github.com/reedable/xaga/blob/main/docs/architecture/library/tags.md#tag-query-api)
- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [List view](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#smart-folders)
- [Tag shortcuts](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md#tag-shortcuts-025)
