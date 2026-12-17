# ListView filter lists tag suggestions in registry order

## Summary

The tag suggestions in the ListView filter appear in the order the registry
stores them. They should use the tag comparator that the Article Inspector's
Tags view uses.

### Evidence and examples

- The filter's `Autocomplete` takes its options from
  `tags.filter((tag) => !deleting.includes(tag.id))` without sorting
  (`src/components/list/EntityListHeader.tsx:429`). `TagsProvider` stores the
  tags as returned by `readTagStatus` (`src/providers/TagsProvider.tsx:43`), and
  `TagsContext` does not sort them.
- The Inspector's comparator is `compareNames`, a `localeCompare` of the tag
  names, private to `src/utils/tags.ts:55`. `docs/architecture/library/tags.md`
  documents it for the Inspector's chips.

## Sequencing

Part 1 of 3. This story lands first. It exports the sort that
[tag-sort--smart-folder-dialog](tag-sort--smart-folder-dialog.md) uses.

## Requirements

- `groupTagsByFirstCharacter` in `src/utils/tags.ts` is split into two
  functions: one sorts tags by name, the other groups them by first character
  and calls the sorting function. The sort is exported.
- The Inspector's chip order and grouping are unchanged.
- The filter's tag suggestions use the exported sort. The filter and the
  Inspector share one implementation, not a copy.
- Sorting changes only the displayed order, not the order saved in the
  registry.
- Text matching of suggestions and the order of selected pills are unchanged.
- Update "Filtering within a collection" in
  `docs/architecture/interface/list_view.md` to state the suggestion order and
  name the sort's documented source. Update the chip ordering description in
  `docs/architecture/library/tags.md` to match the split.

## Out of scope

- Grouping the filter's suggestions. Only the sort applies to them.
- The order of the sidebar's tags and of the Tags options in the ListView
  header.

## References

- [ListView filter](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [Tag utilities](../../../../xaga/main/src/utils/tags.ts)
- [Inspector tag chip ordering](../../../../xaga/main/docs/architecture/library/tags.md)
- [ListView behavior](../../../../xaga/main/docs/architecture/interface/list_view.md)
