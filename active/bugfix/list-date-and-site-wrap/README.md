# Keep an article's date and site on one line in the ListView

## Summary

The line below a title in the ListView shows the article's date and site. When they do not
fit, the line wraps. Keep it on one line and end it with an ellipsis instead.

### Evidence and examples

- The user saw "24 minutes ago • interestingengineering.com" wrap after the bullet, which made
  the row a line taller.
- In Chromium, at the default list width of 20rem, the same text takes two lines in the open list
  and in the list restored at startup.
- `.Byline` in `src/components/EntityStatus.module.css` already has `overflow: hidden` and
  `text-overflow: ellipsis`, but nothing stops the text from wrapping.
- In a temporary copy, `white-space: nowrap` on the ListView's `.Secondary` fixed ordinary rows,
  but a long date and site then pushed **In Trash** past the end of the row. Letting the date and
  site shrink (`min-width: 0` on the `EntityStatus` element) fixed that too.

## Development style

**Agentic.** The tests measure the lines, the ellipsis, and the row's height.

## Requirements

- In every ListView row, the date and site stay on one line. When they do not fit, the line ends
  with an ellipsis, and the row is as tall as one whose date and site fit.
- This holds in the open list and in the list restored at startup.
- **In Trash** stays whole and inside the row. The date and site give up the space.
- The row's accessible name keeps the whole date and site.
- Titles still wrap, up to three lines.
- `docs/architecture/interface/list_view.md` describes the line, and
  `docs/development/browser_tests.md` describes the new spec.

## Tests

`tests/list-byline-overflow.spec.ts` goes in `e2e/`. It replaces the text of a row's date and site
in the page, because the fixtures' sites are short.

New behavior, which fails until the story is implemented:

- `a long date and site stays on one line with an ellipsis`
- `a site wider than the list stays on one line with an ellipsis`
- `the restored list keeps a long date and site on one line`
- `a long date and site leaves In Trash whole`

Protection, which passes today:

- `a date and site that fits is shown whole`
- `the row's accessible name has the whole date and site`
- `a long title still wraps`

Not covered by the scripts: **In Trash** in the restored list, the unread dot beside a long date and
site, the three-line limit on titles, and rendering in the app's WebKit view.

## Out of scope

- The Inspector's Related list, which shares `EntityStatus`, and search results.
- A tooltip with the whole date and site.
- Shortening the date or the site, or dropping one of them.

## References

- `src/components/list/EntityList.module.css`, `EntityListRow.tsx`, and `RestoredList.tsx`
- `src/components/EntityStatus.tsx` and `EntityStatus.module.css`
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
