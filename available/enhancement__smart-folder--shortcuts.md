# Create and manage Smart Folders in Shortcuts

## Summary

Let users create, open, edit, and remove Smart Folders from Shortcuts,
alongside regular Folders.

## Sequencing

Start after [Smart Folder criteria](enhancement__smart-folder--criteria.md)
lands.

## Requirements

- Rename Group to Folder in the UI. Use the existing Shortcuts section
  header action to offer Folder and Smart Folder as creation choices.
- Open a Smart Folder from Shortcuts to show its matches in EntityList.
  Apply existing ListView update rules. Show Smart Folders only while
  indexing is enabled, like other Shortcuts.
- Let users inspect and edit saved criteria, rename a Smart Folder, and
  remove it while preserving all matching items. Respect read-only access.
- Before deleting a Topic or Tag or merging Tags, name the Smart Folders
  that reference an ID that will be retired. Folders that reference only
  the surviving ID remain usable.
- Keep affected Smart Folders visible with an informational Error state.
  Explain which criterion requires an edit. The folder remains unusable
  until the user updates its criteria. The deletion or merge warning is the
  point at which Xaga calls for attention.

## Remaining work

- Implement creation, navigation, editing, and Error presentation in
  Shortcuts, and add the impact information to deletion and merge warnings.
- Verify creation choices, criteria edits, navigation, indexing off,
  read-only behavior, and repair after deletion or merge. Update the User
  Guide and relevant architecture docs.

## References

- [Shortcuts header](../../xaga/src/components/sidebar/ShortcutList.tsx)
- [ListView behavior](../../xaga/docs/architecture/list_view.md)
