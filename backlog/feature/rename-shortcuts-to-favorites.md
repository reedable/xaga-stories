# Rename Shortcuts to Favorites

## Summary

Use **favorite** for an item saved in **Favorites**, the Xaga navigation
feature currently called Shortcuts. Apply the terminology across the
interface, semantic vocabulary, documentation, and code.

## Requirements

- Define **favorite**, **Favorites**, and **favorite folder** in the semantic
  vocabulary. Use **shortcut** for keyboard shortcuts where applicable.
- Update feature labels in the sidebar, responsive navigation, native menus,
  dialogs, accessibility names, and status messages. Use the new terminology
  for adding, moving, and removing favorites and for unavailable favorites.
- Update the User Guide, training, and relevant architecture and development
  documentation. Refresh screenshots that show the old feature name.
- Rename code identifiers and test terminology that describe the user-facing
  feature. Preserve compatibility with existing libraries and saved navigation
  state, including favorite membership, order, folder structure, and targets.
- Verify with a library created before the rename. Confirm that existing
  favorites and folders appear in order, open their original targets, and can
  still be added, moved, and removed. Check the sidebar, responsive navigation,
  and native menu.

## Remaining work

Decide which compatibility-sensitive names should be retained at storage,
navigation state, and IPC boundaries and which, if any, require migration.
An approved change to the library storage model requires a minor-version
increment while Xaga remains at major version zero.

## References

- [Xaga semantic vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md)
- [Library pin store](https://github.com/reedable/xaga/blob/main/docs/architecture/library/pins.md)
- [Navigation state](https://github.com/reedable/xaga/blob/main/src/hooks/useRouter.tsx)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
