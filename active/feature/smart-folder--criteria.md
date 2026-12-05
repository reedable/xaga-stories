# Save and evaluate Smart Folder criteria

## Summary

Store named Smart Folders per library and derive their contents from the
saved criteria and the current library.

## Sequencing

Land this story before [Smart Folders in Shortcuts](smart-folder--shortcuts.md).

## Requirements

- Save a name and criteria for each Smart Folder. Resolve Topics and Tags
  by stable ID and display their current names.
- Combine supplied criteria with AND: membership in every selected Topic,
  every selected Tag, the selected Read or Unread status, any selected color,
  the selected Text or PDF document type, and the relative or absolute date
  range. An omitted criterion leaves that dimension unrestricted.
- Evaluate annotations as Read and Text, regardless of the parent article’s
  reading status or document type. They can match Read or Text criteria and
  cannot match Unread or PDF criteria.
- Derive the unread count from the saved criteria and current reading state.
  Count each matching unread Entry once. Annotations contribute zero. The
  count is independent of temporary EntityList filters. A folder with a
  saved Read criterion has zero unread matches.
- Reuse the Topic browsing membership logic so future changes to that logic
  apply automatically. Use direct Tag assignments.
- Use the same effective-date helper for display and Smart Folder evaluation.
  For an Entry, use the first valid timestamp in this order: updated,
  published, created. For other entities, check updated, then created.
  Skip missing, invalid, and Unix epoch timestamps, as the display helper
  already does. Fix the helper to stop at the first usable timestamp.
- Include both selected dates in an absolute range in the local time zone.
  Match from the start of the first day up to, but excluding, the start of
  the day after the last day. Evaluate rolling ranges by elapsed time when
  the folder is opened, as in Reading History.
- Resolve Tag criteria against the current visible registry IDs. Once an
  accepted merge exposes only the survivor, the losing ID is unavailable
  to the folder, including while conversion is still running.
- Report missing Topic or Tag references as an Error and identify the
  affected criteria. A Tag merge retires only the losing ID for this purpose.
  Preserve the saved criteria until the user edits them.
- Increment the library storage minor version while the app remains at major
  version 0.

- Evaluate saved Entries and annotations, the same entity types used by All
  items. Use local persisted PDF presence for the PDF criterion without opening
  the article or consulting its URL extension. A saved Entry without a stored
  PDF is Text. Use the existing 7-day and 30-day History periods for the initial
  rolling range choices.

## Remaining work

- Implement storage, evaluation, and lookup of folders referencing a Topic
  or Tag. Follow the library writer and read-only rules and document the
  storage and upgrade behavior.
- Verify mixed criteria, relative and absolute dates, shared Topic and date
  semantics, renames, deleted references, and both sides of a Tag merge.
  Verify an Entry with all three dates uses updated, an Entry with no valid
  updated date uses published, and an Entry with neither uses created.
  Assert that display and filtering use the same effective date. Verify an
  annotation on an unread PDF matches Read and Text, but neither Unread nor PDF.
  Verify a late timestamp on the last selected day matches and midnight on
  the following day falls outside the range, including across a daylight
  saving transition.

## References

- [Organization model](../../../xaga/main/docs/architecture/library/organization_model.md)
- [Display date precedence](../../../xaga/main/src/utils/formatDate.ts)
- [Library pins](../../../xaga/main/docs/architecture/library/pins.md)
