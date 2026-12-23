# Fix the Search result filter and the covered toolbar buttons

## Summary

- The Search result type filter does not use the control the Sidebar filter uses.
- The Search heading and filter do not fit inside the Search panel.
- **The window title bar is an invisible cover over the top of the Search library… button. Clicks there do not register.**
- The window drag area is not tall enough.
- In full screen, the title bar slides down over the top row when the cursor is at the top edge.

### Evidence and examples

**Search filter** (query `AI-hulud`, **Entries** selected): the filter is a row of separate bordered toggle buttons. The "Results for" heading and **Entries** extend past the panel's left border, and **Feeds** is cut off on the right.

**Covered button**: clicking near the top of **Search library…** does nothing.

**Full screen**: the bar is about 31pt tall and hides most of the Sidebar buttons, the **All items** heading, and the article toolbar. In Finder nothing slides down, and the traffic lights fade in where they normally sit.

From the code, not reproduced in the running app:

- The title bar is 24px tall, sits above the columns (`z-index: 2`), and the columns are pulled up underneath it.
- At the default text size the button starts 10px from the top of the window, so the top 14px of its 32px are covered.
- A press on that area starts a window drag, and a double-click maximizes or restores the window.
- Back, Forward, and the address bar share the row and have no rule raising them above the title bar, so they are probably covered too.

## Requirements

- The Search filter uses `SegmentedControl`, as the Sidebar filter does, and has three choices: **Entries**, **Topics**, and **Feeds**.
- **Entries** shows articles and annotations together, in relevance order. Annotations are marked as they are in List View.
- `SegmentedControl` defines a new `compact` variant for the Search panel. Search selects the variant and does not restyle the control itself.
- The `compact` variant is 24px tall at the default text size. The Sidebar filter's height does not change.
- In Search, the control's left and right edges line up with the search box.
- There is 12px between the "Results for" heading and the control, and 8px between the control and the first result row.
- The heading and all three choices are fully visible inside the panel, both inline and in the drawer.
- **Nothing invisible covers Search library…: a click anywhere on the button registers.**
- The same holds for every other control in the article toolbar.
- The window drag area covers the full height of the toolbar row across the window. It is currently only the 24px title bar.
- Buttons, fields, and other controls are excluded from the drag area and receive their own clicks.
- Double-clicking the drag area still maximizes or restores the window.
- In full screen, nothing slides over the top row, and the traffic lights fade in where they normally sit when the cursor is near.
- Browser tests check that the filter lies within the panel and that a click near the top of each toolbar button reaches it, and fail before the fix.
- Window dragging is checked in the desktop app.

## Remaining work

### Verification handoff

In the desktop app (`npm run dev` on `bugfix/search-tabs-and-covered-toolbar`):

- Drag blank space across the top row, and double-click it: the window moves, then maximizes or restores.

## References

- [`SearchResultList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/search/SearchResultList.tsx)
- [`SegmentedControl.tsx`](https://github.com/reedable/xaga/blob/main/src/components/SegmentedControl.tsx)
- [`TitleBar.module.css`](https://github.com/reedable/xaga/blob/main/src/components/titlebar/TitleBar.module.css)
- [`AppLayout.module.css`](https://github.com/reedable/xaga/blob/main/src/AppLayout.module.css)
- [`Toolbar.module.css`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.module.css)
