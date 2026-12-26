# Model All Items, Imported, and Trash as Collections

## Summary

All Items, Imported, and Trash are Collections. Like a Site, each is derived: it has no
saved record of its own, and its items are worked out from the articles. The code models
them as shortcuts instead. Xaga has no shortcuts, so remove the concept.

### Evidence and examples

Read in the code at Xaga `4b6bf063` (2026-12-26).

- `Shortcut` in `src/types.ts` is built on `ManagedEntity`, so All Items, Imported, and
  Trash each carry a made-up creation date. `HistoryCollection` is built on `Shortcut`.
- `SHORTCUTS` in `src/Shortcuts.ts` groups the three. Nothing in Xaga needs them together.
- `selectShortcut` opens them, apart from `selectCollection`.
- `shortcutId` records that one of them is open, in the navigation state and in saved
  reading history.
- The type identity document says that a "built-in shortcut does not become a collection".
  The organization model leaves the three out of `Collection`.

## Requirements

- All Items, Imported, and Trash are each modeled as a derived Collection, as a Site is.
- They open the way other Collections do.
- No type, list, field, or name groups the three.
- Nothing in the code, saved data that Xaga writes, or documentation is called a shortcut,
  except keyboard shortcuts.
- Reading history saved with `shortcutId` still opens All Items, Imported, and Trash
  through Back and Forward.
- The saved reading history format changes, so the change ships in a new minor version.
- The organization model, type identity, and vocabulary documents describe the three as
  Collections.

## Out of scope

- Changing what All Items, Imported, and Trash show or where they appear.

## References

- [Organization model](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md)
- [Type identity](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/type_identity.md)
- [Xaga domain vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
- [Domain types](https://github.com/reedable/xaga/blob/main/src/domain.ts)
- [Saved reading history](https://github.com/reedable/xaga/blob/main/crates/xaga-core/src/library/reading_history/navigation.rs)
