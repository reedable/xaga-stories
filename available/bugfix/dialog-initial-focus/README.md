# Focus the first field when a dialog opens

## Summary

Several dialogs open without focus in the field that asks for it, so typing goes nowhere until the
user clicks the field or presses Tab. Focus that field in each of them, and return focus to the row
of the folder when a folder dialog closes.

### Evidence and examples

Checked on `develop` at `b3cadb23`, in the browser capture platform with Playwright's Chromium and
WebKit. Both gave the same results. The packaged app was not checked.

| Dialog                                                                  | First field focused |
| ----------------------------------------------------------------------- | ------------------- |
| **New Folder…** and **Rename Folder…** in the menu of a folder          | No                  |
| **New Smart Folder…** and **Edit Smart Folder…**                        | No                  |
| The favorite form from the menu of an article, a Topic, or a Tag        | No                  |
| **New Folder…**, **New Topic…** and **New Feed…** in the add menu       | Yes                 |
| **Edit Tag…**, and the favorite form from **Share**                     | Yes                 |

There are two causes:

- **The closing menu takes focus back.** In `FavoriteTree.tsx`, **New Folder…**, **Rename
  Folder…** and **Edit Smart Folder…** open the dialog and then call `rowMenu.close()`, which
  focuses the row. The dialog then moves focus to its own container. For the folder dialogs,
  **Cancel** also fails to return focus to the row. Other menus close first.
- **The field is disabled when it asks for focus.** `useLibraryReadOnly` returns `true` until
  its first answer arrives. `SmartFolderForm` and `FavoriteForm` call it themselves and mount each
  time their dialog opens, so their first field starts disabled and cannot take focus.
  Dialogs whose read-only state comes from a component that is already mounted do not
  have this problem.

**Edit Smart Folder…** has both causes.

In a trial, closing the menu first and passing the read-only state from a component that stays
mounted made every test below pass in both browsers.

## Development style

**Agentic** is recommended. The tests show where focus is.

## Requirements

- Each dialog in the table opens with its first field focused, whether or not Reduce Motion is on.
  For the favorite form, that is **Favorite destination**.
- The same is true wherever else these forms open, such as the menus of Feeds and Sites.
- Closing a dialog that was opened from the menu of a folder returns focus to the row of the folder.
- Write controls stay disabled until the library is known to be writable, as `useLibraryReadOnly`
  documents. Do not change its initial value.
- In a read-only library, **View Criteria…** still opens with every field disabled.
- If **New Smart Folder…** is in the menu of a folder by then, it meets these requirements too.

Update `docs/development/browser_tests.md` with what the new browser tests cover.

## Tests

`dialog-initial-focus.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- **New Folder…** and **Rename Folder…** in the menu of a folder open with the title focused, and
  typing reaches it.
- **New Smart Folder…** and **Edit Smart Folder…** open with the name focused, and typing reaches it.
- The favorite form opens with the destination focused from the menu of an article, a Topic, and
  a Tag.
- **Cancel** in a folder dialog returns focus to the row of the folder.

These pass today and must keep passing:

- **New Folder…**, **New Topic…** and **New Feed…** in the add menu open with the first field focused.
- **Edit Tag…** opens with the name focused.
- The favorite form from **Share** opens with the destination focused.

The script does not cover the following:

- The packaged app. Open each dialog in the first three rows of the table there and type
  without clicking.
- Animated dialogs. The browser tests run with Reduce Motion on.

## Out of scope

- Selecting the existing name when a dialog that edits it opens.
- Dialogs that do not ask for focus in a field, such as **Site Settings…**.

## References

- `src/components/sidebar/FavoriteTree.tsx`
- `src/components/sidebar/useRowContextMenu.ts`
- `src/hooks/useLibraryReadOnly.tsx`
- `src/components/dialogs/SmartFolderDialog.tsx`
- `src/components/dialogs/FavoriteForm.tsx`
- `src/components/TagActions.tsx`
- `src/components/list/ArticleContextMenu.tsx`
- `src/components/sidebar/CollectionContextMenu.tsx`
- [Favorites](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md)
