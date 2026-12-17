# Unread filter hides pinned Tags and History periods that have unread items

## Summary

With "Show only collections with unread items" checked, the Sidebar hides every
pinned Tag and every pinned History period, including ones that contain unread
articles. They should be hidden only when they have no unread items.

### Evidence and examples

- A pinned Tag and a pinned History period are built with `unreadCount: 0`
  (`src/hooks/useShortcutTargets.ts:57`, `src/readingHistory.ts:54`).
- The unread checkbox keeps a Shortcut only if it is an article or its
  `unreadCount` is above 0 (`src/utils/projectPinTree.ts:114`). A Tag or
  History Shortcut therefore never passes.
- Example: pin a Tag, mark one article that carries it Unread, check the
  checkbox. The Tag Shortcut disappears.

## Requirements

- With the checkbox checked, a pinned Tag or History period is hidden only when
  the ListView would show no articles for it under the Unread filter.
- The count that decides this changes when an article's read status changes.

## Remaining work

### Verification handoff

Verify commit `d08b92c0e99094d11e1997e95f9313da6f924f0e`, the head of
`reedable/xaga` pull request 206 on branch `bugfix/sidebar--unread-filter-pins`.
Environment: the macOS desktop test environment that `npm run verify:completion`
requires, with dependencies installed (`npm ci`).

1. Run `npm run verify:completion`. Expected: it completes with no failure. Record
   the command's final output. Rust and native checks did not run in the
   implementation session; no Rust or native code changed.
2. In the running app with document indexing enabled, pin a Tag that has an
   unread article and a History period that has visits (turn on reading history
   first). Open **Sort and filter collections** and check **Show only collections
   with unread items**. Expected: both shortcuts stay visible. Mark every article
   carrying the Tag read. Expected: the Tag shortcut disappears after about a
   second. Record what you saw for each shortcut.

## References

- [Shortcut targets](../../../../xaga/main/src/hooks/useShortcutTargets.ts)
- [Shortcut filter](../../../../xaga/main/src/utils/projectPinTree.ts)
- [History collection](../../../../xaga/main/src/readingHistory.ts)
- [Saved count for Collections](../feature/saved--collection-count.md), which
  needs the same kind of count for these Shortcuts
