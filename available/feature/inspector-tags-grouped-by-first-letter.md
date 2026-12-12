# Group the Inspector's tags and keep their chips from shifting

## Summary

The Inspector's Tags view lists every matching tag as a selectable chip in one
wrapping group, and a chip gains a checkmark icon only when its tag is selected.
Selecting a tag therefore moves the chips around it, which makes tags hard to
find quickly. Group the tags by the first letter of their names, and keep the
chips from shifting.

### Evidence and examples

- `EntityTags` renders the matching tags as `Chip` buttons in a single
  `role="group"` container with the `.TagGroup` style, a wrapping flex row
  (`src/components/content/EntityTags.tsx:263–287`,
  `src/components/content/EntityTags.module.css:15–19`).
- A chip passes `icon={<Check />}` only when its tag is assigned, and
  `undefined` otherwise (`EntityTags.tsx:282`).
- The matches are sorted with `a.name.localeCompare(b.name)`
  (`EntityTags.tsx:231`) after the search text filters them
  (`EntityTags.tsx:228–231`). The Sidebar tag list sorts with
  `localeCompare(…, { numeric: true, sensitivity: "base" })`
  (`src/components/sidebar/TagList.tsx:38–43`), which `list_view.md` (Tag
  browsing) documents as case-insensitive with natural number order.
- The same component serves Article and Annotation tags through its optional
  `annotationId` prop (`EntityTags.tsx:24–33`).
- `docs/architecture/interface/article_inspector.md` describes the Tags view as
  searchable selectable chips for immediate assignment and removal.

## Requirements

- The tags in the Inspector's Tags view are grouped by the first letter of the
  tag name. Grouping is case insensitive. The first letter is the first
  character of the name, in any script or encoding.
- A tag that begins with a digit is in the group for that digit.
- Tags that begin with a symbol appear first, with one group per symbol. A tag
  that begins with neither a letter nor a digit begins with a symbol, in any
  encoding.
- No normalization of any kind is applied to tag names. Apart from grouping
  case insensitively, names are used as they are. A character is a Unicode code
  point, as `Array.from` and Rust `chars()` yield. Case-insensitive grouping
  lowercases each character as tag identity does (`tagNameComparison`,
  `src/utils/tags.ts:3–8`). A digit is a Unicode decimal digit.
- The groups follow in the existing sort order (`localeCompare`,
  `EntityTags.tsx:231`): tags are divided into groups first, group keys are
  sorted with that same comparator, and each group's tags are sorted with it.
  The comparator itself does not change.
- Groups are separated by simple horizontal lines, not boxes. A line appears
  only between two groups, and each group starts on its own row. The lines are
  not semantic `hr` elements and carry no
  role or label, and the group's letter is not shown. The chips keep their
  existing `role="group"` container and order.
- Groups are formed from the tags currently shown, after the search text has
  filtered them, so no empty group or stray line appears. Article and Annotation
  tags are grouped alike.
- Every chip always reserves the space for the checkmark icon, whether or not
  its tag is selected.
- Update `docs/architecture/interface/article_inspector.md` where it describes
  the Tags view.
- Verify the story as the
  [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  requires, using the `verify-implementation` skill.
- Update the browser tests for the affected workflows, and run them, as
  `docs/conventions/testing/ui_testing.md` and the shared
  [automated testing](https://github.com/reedable/reedable/blob/main/docs/development/automated-testing.md)
  guidance require.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
this story follows the principle. Verify the affected behavior as it and the
project's UI testing convention require.

## Out of scope

- Changing the Inspector's sort comparator. It stays `localeCompare`, unlike the
  Sidebar's numeric, base-sensitivity comparator.

## References

- `src/components/content/EntityTags.tsx`
- `src/components/content/EntityTags.module.css`
- `docs/architecture/interface/article_inspector.md`
