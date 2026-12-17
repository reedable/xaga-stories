# Make the Smart Folder criteria controls clear to use

## Summary

The Smart Folder dialog's Topics, Tags, and Colors controls are multi-selects
that mark a selected option only with a slightly different background shade,
which is hard to see and to operate. Read status is a dropdown for three
options. The dialog also does not say which fields
are required or what an unselected field does.

### Evidence and examples

- Topics, Tags, and Colors are MUI `select` fields with `multiple`, and their
  options are plain `MenuItem`s with no other selected-state cue
  (`src/components/dialogs/SmartFolderDialog.tsx:96-121`).
- The single-value fields (Read status, Document type, Date) show "Any" or
  "Any time" when unset. The multi-selects show nothing when unset.
- Only Name is required, and an absolute date range needs both dates
  (`SmartFolderDialog.tsx:65-68`, `:77`, `:286`). Nothing in the dialog says
  so. A folder with no criteria at all can be saved.
- Matching combines the criteria: an entity must be in every selected Topic and
  carry every selected Tag (`docs/architecture/library/organization_model.md`,
  "Smart Folder criteria"), and a color criterion matches any selected color
  (`crates/xaga-core/src/smart_folders.rs:553-555`). The dialog's labels are
  "In all of these Topics", "Has all of these Tags", and "Any of these colors".
  An unset criterion adds no restriction.
- The ListView filter already provides the target interaction: an
  `Autocomplete` with removable tag chips
  (`src/components/list/EntityListHeader.tsx:424-470`;
  `docs/architecture/interface/list_view.md`, "Filtering within a collection").

## Requirements

- Topics, Tags, and Colors use the ListView filter's interaction: a text input
  shows each selection as a removable chip. Typing narrows the suggestions,
  which exclude chips already selected. Up/Down and Enter choose a suggestion,
  choosing one clears the typed text, and the chip controls and Backspace remove
  a selection. A selection is identifiable by its chip, not by a background
  shade.
- The three controls behave the same.
- Read status is a radio group with the options Any, Unread, and Read, with Any
  selected when unset. Document type and Date stay dropdowns.
- When nothing is selected in a criterion, the control says so, using wording
  consistent with the "Any" wording of the single-value fields.
- The dialog marks Name as required and every criterion as optional, and says
  what an unset criterion does and that the set criteria all must match.
- A saved Topic or Tag that no longer exists appears as a removable chip with
  the dialog's current label, "Unavailable Topic (id)" or "Unavailable Tag (id)",
  and the current alert stays. Removing the chip removes it from the criteria, and
  it is not offered again as a suggestion.
- Keyboard and screen-reader operation are preserved.
- Update the Smart Folder documentation to describe the controls and the
  required and optional fields.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
the selected state does not rely on color alone, the controls operate by
keyboard, focus stays visible, and a screen reader announces each option's
selected state and each criterion's unset state. Verify with the keyboard and a
screen reader in the dialog.

## Out of scope

- Changing which criteria exist or how they combine.
- Changing Document type or Date from dropdowns.
- Whether a folder with no criteria can be saved (see
  [smart-folder--retired-tag-criteria](../bugfix/smart-folder--retired-tag-criteria.md),
  which raises the same question).
- The order of the options
  ([tag-sort--smart-folder-dialog](../../available/bugfix/tag-sort--smart-folder-dialog.md)).

## References

- [Smart Folder dialog](../../../../xaga/main/src/components/dialogs/SmartFolderDialog.tsx)
- [ListView filter](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [Smart Folder criteria](../../../../xaga/main/docs/architecture/library/organization_model.md)
- [Accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
