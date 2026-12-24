# Improve the progress bar in the article toolbar

## Summary

Improve the progress bar that appears in the article toolbar, just below the address
bar. It should show clearly what is in progress without moving the page.

### Evidence and examples

From reading the code at `bdd48247`; not yet reproduced in the app:

- The bar appears only after **Show original site**, the site icon button in the
  address bar. Opening an article and **Reload this page** do not show it.
- The bar opens inside the toolbar below the address bar. The toolbar grows to fit
  it, which pushes the article down, then shrinks when the bar closes.
- **Show original site** opens the site in its own window, in front of Xaga. The bar
  runs in the main window while Xaga captures and saves the page, and ends when
  that finishes, even though the site window can stay open.
- Moving to another article does not cancel the load, so the bar can keep running
  above an article it does not belong to.
- The bar is indeterminate and has no accessible name. Nothing says what it is
  tracking.

## Requirements

- Showing or hiding the bar does not move or resize the toolbar, the address bar,
  or the article.
- The bar shows only for the article whose page is loading. After the user moves to
  another article, it does not show there.
- The bar goes away when the load succeeds, fails, or is canceled.
- The bar has an accessible name that says what is in progress.
- With reduced motion on, the bar still shows that work is in progress without
  continuous movement.
- Tests cover a successful load, a failed load, moving to another article during a
  load, and an unchanged layout while the bar is shown.
- The motion convention describes the bar.

## Out of scope

- The separate progress bar at the top of the article in `ArticleReader`.
- Progress bars in lists, search results, and the search model download.

## Remaining work

Decide:

- Whether the bar also appears for **Reload this page** and for downloading a page
  to open it, or stays limited to **Show original site**.
- Where the bar goes: along the toolbar's bottom edge, or along the bottom of the
  address bar capsule.

## References

- [`Toolbar.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [`Toolbar.module.css`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.module.css)
- [`useArticles.tsx`](https://github.com/reedable/xaga/blob/main/src/hooks/useArticles.tsx)
- [`article_loader.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [Motion and progress feedback](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
