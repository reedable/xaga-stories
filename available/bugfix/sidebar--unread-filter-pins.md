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

## Compliance

- Follow the [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md)
  and the [Design Scale](../../../../xaga/main/docs/architecture/runtime/design_scale.md)
  architecture document. This story does not repeat them.

## References

- [Shortcut targets](../../../../xaga/main/src/hooks/useShortcutTargets.ts)
- [Shortcut filter](../../../../xaga/main/src/utils/projectPinTree.ts)
- [History collection](../../../../xaga/main/src/readingHistory.ts)
- [Saved count for Collections](../feature/saved--collection-count.md), which
  needs the same kind of count for these Shortcuts
