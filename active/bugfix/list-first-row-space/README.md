# Leave space above the first row of a list without date headings

## Summary

In a ListView without date headings, the first row starts right below the header. When
that row is selected, its fill touches the header's rule. Leave a little space above it.

### Evidence and examples

- Open a Topic sorted by **Most Relevant** and select its first article. The top of the
  row's fill is 0px below the header, while its sides are 0.5rem from the edges of the
  list.
- Trash, article-scoped lists, and the restored list of any of these also have no date
  headings. A list with date headings has the heading between the header and the first
  row.
- In temporary copies, two approaches made all the tests below pass: a Virtuoso `Header`
  element, and padding above the first row's item.

## Development style

**Agentic.** The space matches the one at the sides of the row, and the tests measure it.

## Requirements

- In a ListView without date headings, the fill of the first row starts 0.5rem below the
  header, in the live and the restored list.
- The space is there whether or not the row is selected, so selecting a row moves nothing.
- The space scrolls away with the rows. Moving to the first row with Up shows it again.
- When the restored list becomes the live list, the rows stay where they are, including
  while the first row is partly scrolled out of view.
- A list with date headings does not change.
- `docs/architecture/interface/list_view.md` describes the space.

## Tests

`tests/list-first-row-space.spec.ts` goes in `e2e/`.

New behavior, which fails until the story is implemented:

- `a Topic sorted by relevance has space above its first row, selected or not`
- `Trash has space above its first row`
- `a restored list has the same space`
- `the space scrolls away with the rows and returns with Up to the first row`

Protection, which passes today:

- `a list with date headings has no space above its first heading or row`
- `e2e/startup-view.spec.ts`, `e2e/topic-sort.spec.ts`, `e2e/list-date-groups.spec.ts`,
  `e2e/list-row-stability.spec.ts`, and `e2e/trash.spec.ts`

Not covered by the scripts:

- A restored list without date headings becoming a live list without them. The capture
  platform has no scenario for it: its restored Topics become live lists sorted by
  **Most Recent**, which have headings.
- An article-scoped list.
- Rendering in the app's WebKit view.

## Out of scope

- The space between a date heading and the row below it.
- The space between rows.

## References

- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#date-groups)
- `src/components/list/EntityList.tsx`
- `src/components/list/RestoredList.tsx`
- `src/components/list/EntityList.module.css`
