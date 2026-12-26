# Make All Items, Imported, and Trash collections

## Summary

All Items, Imported, and Trash are collections, but the code calls them shortcuts and
handles them apart from Feeds, Topics, Sites, and Tags. Xaga has no shortcuts. Remove
the concept and make each of the three a `Collection`. They need no name as a group.

### Evidence and examples

Read in the code at Xaga `4b6bf063` (2026-12-26).

- `src/Shortcuts.ts` defines the three as `Shortcut` and lists them in `SHORTCUTS`. The
  list only fills the collection menu and finds one of the three by ID.
- `selectShortcut` opens them. `selectCollection` opens Feeds, Topics, Sites, and Tags.
- `shortcutId` in the navigation state records which of the three is open. Reading
  history saves it in each `HistoryDestination`, which rejects unknown fields.

## Requirements

- All Items, Imported, and Trash are each a `Collection` and open through
  `selectCollection`.
- `Shortcut`, `isShortcut`, `selectShortcut`, and `SHORTCUTS` are deleted. No type or list
  replaces them as a group.
- `collectionId` replaces `shortcutId` in the navigation state and in saved reading
  history. Feeds, Topics, Sites, and Tags keep their own fields.
- Xaga reads `shortcutId` in history records saved earlier and never writes it.
- The organization model, type identity, and vocabulary documents describe the three as
  collections and do not mention shortcuts, except keyboard shortcuts.

## Out of scope

- Changing what All Items, Imported, and Trash show or where they appear.
- Keyboard shortcuts.

## References

- [`Shortcuts.ts`](https://github.com/reedable/xaga/blob/main/src/Shortcuts.ts)
- [Domain types](https://github.com/reedable/xaga/blob/main/src/domain.ts)
- [Navigation state](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [Saved reading history](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Type identity](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/type_identity.md)
- [Xaga semantic vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
