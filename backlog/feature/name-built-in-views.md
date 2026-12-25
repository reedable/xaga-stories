# Name the built-in views

## Summary

All Items and Trash are called shortcuts in the code because they used to be in
Favorites. They no longer are. Give these built-in views their own name, including
in saved reading history.

### Evidence and examples

Read in the code at Xaga `92daf7b2` (2026-12-25).

- `SHORTCUTS` in `src/Shortcuts.ts` contains only All Items and Trash.
- `shortcutId` in the navigation state records which of the two is open.
- Reading history saves it as `shortcutId` in each `HistoryDestination`. That type
  rejects unknown fields, so a version of Xaga that knows only the old name cannot
  read a record saved with a new one.

## Requirements

- The semantic vocabulary defines the chosen term.
- Code, tests, and documentation that mean these views use that term, not shortcut
  or favorite.
- Reading history saved before the rename still opens All Items and Trash through
  Back and Forward.
- Xaga's minor version increases if the saved field name changes.

## Out of scope

- Names that mean Favorites. See
  [Rename shortcuts and pins to favorites](../../available/feature/rename-shortcuts-to-favorites.md).
- Changing what All Items and Trash show or where they appear.

## Remaining work

Decide:

- The term. `builtInViewId` is a candidate for `shortcutId`.
- Whether an upgrade rewrites saved reading history, or Xaga reads both names and
  writes only the new one.

## References

- [Built-in views](https://github.com/reedable/xaga/blob/main/src/Shortcuts.ts)
- [Navigation state](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [Saved reading history](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
- [Xaga semantic vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
