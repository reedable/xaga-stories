# Deleting or merging a Tag leaves it in Smart Folder criteria

## Summary

Deleting a Tag, or merging Tags, only warns about the Smart Folders that
reference it. The folders keep the retired ID, show it as an unavailable Tag,
and cannot be used until the user edits their criteria. Update the folders'
criteria as part of the operation instead.

### Evidence and examples

- `SmartFolderImpact` warns that the listed folders "will need new criteria
  before you can use them again" (`src/components/SmartFolderImpact.tsx`).
- `delete_tag` mutates only the tag store
  (`crates/xaga-core/src/library_writer/submission.rs:576`). `merge_tags` only
  checks the folders the user was shown (`crates/xaga-core/src/tags/merge.rs:68`
  via `smart_folders::require_impact`). Neither edits
  `metadata/smart-folders.json`.
- `docs/architecture/library/organization_model.md` ("Smart Folder criteria")
  states that evaluation preserves the saved IDs of an unavailable definition.
- `SmartFolderDialog` lists a saved, unavailable Tag as "Unavailable Tag (id)"
  and shows "Remove it from the criteria to use this folder"
  (`src/components/dialogs/SmartFolderDialog.tsx:166-171`, `:193-200`).

## Requirements

- Deleting a Tag removes its ID from the `tagIds` of every Smart Folder that
  references it.
- Merging Tags replaces the losing Tag's ID with the survivor in every Smart
  Folder that references it. A folder that references both the survivor and the
  losing Tag keeps the survivor once.
- A folder left with no criteria of any kind by the deletion matches every item,
  as any folder with no criteria does today. The
  confirmation warning says so, and the folder is not removed or blocked.
- Saving a Smart Folder keeps only the Tag IDs that exist in the registry when
  the save is processed and drops the rest. A save from a dialog opened before
  a Tag was deleted therefore cannot restore the retired ID.
- The delete and merge confirmations still name the affected folders, and the
  confirmed folder list is still checked. Change the warning copy to say what
  will happen to the folders' criteria: removal for a delete, replacement by the
  survivor for a merge.
- An interruption during the operation leaves no folder referencing a retired
  Tag after recovery. The operation's documentation states what can remain, which
  checkpoint supports retry, and how recovery repairs it, including after an
  abrupt interruption.
- Update `organization_model.md`, `list_view.md` ("Smart Folders"), and
  `pins.md` where they describe a Tag's retirement leaving saved IDs in a
  folder.

## Out of scope

- Topic deletion and its effect on Smart Folders.
- A folder's criteria that become unavailable by other means, such as an edit to
  `metadata/smart-folders.json`.

## References

- [Smart Folder store](../../../../xaga/main/crates/xaga-core/src/smart_folders.rs)
- [Tag merge](../../../../xaga/main/crates/xaga-core/src/tags/merge.rs)
- [Smart Folder impact warning](../../../../xaga/main/src/components/SmartFolderImpact.tsx)
- [Organization model](../../../../xaga/main/docs/architecture/library/organization_model.md)
- [Smart Folder shortcuts](../../../../xaga/main/docs/architecture/library/pins.md)
