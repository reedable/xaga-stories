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
- **Article load timeout** in Settings defaults to 10 seconds and limits fetching the
  page. A load can outlast it: Xaga can take up to 1 more second to capture a page
  that timed out, then up to 30 seconds to process it, and then saves it.

## Requirements

- The bar runs along the bottom edge inside the address bar capsule and follows its
  rounded corners. Nothing appears below the capsule.
- Showing or hiding the bar does not move or resize the toolbar, the address bar,
  its controls, or the article. It does not block clicks or typing.
- The bar shows from the start to the end of each of these loads, whether or not a
  site window is visible:
  - downloading a page to open it, including one entered in the address bar
  - downloading the missing body of a saved article
  - **Reload this page**
  - **Show original site**, until the page is captured and saved
- The bar fills from left to right at a steady rate. It starts empty when the load
  starts and would be full when the **Article load timeout** in effect at that moment
  runs out.
- When the load succeeds or fails, at any point, the bar fills to 100% at once, stays
  full for 100 ms, and disappears.
- If the load outlasts the timeout, the bar stays full until the load ends, then
  disappears after the same 100 ms.
- If the load is canceled or the user moves to another article, the bar disappears at
  once. A new load starts from empty.
- Opening an article from its saved copy does not flash the bar.
- The bar has an accessible name. Screen readers do not hear the same load
  announced again by the reload status or "Loading…".
- With reduced motion on, the bar advances in steps instead of moving continuously.
- The bar stays inside the capsule when a narrow reading pane wraps the address bar
  onto two rows, and is visible in light and dark themes.
- Tests cover each kind of load, a changed timeout setting, a load that finishes
  early, a load that outlasts the timeout, a failed load, a canceled load, moving to
  another article during a load, opening a saved article, and an unchanged layout
  while the bar is shown.
- The motion convention and the article loading document describe the bar.

## Out of scope

- The separate progress bar at the top of the article in `ArticleReader`.
- Progress bars in lists, search results, and the search model download.

## Remaining work

### Verification handoff

Check commit `0248bef9a9204f41da698e3c5114724bee7a345a` on `feature/toolbar-progress-bar`
([pull request #243](https://github.com/reedable/xaga/pull/243)) in the Mac app. The
browser tests use a mock and do not load real pages. Use a writable test library and
an internet connection, and leave **Article load timeout** at 10 seconds to start.

1. Enter the URL of an unsaved article in the address bar. The bar fills from the
   left inside the address bar, jumps to full when the article is ready, and
   disappears. Nothing moves.
2. Choose **Reload this page**. The bar behaves the same way.
3. Choose **Show original site**. The bar runs in the main window until the page is
   saved, although the site window stays open.
4. Set **Article load timeout** to 30 seconds and reload. The bar fills about three
   times as slowly.
5. Load a URL that does not respond. The bar reaches full at the timeout, disappears
   when the load ends, and the error appears.
6. Turn on **Reduce motion** in macOS and reload. The bar advances in steps.
7. Turn on VoiceOver and reload. The load is announced once.

Record the macOS version, the result of each step, and a screenshot of the bar.

## References

- [`Toolbar.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [`ToolbarControls.module.css`](https://github.com/reedable/xaga/blob/main/src/components/ToolbarControls.module.css)
- [`EntityView.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/EntityView.tsx)
- [`useContentLoader.ts`](https://github.com/reedable/xaga/blob/main/src/hooks/useContentLoader.ts)
- [`useArticles.tsx`](https://github.com/reedable/xaga/blob/main/src/hooks/useArticles.tsx)
- [`article_loader.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_loader.rs)
- [`article_processor.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/article_processor.rs)
- [`fetchSettings.ts`](https://github.com/reedable/xaga/blob/main/src/platform/fetchSettings.ts)
- [Motion and progress feedback](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
- [Article loading diagnostics](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/article_loading_diagnostics.md)
