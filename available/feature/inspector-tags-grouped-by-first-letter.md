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
- Tag identity compares names after a per-character Unicode lowercase
  conversion (`src/utils/tags.ts:3–8`).
- `docs/architecture/interface/article_inspector.md` describes the Tags view as
  searchable selectable chips for immediate assignment and removal.

## Requirements

- The tags in the Inspector's Tags view are grouped by the first letter of the
  tag name. The grouping key is the first character of the name, lowercased with
  the same per-character conversion as tag identity (`tagNameComparison`,
  `src/utils/tags.ts:3–8`), so grouping is case insensitive.
- A first character that is a Unicode letter (`\p{L}`), in any script, puts the
  tag in that letter's group. A letter and its accented forms are different
  letters. Any other first character, such as a digit, punctuation, or an emoji,
  puts the tag in the symbols group. No Unicode normalization is applied.
- The symbols group comes first. The letter groups follow, ordered by sorting
  their keys with the existing comparator (`localeCompare`,
  `EntityTags.tsx:231`). Tags are divided into groups first, and each group is
  then sorted with that comparator. The comparator itself does not change.
- Groups are separated by simple horizontal lines, not boxes. A line appears
  only between two groups. The lines are not semantic `hr` elements and carry no
  role or label, and the group's letter is not shown. The chips keep their
  existing `role="group"` container and order.
- Groups are formed from the tags currently shown, after the search text has
  filtered them, so no empty group or stray line appears. Article and Annotation
  tags are grouped alike.
- Every chip always reserves the space for the checkmark icon, whether or not
  its tag is selected.
- Update `docs/architecture/interface/article_inspector.md` where it describes
  the Tags view.

## Out of scope

- Changing the Inspector's sort comparator. It stays `localeCompare`, unlike the
  Sidebar's numeric, base-sensitivity comparator.

## References

- `src/components/content/EntityTags.tsx`
- `src/components/content/EntityTags.module.css`
- `src/utils/tags.ts`
- `docs/architecture/interface/article_inspector.md`
