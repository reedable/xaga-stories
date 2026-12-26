# Name the built-in views

## Summary

All Items, Imported, and Trash are called shortcuts in the code because these views
used to be in Favorites. They are not favorites. Call them built-in views, including in
saved reading history.

### Evidence and examples

Read in the code at Xaga `4b6bf063` (2026-12-26).

- `SHORTCUTS` in `src/Shortcuts.ts` contains only All Items, Imported, and Trash.
- `shortcutId` in the navigation state records which of them is open.
- Reading history saves it as `shortcutId` in each `HistoryDestination`. That type
  rejects unknown fields, so a version of Xaga that knows only the old name cannot
  read a record saved with a new one.

## Requirements

- The semantic vocabulary defines **built-in view**. The code uses `builtInViewId`,
  `BuiltInView`, and `BUILT_IN_VIEWS`.
- Code, tests, and documentation that mean these views use that term, not shortcut
  or favorite.
- Xaga writes only `builtInViewId` to saved reading history and still reads
  `shortcutId`, so history saved before the rename still opens these views through Back
  and Forward. The library upgrade does not rewrite saved history.
- The change ships in a new minor version. `main` is already at the unreleased 0.34.

## Out of scope

- Names that mean Favorites, which
  [#278](https://github.com/reedable/xaga/pull/278) renamed.
- Changing what All Items, Imported, and Trash show or where they appear.

## References

- [Built-in views](https://github.com/reedable/xaga/blob/main/src/Shortcuts.ts)
- [Navigation state](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [Saved reading history](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
- [Xaga semantic vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
