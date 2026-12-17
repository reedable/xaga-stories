# Smart Folder dialog lists tag options in registry order

## Summary

The "Has all of these Tags" options in the Smart Folder configuration dialog
appear in the order the registry stores them. They should use the shared tag
sort that the ListView filter uses.

### Evidence and examples

- The dialog builds its options from `tags.map(...)` without sorting
  (`src/components/dialogs/SmartFolderDialog.tsx:193-194`). `TagsProvider`
  stores the tags as returned by `readTagStatus`
  (`src/providers/TagsProvider.tsx:43`), and `TagsContext` does not sort them.

## Sequencing

Part 2 of 3. Claim this story only after
[tag-sort--list-view-filter](tag-sort--list-view-filter.md) lands. That story
exports the sort.

## Requirements

- The dialog's available tag options use the sort exported by the first part,
  not a copy.
- Sorting changes only the displayed order, not the order saved in the
  registry or in the folder's criteria.
- Options for saved tags that are unavailable keep their current position and
  labels. This story is independent of
  [smart-folder--retired-tag-criteria](smart-folder--retired-tag-criteria.md),
  which stops a deleted or merged Tag from remaining in a folder's criteria.
  Unavailable options can still appear, for example when
  `smart-folders.json` is edited by hand or the tag list has not loaded, and
  this story neither depends on that fix nor changes them.
- Update the Smart Folder documentation to state the option order and name the
  sort's documented source.

## Out of scope

- Grouping the options. Only the sort applies.
- The order of the Topic and color options.

## References

- [Smart Folder dialog](../../../../xaga/main/src/components/dialogs/SmartFolderDialog.tsx)
- [Tag utilities](../../../../xaga/main/src/utils/tags.ts)
- [Smart Folder shortcuts](../../../../xaga/main/docs/architecture/library/pins.md)
- [tag-sort--list-view-filter](tag-sort--list-view-filter.md)
