# Keep a ListView title in place when its article is selected

## Summary

The title of the selected article in the ListView is semibold. Semibold letters are wider, so the
title can wrap differently and take another line, which moves every row below it. Make the
selected title heavier without changing its width.

### Evidence and examples

- The user saw "Top 7 must-read transportation innovation stories of 2026 – Interesting
  Engineering" go from two lines to three when selected.
- `&:global(.Mui-selected) .Primary` in `src/components/list/EntityList.module.css` sets
  `font-weight: 600`. The weight is deliberate: selection must not rely on color alone.
- In Chromium, a two-line title made its row grow from 76px to 99px at several list widths. A
  title cut off at three lines kept its height, but its words moved.
- The macOS system font has a grade axis, `GRAD`, from 400 to 1000, which makes letters heavier
  without making them wider. Measured on macOS 27.2 in a `WKWebView` at 14px, the first line of the
  title above:

  | Style                                 | Width    | Lines in 272px |
  | ------------------------------------- | -------- | -------------- |
  | Regular                               | 271.89px | 2              |
  | `font-weight: 600`                    | 285.04px | 3              |
  | `font-variation-settings: "GRAD" 600` | 271.89px | 2              |
  | `GRAD` 800 and 1000                   | 271.89px | 2              |

- In the same view, `GRAD` 600 looked close to today's semibold. At 800 and above the letters
  crowd each other.
- In a temporary copy, replacing `font-weight: 600` with `font-variation-settings: "GRAD" 600` in
  that rule made all the tests below pass.
- Xaga supports macOS 14 and later. The axis has not been checked on a version before 27.2.

## Development style

**Rapid iteration**, chosen by the user, starting with `GRAD` 600. The tests show that nothing moves, but only a person can judge whether the
title looks right.

Points to judge:

- **Is the selected title heavy enough, and does it still read well?** Build `GRAD` 600 first. In
  the running app, select articles with one-, two-, and three-line titles in light and dark
  appearance, and compare the title with the semibold name of the selected Sidebar row.

## Requirements

- Selecting an article or annotation in the ListView, or selecting another one, changes neither
  the height of its row nor the place of any word in its title. This holds at every list width.
- The selected title is visibly heavier than the others, in light and dark appearance.
- Rows that are not selected look as they do today, with no space held for a heavier title.
- The same holds in the list restored at startup.
- `docs/architecture/interface/list_view.md` describes how the selected title is emphasized and
  why its width must not change, and `docs/development/browser_tests.md` describes the new spec.

## Tests

`tests/list-row-stability.spec.ts` goes in `e2e/`. It replaces the text of a row's title in the
page, because the fixtures' titles are short. It measures the row at list widths from 320 to 480
pixels, so it finds the widths where a title would wrap again whatever font is installed.

New behavior, which fails until the story is implemented:

- `selecting an article moves nothing in its row with a two-line title`
- `selecting an article moves nothing in its row with a clamped title`

Protection, which passes today:

- `a selected article's title is heavier in light`, and the same in dark. These need the macOS
  system font, so they are skipped in CI, which runs browser tests on Linux. Run them on a Mac.

Not covered by the scripts: annotation rows, the restored list, and rendering in the app's WebKit
view. Check them in the running app. Also check that the selected title is heavier on macOS 14, or
report that no such system was available.

## Out of scope

- The selected Sidebar row. Its semibold name stays on one line.
- The line with the date and site, which
  [its own story](../../../active/bugfix/list-date-and-site-wrap/README.md) keeps on one line. The two stories can
  land in either order.

## References

- `src/components/list/EntityList.module.css`, `EntityListRow.tsx`, and `RestoredList.tsx`
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
