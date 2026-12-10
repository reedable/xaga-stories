# Create and manage Smart Folders in Shortcuts

## Summary

Let users create, open, edit, and remove Smart Folders from Shortcuts,
alongside regular Folders.

## Sequencing

Start after [document indexing control](../enhancement__document-indexing-control.md)
lands.

## Requirements

- Rename Group to Folder in the UI. Use the existing Shortcuts section
  header action to offer Folder and Smart Folder as creation choices.
- Open a Smart Folder from Shortcuts to show its matches in EntityList.
  Apply existing ListView update rules. Show Smart Folders only while
  indexing is enabled, like other Shortcuts.
- Use the derived unread count for the shortcut badge, unread sorting, and
  group totals under the existing Shortcuts rules. Update after membership
  or reading status changes. An unresolved criterion leaves the count
  unavailable and shows the folder’s Error state.
- Let users inspect and edit saved criteria, rename a Smart Folder, and
  remove it while preserving all matching items. Respect read-only access.
- Before deleting a Topic or Tag or merging Tags, name the Smart Folders
  that reference an ID that will be retired. Folders that reference only
  the surviving ID remain usable.
- Preserve the existing Tag merge survivor rule based on indexed assignment
  populations at acceptance, with the destination winning ties. Ensure the
  confirmation covers the folders affected by the actual losing ID, including
  if the predicted impact changes before acceptance.
- Keep affected Smart Folders visible with an informational Error state.
  Explain which criterion requires an edit. The folder remains unusable
  until the user updates its criteria. Apply that Error state to the open
  list too. The deletion or merge warning is the
  point at which Xaga calls for attention.

- Smart Folder shortcuts participate in the existing ordered, nested shortcut
  tree. Create them at the root through the header action and use the normal
  move controls for placement. Rename Group to Folder within Shortcuts. Apply the existing Folder removal pattern to Smart Folders. The same
  removal action removes the folder and its shortcut while preserving the
  matching items.
- If affected folders or the losing Tag ID change between preview and acceptance,
  refresh the warning and require confirmation before persisting the merge.

- Add the Smart Folder target to the durable pin schema and increment the
  library storage minor version while the app remains at major version 0.

- Only the saved folder criteria define its results. Open the folder with
  the transient reading filter at All, without changing the filter saved
  for other Collections. A successful criteria edit refreshes the open
  folder. Routine membership and reading-status changes update counts
  while the open list follows normal ListView stability until refreshed.
- Removing the open Smart Folder takes the list to All items and keeps any
  readable item open. Back and Forward skip the removed folder destination.
  If the open folder instead enters Error, keep it selected, replace the
  result rows with the Error state, and keep any readable item open.
- Write the folder definition before adding its shortcut. Remove its shortcut
  before removing its definition. Recover or retry interrupted operations
  idempotently so a completed operation leaves both records present or
  both absent. Preserve matching items throughout.
- A folder in Error shows an unavailable count. Apply the existing shortcut
  projection for unresolved targets: it contributes zero to unread sorting
  and group totals.
- Recheck affected folders before accepting Topic or Tag deletion as well as
  Tag merge. If impact changes, update the warning and reconfirm before writing.

## Remaining work

- Implement creation, navigation, editing, and Error presentation in
  Shortcuts, and add the impact information to deletion and merge warnings.
- Verify creation choices, criteria edits, navigation, indexing off,
  read-only behavior, and repair after deletion or merge. Update the User
  Guide and relevant architecture docs.

## References

- [Smart Folder criteria](../../../../xaga/main/docs/architecture/library/organization_model.md#smart-folder-criteria)
- [Shortcuts header](../../../../xaga/main/src/components/sidebar/ShortcutList.tsx)
- [ListView behavior](../../../../xaga/main/docs/architecture/interface/list_view.md)
