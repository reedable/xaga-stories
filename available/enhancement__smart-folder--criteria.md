# Save and evaluate Smart Folder criteria

## Summary

Store named Smart Folders per library and derive their contents from the
saved criteria and the current library.

## Sequencing

Land this story before [Smart Folders in Shortcuts](enhancement__smart-folder--shortcuts.md).

## Requirements

- Save a name and criteria for each Smart Folder. Resolve Topics and Tags
  by stable ID and display their current names.
- Combine supplied criteria with AND: membership in every selected Topic,
  every selected Tag, the selected Read or Unread status, any selected color,
  the selected Text or PDF document type, and the relative or absolute date
  range. An omitted criterion leaves that dimension unrestricted.
- Reuse the Topic browsing membership logic so future changes to that logic
  apply automatically. Use direct Tag assignments.
- Share the effective-date precedence rule with display. The current order
  is updated, published, then created. Evaluate relative ranges when the
  folder is opened.
- Report missing Topic or Tag references as an Error and identify the
  affected criteria. A Tag merge retires only the losing ID for this purpose.
  Preserve the saved criteria until the user edits them.
- Increment the library storage minor version while the app remains at major
  version 0.

## Remaining work

- Implement storage, evaluation, and lookup of folders referencing a Topic
  or Tag. Follow the library writer and read-only rules and document the
  storage and upgrade behavior.
- Verify mixed criteria, relative and absolute dates, shared Topic and date
  semantics, renames, deleted references, and both sides of a Tag merge.

## References

- [Organization model](../../xaga/docs/architecture/organization_model.md)
- [Display date precedence](../../xaga/src/utils/formatDate.ts)
- [Library pins](../../xaga/docs/architecture/pins.md)
