# Add an article context menu and apply macOS capitalization across the app

## Summary

A secondary click on an article in the ListView opens a context menu that changes
its read status, marks it and the articles above it read, or adds it to Favorites. Today
an article must be opened to change its read status or add it to Favorites, and
only **Mark all read** changes several articles at once. The **Share** menu takes
the same read-status labels. Every button, menu item, and alert title in the app
follows macOS capitalization.

### Evidence and examples

From the code, not from running the app:

- `EntityListRow` has no context menu. Sidebar collections, tag chips, and the
  header's Tag options share `useRowContextMenu`.
- Opening an article marks it read, so changing an unread article's favorite from
  the **Share** menu also changes its read status.
- `mark_entries_read` accepts a list of Entry IDs and saves and indexes them in
  batches. **Mark all read** passes it every displayed Entry and no Annotations.
- `CollectionContextMenu` opens `ShortcutForm` for its Favorites item, and
  `PinTarget` includes `entry`.

These labels do not follow the [capitalization rule](https://github.com/reedable/reedable/blob/main/docs/writing/writing-style.md#capitalization).
They come from a scan of the source at `73ebc2e5`, which can miss a label built at
run time:

| Where | Labels |
| --- | --- |
| **Share** menu | Mark as read, Mark as unread, Open in default browser, Show QR code |
| ListView | Mark all read |
| ListView header menu | All items, All items (Tags), Loading article…, No favorites in folder |
| Favorites context menu | View criteria…, Remove favorite |
| Favorite destination and folder menus | No favorite, Top level, Top level of Favorites, Folder unavailable |
| Edit Feed menu | Use global default |
| Dialog buttons | Keep old, Revise draft, Create anyway, Not now, Turn off indexing, Continue read-only, Remove favorite |
| Other buttons | Download model, Download diagnostics, Copy diagnostics, Clear tags, Switch library, Open error console, Close error console |
| Native menus | Error console, Export Feeds As OPML…, All items, No favorites in folder |
| History Collections, shown in menus | Last 7 days, Last 30 days |

These alert titles do not follow it either:

| Kind | Current title | New title |
| --- | --- | --- |
| Fragment | Favorite unavailable | Favorite Unavailable |
| Fragment | Similarity check unavailable | Similarity Check Unavailable |
| Fragment | Library upgrade complete | Library Upgrade Complete |
| Fragment | Upgrading library | Upgrading Library |
| Fragment | Read-only library | Read-Only Library |
| Sentence | Search model verification failed | Search model verification failed. |
| Sentence | Library cannot open | Library cannot open. |
| Sentence | Library could not open for writing (native) | Library could not open for writing. |

The UI styling guide says every alert title uses sentence case, which contradicts
the capitalization rule. Xaga's writing style keeps “library” lowercase in labels
without limiting that to sentence case.

## Requirements

### Context menu

- A secondary click, Control-click, or the Menu key or Shift+F10 on an article
  opens the menu at the pointer or the article. Escape or an outside click closes
  it and returns focus to the article.
- Opening the menu or choosing an item does not select or open the article, and
  does not change the reading pane or Back/Forward.
- The menu offers, in this order:
  1. **Mark as Read** for an unread article, or **Mark as Unread** for a read one.
  2. **Mark This and Above as Read**
  3. **Add to Favorites…**, or **Move in Favorites…** when the article is already
     a favorite. It opens the dialog that collections use, which can also remove
     the favorite.
- **Mark This and Above as Read** marks the chosen article and every unread article
  above it in the displayed order, including those scrolled out of view and under
  earlier date headings. It leaves the articles below, annotations and their parent
  articles, and articles in Trash unchanged. It is disabled when the chosen article
  and all those above it are already read.
- **Mark This and Above as Read** saves and indexes in batches as **Mark all read**
  does, and reports each article that could not be saved the same way.
- A date heading's context menu offers **Mark Above as Read**, which marks every
  unread article above the heading and none below it. It is disabled when nothing
  above would change. The first heading has no menu. The heading does not become a
  tab stop: **Mark This and Above as Read** on the last article above it makes the
  same change from the keyboard.
- Changed articles stay in the open list, including with the Unread filter. Unread
  counts update, as does the **Share** menu when the open article changes.
- The Favorites item is absent when indexing is off, as in the **Share** menu.
- In a read-only library the menu opens with every item disabled.
- Annotations, articles in Trash, and the **Saved view** shown at startup have no
  context menu.
- Browser tests open the menu by pointer and by keyboard and perform each item.
  They cover date headings, a list containing annotations, the first article,
  a partial save failure, a read-only library, and indexing off.
- The User Guide, ListView behavior, and App layout describe the menu.

### Capitalization

- The visible text of every button, menu item, dropdown option, and menu title uses
  title case, in the main window, Settings, dialogs, and the native menus. This
  covers the labels listed above and any others found during the work.
- Short prepositions, articles, and conjunctions stay lowercase inside a label, as
  in **Mark as Read**, **Open in Default Browser**, and **Export Feeds as OPML…**.
- The **Share** menu's read-status item reads **Mark as Read** or **Mark as Unread**.
- **All Items**, **Last 7 Days**, and **Last 30 Days** are spelled the same wherever
  the Collection's name appears, including the sidebar and ListView header.
- The error console's window title and heading match its menu item, **Error
  Console**.
- An alert title that is a fragment uses title case without ending punctuation. One
  that is a complete sentence uses sentence case with ending punctuation, so
  questions such as **Restore article?** stay as they are.
- The placeholders **Loading Favorite…**, **Favorite Unavailable**, and
  **Unavailable Tag** are spelled the same wherever they stand in for a name,
  because menus show them too.
- The UI styling guide states the alert title rule. Xaga's writing style limits the
  lowercase “library” to sentence-case text, so a button reads **Switch Library**
  and a tooltip reads **Refresh library**.
- Names the user or a publisher chose, such as those of Feeds, Topics, Tags, and
  folders, keep their capitalization.
- The User Guide, training, other durable documentation, and tests use the new
  labels. Screenshots that show an old label are refreshed.

## Out of scope

- Context menus on annotations.
- Marking the articles below an article or a date heading read, or marking one day
  read.
- Changing what any existing button or menu item does, or its wording beyond
  capitalization.
- Text that the capitalization rule keeps in sentence case: tooltips and the
  accessible names of icon-only controls, headings, form and settings labels,
  messages, and status text other than the placeholders above.

## References

- [`EntityList.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityList.tsx)
- [`EntityListRow.tsx`](https://github.com/reedable/xaga/blob/main/src/components/list/EntityListRow.tsx)
- [`useEntityListData.ts`](https://github.com/reedable/xaga/blob/main/src/components/list/useEntityListData.ts)
- [`useRowContextMenu.ts`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/useRowContextMenu.ts)
- [`CollectionContextMenu.tsx`](https://github.com/reedable/xaga/blob/main/src/components/sidebar/CollectionContextMenu.tsx)
- [`Toolbar.tsx`](https://github.com/reedable/xaga/blob/main/src/components/content/Toolbar.tsx)
- [`entries.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/commands/entries.rs)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
- [`menus.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/menus.rs)
- [`shortcuts_menu.rs`](https://github.com/reedable/xaga/blob/main/src-tauri/src/shortcuts_menu.rs)
- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Xaga terminology and UI copy](https://github.com/reedable/xaga/blob/main/docs/conventions/writing/writing_style.md)
- [Capitalization](https://github.com/reedable/reedable/blob/main/docs/writing/writing-style.md#capitalization)
- [Rename Shortcuts to Favorites](../../backlog/feature/rename-shortcuts-to-favorites.md)
