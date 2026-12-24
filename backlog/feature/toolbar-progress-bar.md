# Show article loading inside the address bar

## Summary

Show the toolbar's progress bar just inside the address bar, as Safari does, whenever
the current article is being loaded. Today it sits below the address bar and
appears only for **Show original site**.

### Evidence and examples

From reading the code at `bdd48247`; not yet reproduced in the app:

- `Toolbar` shows the bar from its own `useArticles` loading state, which only
  **Show original site** sets. Downloading a page to open it and **Reload this
  page** run in `EntityView`, so they do not show the bar.
- The bar opens below the address bar capsule. The toolbar grows to fit it, which
  pushes the article down, then shrinks when the bar closes.
- **Show original site** opens the site in its own window. Xaga captures and saves
  the page while the bar runs, and the window can stay open afterward.
- Moving to another article does not cancel a **Show original site** load, so the
  bar can keep running above an article it does not belong to.
- The bar is indeterminate and has no accessible name. The page loader reports no
  percentage to the interface.

## Requirements

- The bar runs along the bottom edge inside the address bar capsule and follows its
  rounded corners. Nothing appears below the capsule.
- Showing or hiding the bar does not move or resize the toolbar, the address bar,
  its controls, or the article. It does not block clicks or typing.
- The bar shows from the start to the end of each of these loads, whether or not a
  site window is visible:
  - downloading a page to open it, including one entered in the address bar
  - **Reload this page**
  - **Show original site**, until the page is captured and saved
- Opening an article from its saved copy does not flash the bar.
- The bar goes away when the load succeeds, fails, or is canceled. It shows only
  for the article being loaded, not for one the user has moved to.
- The bar has an accessible name. Screen readers do not hear the same load
  announced again by the reload status or "Loading…".
- With reduced motion on, the bar still shows that the article is loading without
  continuous movement.
- The bar stays inside the capsule when a narrow reading pane wraps the address bar
  onto two rows, and is visible in light and dark themes.
- Tests cover each kind of load, a failed load, moving to another article during a
  load, opening a saved article, and an unchanged layout while the bar is shown.
- The motion convention and the article loading document describe the bar.

## Out of scope

- The separate progress bar at the top of the article in `ArticleReader`.
- Progress bars in lists, search results, and the search model download.

## Remaining work

Decide whether the bar fills from left to right, as Safari's does, or keeps the
current repeating animation. A filling bar would show an estimate, because the page
loader reports no percentage.

The active [article view in history](../../active/feature/article-view-in-history.md)
story adds downloads for missing article bodies and also changes `EntityView`.
Once it lands, the bar must cover those downloads too.

## References

- [`Toolbar.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [`ToolbarControls.module.css`](https://github.com/reedable/xaga/blob/main/src/components/ToolbarControls.module.css)
- [`EntityView.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/EntityView.tsx)
- [`useContentLoader.ts`](https://github.com/reedable/xaga/blob/main/src/hooks/useContentLoader.ts)
- [`useArticles.tsx`](https://github.com/reedable/xaga/blob/main/src/hooks/useArticles.tsx)
- [Motion and progress feedback](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
- [Article loading diagnostics](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/article_loading_diagnostics.md)
