# Group the Inspector's tags and keep their chips from shifting

## Summary

The Inspector's Tags view lists every matching tag as a selectable chip in one
wrapping group. Group the tags by the first letter of their names. A chip
also gains a checkmark icon only when its tag is selected, so selecting a tag
moves the chips around it and makes tags hard to find quickly.

### Evidence and examples

- `EntityTags` renders the matching tags as `Chip` buttons in a single
  `role="group"` container with the `.TagGroup` style, a wrapping flex row
  (`src/components/content/EntityTags.tsx:265–272`,
  `src/components/content/EntityTags.module.css:15–19`).
- A chip passes `icon={<Check />}` only when its tag is assigned, and
  `undefined` otherwise (`EntityTags.tsx:282`).
- The matches are sorted with `a.name.localeCompare(b.name)`
  (`EntityTags.tsx:231`).
- Tag identity compares names after a per-character Unicode lowercase
  conversion (`src/utils/tags.ts:3–8`).
- `docs/architecture/interface/article_inspector.md` describes the Tags view as
  searchable selectable chips for immediate assignment and removal.

## Requirements

- The tags in the Inspector's Tags view are grouped by the first letter of the
  tag name.
- Grouping is case insensitive.
- Tags that begin with a symbol appear first.
- Groups are separated by simple horizontal lines, not boxes. The lines are not
  semantic `hr` elements.
- Every chip always reserves the space for the checkmark icon, whether or not
  its tag is selected.

## References

- `src/components/content/EntityTags.tsx`
- `src/components/content/EntityTags.module.css`
- `src/utils/tags.ts`
- `docs/architecture/interface/article_inspector.md`
