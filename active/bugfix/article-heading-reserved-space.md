# Reserve the full article heading height in the reading pane

## Summary

In the reading pane, a title that wraps to three lines overlaps the content
below it. The space the layout spacer reserves for the title is shorter than the
title the sticky header draws, so the header covers the start of the page. Make
the reserved space match the rendered heading at every title length and pane
width.

### Evidence and examples

The user's screenshot (Reader, motion allowed, scroll at top) shows the article
"The Brooklyn Bridge Should Have Been Impossible in 1870: The Extraordinary
Engineering Feat That Changed New York". The title wraps to three lines in the
header. The line "Reading time: 4 minutes" is drawn on top of the third line
("Changed New York"), and the byline starts below it. The estimate and byline
sit where a two-line title would end.

`buildEntryHtml.ts` emits the title twice: a sticky `body>header>h1` and an
`aria-hidden` `body>h1` spacer that is `visibility: hidden` and keeps the scroll
position stable (`src/text/buildEntryHtml.ts:193–251`, `305–309`). The spacer is
the only element that holds the title's height in the document flow, because the
header is `position: sticky` with an `absolute` heading when motion is allowed.

Unverified hypothesis: the header is capped by
`max-width: calc(var(--article-width-max) + var(--article-padding-inline))` and
the spacer is not, so the spacer is wider, wraps to fewer lines, and reserves
less height than the header uses. Confirm the cause by measuring both headings
at the screenshot's pane width before changing anything.

## Requirements

- With motion allowed, the reserved space equals the height of the title the
  header draws at scroll position 0, for titles of one, two, and three or more
  lines, including a title that reaches the `20vh` cap.
- The reading-time estimate and byline never overlap the title at any pane width,
  font size, or title length.
- The header's compact scroll animation and the stable scroll position behave as
  before.
- With reduced motion, the title stays in normal flow without a spacer, as before.
- The fix is covered by a test that fails on the current behavior, using the
  three-line title above or an equivalent fixture.

## Out of scope

- The `20vh` title cap and its hard cutoff for malformed titles.
- The compact-title animation design.

## References

- [Reader HTML builder](../../../../xaga/main/src/text/buildEntryHtml.ts)
- [Builder tests](../../../../xaga/main/src/text/buildEntryHtml.test.ts)
- [Reading time e2e](../../../../xaga/main/e2e/reading-time.spec.ts)
- [Persisted content handling: compact title and reading time](../../../../xaga/main/docs/architecture/security/handling_persisted_content.md)
