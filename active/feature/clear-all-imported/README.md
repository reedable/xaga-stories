# Clear All Imported, and say what Clear, Remove and Delete do

## Summary

Imported cannot be cleared. Add **Clear All Imported…**, which takes the listed articles out
of Imported. It acts on the list, not on the articles.

Correct the definition of Clear in the same story, and every label, alert and document that
does not make clear what is deleted and what stays.

### Evidence and examples

Checked on `origin/main` at `b3cadb23`.

For clearing Imported:

- An article is in Imported because its Entry file has an `imported` date. Trash is not part of
  Imported.
- `update_entry_states` in `embeddings/pipeline.rs` copies a date to the index only when the
  file has one. A date that was removed from the file stays in the index until recovery runs,
  so the article would still be listed.
- An open list that is read again keeps the rows that it no longer has
  (`keepListedRows.ts`). In a trial version, reading Imported again after clearing left every
  article in the open list. Taking the rows out of the list emptied it.

For the wording, in all alerts, buttons, menus and descriptions that say Clear, Remove, Delete or
Empty Trash:

- `destructive_actions.md` says that Clear “Deletes everything in a set”. **Clear History…**
  deletes visits, not the articles in History. **Clear** in a Smart Folder, **Clear Tags** and
  **Clear Search** delete nothing.
- The Empty Trash alert names articles and annotations. The articles' reading history is
  deleted too, and the alert does not say so.
- The Clear Website Data alert says “clear”, not “deleted”. It does not say that the websites in
  **Keep website sessions** lose their data too, or that they stay in that list.
- **Remove** beside a website in **Keep website sessions** deletes its cookies and site data at
  once. The guide says that Remove destroys nothing else.
- The alert for an unavailable favorite says that removing it “leaves the target untouched”.
- The other alerts are right and do not change: Clear History, Delete Feed, Topic, Tag, Folder
  and Smart Folder, Merge Tags, Update article, and Rebuild Index.

## Development style

**Agentic** is recommended. The wording is written out below, and tests can show that the
actions do what it says.

## Requirements

### What the verbs mean

Change the table in `docs/conventions/interface/destructive_actions.md`:

- **Clear** — “Empties a list, a field, or a store of saved data, which itself stays. A filtered
  list is emptied of what it shows. Clear does not say whether anything is deleted, so an alert
  must.” Examples: **Clear History…**, **Clear All Imported…**, **Clear Tags**.
- **Delete** and **Remove** keep their meanings.

Also state there:

- An alert says “deleted” only for what the user cannot get back anywhere in Xaga, and “removed”
  for what only leaves a place. It does not explain “clear” with “clear”.
- Clearing a field or a selection acts immediately and has no ellipsis. Clearing a list or saved
  data always asks.
- The button that opens the alert has the `destructive` variant only when the action deletes
  something, as `ui_styling.md` says.

### Clear All Imported

- **Clear All Imported…** is in the footer of Imported, beside **Mark All Read**, with the
  `normal` variant. It is also in the menu of **Imported** in the Sidebar, after **Mark All as
  Read**. No other Collection offers it.
- It follows the current filter and **Filter library**, as **Mark All Read** and **Mark All as
  Read** do. The footer clears the articles in the list. The Sidebar menu clears those that
  opening Imported would list. Articles that the filter hides stay in Imported.
- Only the `imported` date of each article is removed. Its read status, tags, bookmark, comment,
  annotations, favorite and other Collections do not change.
- Importing an article again lists it in Imported again.
- The articles leave an open Imported list at once, whichever place the user cleared it from.
  An open article stays open. Clearing from the Sidebar does not open Imported.
- If some articles cannot be saved, they stay in Imported, the others leave, and Xaga reports
  the error.
- A read-only library disables both.
- It works with **Index documents** off. With the index on, the articles do not come back when
  Imported is opened again or Xaga restarts.

The alert always asks first:

> **Clear all imported?**
>
> 12 articles will be removed from Imported. They will stay in your library, with their read
> status, tags, bookmarks, comments, and annotations. You can’t undo this action.
>
> **Cancel** · **Clear All Imported**

- When the filter hides some, it says before the last sentence: “9 articles hidden by the current
  filter will stay in Imported.” For one: “1 article hidden by the current filter will stay in
  Imported.”
- For one article: “1 article will be removed from Imported. It will stay in your library,
  with its read status, tags, bookmark, comment, and annotations. You can’t undo this action.”
- When there is nothing to clear, it says “No imported articles”, or “No imported articles match
  the current filter” when the filter hides some. Its **Clear All Imported** button is disabled.

### Other alerts

**Empty Trash?**

> 12 articles, their annotations, and their reading history will be permanently deleted. The
> rest of your library will stay. You can’t undo this action.

For one: “1 article, its annotations, and its reading history will be permanently deleted.”

**Clear website data?**

> Cookies and other data from every website you visited in Xaga will be deleted, including the
> websites in Keep website sessions. Those websites will stay in that list, but you may need to
> sign in to them again. Your library and Xaga’s settings will stay. You can’t undo this action.
> Xaga will relaunch to finish clearing.

**Keep website sessions.** Removing a website asks first. Its button is titled “Remove
example.com…”. **Cancel** changes nothing.

> **Remove “example.com” from Keep website sessions?**
>
> Its cookies and site data will be deleted, and you may need to sign in again. Articles from
> this website will stay in your library. You can’t undo this action.
>
> **Cancel** · **Remove Website**

**Favorite Unavailable.** Replace “Removing the favorite leaves the target untouched” with
“Removing it from Favorites deletes nothing else.”

**Damaged model.** Replace “Xaga removed the damaged file” with “Xaga deleted the damaged file”,
and “could not confirm removal of” with “could not confirm that it deleted”.

### Documents

- `docs/user_guide.md`:
  - “Find what you imported”: how to clear the list, and that the articles stay.
  - Clear History deletes the saved visits and Back/Forward history. It now says “remove”.
  - Clear Website Data deletes cookies and other website data. It now says “clears”.
  - Clearing the comment field deletes the comment. It now says “remove”.
  - Removing a website from **Keep website sessions** asks first.
  - Checksum failure: the damaged file was deleted, not removed.
- `docs/training/lessons.js`:
  - The lesson on moving articles between libraries: Imported can be cleared, and the articles
    stay in the library.
  - “removing the color deletes the bookmark” describes a deletion as a removal. Say that
    deleting the bookmark takes its color away.
- `docs/architecture/interface/list_view.md`: the footer of Imported, and that Clear History
  deletes saved visits and Back/Forward destinations.
- `docs/architecture/interface/app_layout.md`, which says that **Mark All as Read** is the only
  item in the menu of Imported.
- `docs/architecture/library/organization_model.md` (Imported).
- `docs/architecture/security/fetching_remote_content.md`: what the Clear Website Data alert
  says, and that removing a kept website asks first.
- `docs/architecture/security/command_surface.md`, if a new command takes a list of Entry IDs.

## Tests

`clear-imported.spec.ts` and `delete-wording.spec.ts` go to `e2e/`. The browser capture platform
must support clearing by removing the articles from its `capture-imports` storage.
`deleteWording.test.tsx` goes to `src/components/`.

These fail until the story is implemented:

- The footer clears Imported. The open article stays open, and both articles stay in All Items
  and are not in Trash. The button does not look destructive.
- The Sidebar menu clears Imported without opening it. When nothing is left, the alert's button
  is disabled.
- Clearing from the Sidebar menu empties an open Imported list.
- **Cancel** changes nothing.
- Under **Unread**, clearing from either place keeps the read article that the filter hides,
  and the alert says that it stays.
- A read-only library disables both.
- The Empty Trash alert names the reading history and what stays.
- The Clear Website Data alert says what is deleted, including for kept websites, and what stays.
- Removing a kept website asks first, says what is deleted, and does nothing on **Cancel**.

These pass today and must keep passing:

- All Items and Trash do not offer to clear Imported.
- Imported still offers **Mark All Read** and **Mark All as Read**.

The scripts do not cover the following. Add Rust tests for the first two with the
implementation, because they depend on its functions:

- The Entry file loses only its `imported` date, and the index loses the date without recovery.
- An article that cannot be saved stays in Imported, and the others leave.
- **Saved** and **Filter library**, and the alert when nothing matches the filter.
- The Favorite Unavailable and damaged model texts.

## Out of scope

- Clearing a single article or a single import.
- What Clear History, Clear Website Data and Empty Trash delete. Only their wording changes.

## References

- [Destructive actions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md)
- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- [Imported](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md#imported)
- [Clearing website data](https://github.com/reedable/xaga/blob/main/docs/architecture/security/fetching_remote_content.md#clearing-website-data)
- [Empty Trash](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/crash_consistency.md)
- `src/components/sidebar/LibraryRowContextMenu.tsx`
- `src/components/sidebar/useMarkCollectionRead.ts`
- `src/components/list/EntityList.tsx`
- `src/hooks/useEmptyTrash.tsx`
- `src/components/dialogs/ClearWebsiteDataAlert.tsx`
- `src/components/settings/PrivacySettings.tsx`
- `src/components/sidebar/MissingFavoriteDialog.tsx`
- `src/components/ModelDownloadControl.tsx`
- `src-tauri/src/commands/entries.rs` (`mark_entries_read`, the existing batch write)
- `crates/xaga-core/src/persistence/entries.rs`
- `crates/xaga-core/src/embeddings/pipeline.rs`
