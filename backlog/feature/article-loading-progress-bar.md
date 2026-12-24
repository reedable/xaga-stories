# Improve the progress bar below the address bar

## Summary

Make the progress bar below the address bar a steady, useful sign that a page is
loading. Today two different bars can appear there. Neither one follows the page
load itself, and both move the content below them.

### Evidence and examples

From reading the code at `bdd48247`; not yet reproduced in the app:

- **Toolbar bar:** `Toolbar` shows a bar under the address bar capsule only while
  **Show original site** runs. It makes the toolbar taller while it is open.
- **Reader bar:** `ArticleReader` shows a bar at the top of the reading pane, inset
  `2rem` on the left and `1rem` on the right. It follows the reader's own work,
  such as finding the saved article on disk each time an article opens, so it can
  open and close within moments. It pushes the article down while it is open.
- **Page loads show neither bar:** when Xaga downloads a page to open it, the
  reading pane shows "Loading…" instead. **Reload this page** shows only its
  rotating icon and status text. Both downloads run in `EntityView`, whose loading
  state reaches neither bar.
- Both bars are indeterminate and have no accessible name. They do not follow the
  motion preference that the reload icon follows.

## Requirements

- One progress bar serves the article toolbar and reading pane. It has the same
  position and width every time it appears.
- The bar appears while Xaga downloads a page to open it, during **Reload this
  page**, and during **Show original site**.
- Showing or hiding the bar does not move or resize the toolbar or the article.
- Opening an article that is already saved does not flash the bar.
- The bar goes away when the load succeeds, fails, or is canceled. A load for an
  earlier article does not show or hide the bar for the current one.
- The bar has an accessible name. Screen readers hear about each load once, not
  separately from the bar, the reload status, and "Loading…".
- With reduced motion on, the bar still shows that a load is running without
  continuous movement.
- Tests cover each kind of load, a failed load, moving to another article during a
  load, opening a saved article, and an unchanged layout while the bar is shown.
- The motion convention and the article loading document describe the bar.

## Out of scope

- Progress bars in lists, search results, and the search model download.
- Making pages load faster.

## Remaining work

Decide:

- Which problem prompted this story, if it is not covered above.
- Where the bar goes: along the toolbar's bottom edge across the whole reading
  space, or along the bottom of the address bar capsule.
- Whether the bar stays indeterminate or advances. The page loader reports no
  percentage, so an advancing bar would be an estimate.
- Whether the "Loading…" text and the rotating reload icon stay beside the bar.

The active [article view in history](../../active/feature/article-view-in-history.md)
story also requires the reading pane to report a download. Check what it changed
in `EntityView` and `ArticleReader` before making this story available.

## References

- [`Toolbar.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [`ArticleReader.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/ArticleReader.tsx)
- [`EntityView.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/EntityView.tsx)
- [`useArticles.tsx`](https://github.com/reedable/xaga/blob/main/src/hooks/useArticles.tsx)
- [Motion and progress feedback](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
- [Article loading diagnostics](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/article_loading_diagnostics.md)
