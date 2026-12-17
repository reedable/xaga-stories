# Inspector tag chips are grouped too finely and look paired

## Summary

The Inspector's Tags view separates chips into a group for every first
character, including every letter and digit. Group symbol-first tags by symbol,
digit-first tags together, and all other tags together. Place the groups
further apart so that each group's start and end are visible without a box.
Remove the check-mark icon from the chips so rows wrap unevenly instead of
looking like deliberate pairs.

### Evidence and examples

- `groupTagsByFirstCharacter` keys every tag by its lowercased first code point.
  Symbol groups come first, then one group per letter or digit
  (`src/utils/tags.ts:60-81`; `docs/architecture/library/tags.md`, "Chips are
  grouped by the first character").
- Example: "Apple", "apricot", "Banana", and "#work" produce three groups
  today: "#", "a", and "b". After the change they produce a "#" group followed
  by one group: Apple, apricot, Banana. "2024" and "5" share one digit group.
- Chips and group separators share one flex container with a `0.5rem` gap, and
  a separator is a `0.0625rem` line (`src/components/content/EntityTags.module.css`,
  `.TagGroup`, `.GroupSeparator`). The space between groups equals the space
  between rows of chips inside a group, so the start and end of a group are hard
  to see.
- Every chip carries a check-mark icon, hidden while the tag is unassigned, so
  every chip reserves its width
  (`src/components/content/EntityTags.tsx:278-301`;
  `EntityTags.module.css`, `.TagChipOutlined`, `.UnselectedCheck`). The wider
  chips often fit two to a row, which looks like intentional pairing. Rows of
  varying counts show that the layout is wrapping.

## Sequencing

Part 3 of 3. Claim this story only after
[tag-sort--list-view-filter](tag-sort--list-view-filter.md) lands. That story
splits sorting from grouping. This story changes the grouping and the chips' presentation.

## Requirements

- A tag whose first character is a symbol (neither a letter nor a Unicode
  decimal digit) is grouped by that symbol, one group per symbol, as today.
- All tags whose first character is a decimal digit form one group.
- All other tags form one group.
- Groups appear in this order: symbols, digits, everything else. Tags within each
  group use the shared tag sort.
- A line separates adjacent groups, as today. No line appears inside a group.
- The space between adjacent groups is visibly larger than the space between
  chips and between rows of chips inside a group. A group has no box, border,
  or background of its own.
- Chips have no check-mark icon and reserve no space for one. An assigned chip
  is filled and an unassigned chip is outlined, and selecting a tag does not
  move the other chips.
- An assigned chip remains distinguishable from an unassigned one without
  relying on color: in forced-colors (high-contrast) mode and in grayscale, in
  addition to `aria-pressed`. If filled versus outlined does not survive those
  modes, add a cue that does not change the chip's width, such as a heavier
  border on an assigned chip.
- Chips keep keyboard operation. Article and Annotation tags are grouped alike.
- Update the chip description in `docs/architecture/library/tags.md`: the
  grouping, the removed check mark, and the spacing.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
the assigned state does not rely on color alone. Verify the assigned and
unassigned chips in forced-colors mode, in grayscale, with the keyboard, and with
a screen reader.

## Out of scope

- Changing which first characters count as symbols.
- The order of tags in the ListView filter, the Smart Folder dialog, the sidebar,
  and the header menu.

## References

- [Tag utilities](../../../../xaga/main/src/utils/tags.ts)
- [Inspector tag chips](../../../../xaga/main/docs/architecture/library/tags.md)
- [tag-sort--list-view-filter](tag-sort--list-view-filter.md)
