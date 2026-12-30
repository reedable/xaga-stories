# Open a folder in Favorites as a Collection

## Summary

Make each folder in Favorites a Collection. Its chevron collapses and expands it. Its name and
count open it, and the list shows the items of everything in the folder, newest first. Its menu
gets **Mark All as Read**. The domain model treats a folder as a Collection too.

### Evidence and examples

Checked on `origin/main` at `b3cadb23`.

- The whole folder row is one button that collapses and expands the folder
  (`FavoriteTree.tsx`). It is disabled while **Filter library** is set.
- A folder's count is the sum of the counts inside it (`projectFavoriteTree.ts`), and favorite
  articles add zero. A folder that holds the Feed “Field notes” and the Site
  “fieldnotes.example”, which list the same two articles, and a folder with a Topic that lists a
  third, shows 5. It holds 3 articles.
- `Collection` in `src/domain.ts` has no kind for a folder, and `isCollection` refuses one.
  `organization_model.md` says that groups only organize navigation.
- `useMarkCollectionRead` already marks what opening a Collection would list, for every other kind.

## Development style

The user chose **rapid iteration**, as recommended. Tests can show what the folder lists and counts, but only a
person can judge how a row with two click areas feels.

The user tried the row in the running app, asked for changes, and accepted it on 2026-12-30. The
answers are in *Folder row*. No points to judge remain.

## Requirements

### Folder row

- Clicking the chevron area collapses or expands the folder and does not change the open list.
- Clicking the name or the count opens the folder and does not collapse or expand it.
- The chevron's area has the full height of the row and reaches from the row's left edge to the
  name. It is at least 24 × 24 px.
- Pointing at the name or the count highlights the whole row. Pointing at the chevron shows only a
  small rounded tile around it, an even 4 px inside the row's left, top and bottom edges.
- The open folder has one highlight across the whole row, as other open Collections do, and its
  chevron has the accent color. The highlight stays readable while the heading is pinned.
- The two are separate keyboard stops, the chevron first. The chevron reports whether the folder is
  expanded, and its accessible name includes the folder's name. The name reports whether the folder is open.
- While **Filter library** is set, folders stay expanded and the chevron is disabled, as now. The
  name still opens the folder.
- Dragging, dropping, pinned headings and the context menu work on the whole row, as now.

### What a folder lists

- The items that each Collection in the folder lists under the current filter and **Filter
  library**, and the articles that are favorites in the folder. Folders inside it are included, at
  every depth. Annotations are listed where a Collection in the folder lists them.
- Each item once, however many Collections list it.
- Newest first by effective date, under date headings, whatever the folder holds. This includes
  Topics, which are never ranked by relevance here, and History Collections, whose visit dates are
  not used. There is no sort button.
- Articles in Trash are left out, including those that a History Collection lists.
- An unavailable favorite, or a Smart Folder with an unavailable Topic or Tag, adds nothing. The
  rest of the folder is listed.
- An empty folder opens an empty list.

The open list otherwise follows the rules for every Collection in `list_view.md`. In particular:

- Adding a favorite to the open folder adds its items. Removing one keeps the listed rows until the
  list is opened again, the filter changes, or the user refreshes.
- Renaming or moving the open folder keeps it open. Deleting it opens All Items and keeps the
  article in the reading pane.
- Back, Forward and the restored startup view return to the folder.
- An article opened from the folder uses the default article view and records an ordinary visit.

### Count

- A folder always shows the number of different articles or items in it, never the sum. This
  applies to every folder at every depth, whether or not it is open, has ever been opened, or is
  collapsed.
- The number follows the filter as it does for other Collections: articles under All, unread
  articles under Unread, Saved items under Saved, and matches while **Filter library** is set.
- Favorite articles count in their folder. Their own rows still show no number.
- This number also orders folders and decides whether the filter hides them. Held order does not
  change. A folder that holds a favorite article stays visible under every filter, as now.
- It updates when the counts of other Collections update. Until it is known, the folder shows no
  number. It must not show the sum in the meantime.
- Counting must not send the items of each folder to the interface. Measure it at the design scale
  and record the result in `design_scale.md`, as for the other Sidebar counts.

### Mark All as Read

- The folder's menu offers **Mark All as Read** after **Rename Folder…**. It marks the unread
  articles that opening the folder would list, without opening it.
- It is disabled in a read-only library and when there is nothing to mark, as for other Collections.
- **Mark All Read** below the open folder's list works as it does for other Collections.

### Domain model

- `Collection` in `src/domain.ts` gets the kind `"folder"`. A `Folder` is a `Collection` with
  counts (`Countable`). It is not a `ManagedCollection`: it has no creation date and no member
  references. `isCollection` accepts it.
- A folder opens, resolves and highlights through the same path as every other Collection
  (`selectCollection`, `useOpenCollection`). Its own place is Favorites, as for a Smart Folder.
- A folder is still a node in the tree of favorites, not a favorite. It cannot be added to
  Favorites, and the section header does not count it.
- `favorites.yaml` keeps `type: group`. The library format and version do not change.

### Sidebar hidden

The selector in the ListView header offers each folder as a choice, in its place above its
contents.

### Documents

- `docs/conventions/vocabulary/semantic_vocabulary.md`: add folders to the definition of a
  Collection, and say that `group` is only the name in the file and in the code that edits the tree.
- `docs/architecture/library/organization_model.md`: Collections and identity, and Favorites, which
  says that groups only organize navigation.
- `docs/architecture/library/favorites.md`: folder counts, which it describes as sums without
  deduplication, the folder row and its menu, and favorite articles that contribute zero.
- `docs/architecture/interface/list_view.md`: opening a Collection, date groups, article favorites,
  and nested Favorites navigation.
- `docs/architecture/interface/app_layout.md`: where **Mark All as Read** is offered.
- `docs/architecture/runtime/design_scale.md`: the measurement.
- `docs/user_guide.md`: “Filter collections and items”, which says that a folder shows a total,
  “Keep a favorite”, “Find and read an article”, and the date headings.
- `docs/training/lessons.js`: the lesson on Favorites folders.

## Tests

`favorite-folder-collection.spec.ts` goes to `e2e/`, and `folderCollection.test.ts` goes to `src/`.
The browser capture platform must supply whatever the folder's list and count read.

These fail until the story is implemented:

- The name and the count each open the folder, list each article once, and leave it expanded.
- A folder inside another opens on its own.
- The list has a date heading and no sort button.
- A folder that was never opened counts each article once under All, Unread and Saved. The number
  stays the same when the folder opens and closes.
- **Filter library** counts and lists each match once.
- A favorite article is listed and counted.
- **Mark All as Read** marks the folder without opening it, is disabled when nothing is left, and
  leaves unread what **Filter library** hides.
- A read-only library opens a folder and disables **Mark All as Read**.
- The keyboard reaches the chevron and the name separately.
- Deleting the open folder opens All Items and keeps the article.
- The selector in the list header opens a folder.
- `isCollection` accepts a folder.

These pass today and must keep passing:

- The chevron collapses and expands the folder without opening it.
- A favorite inside a folder opens only itself.
- A secondary click neither opens nor collapses a folder, and the menu keeps its other items.
- A favorite article that a Collection in the folder also lists counts once.
- A folder is not a managed entity, a `ManagedCollection`, a Site or a Tag.

The scripts do not cover the following. Add tests with the implementation:

- Order across several dates. Every article in the capture fixtures has the same date.
- Annotations, Tags, Smart Folders, History Collections, articles in Trash and unavailable
  favorites in a folder.
- The query that lists and counts a folder, in Rust, and its cost at the design scale.
- Changes to the open folder, Back and Forward, and the restored startup view.

Existing tests that collapse a folder by clicking its row, such as those in
`e2e/favorite-sticky.spec.ts` and `FavoriteTree.test.tsx`, must click the chevron. Tests that
expect a folder's count to be a sum must expect the new number.

## Out of scope

- Sorting a folder by relevance.
- An Edit button for a folder in the ListView header. Its actions stay in the Sidebar menu.
- Opening a folder from the macOS Favorites menu, where a folder is a submenu.
- Making the Favorites section itself a Collection.

## References

- [Favorites store](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#nested-groups-015)
- [Collections and identity](https://github.com/reedable/xaga/blob/main/docs/architecture/library/organization_model.md#collections-and-identity)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Design scale](https://github.com/reedable/xaga/blob/main/docs/architecture/runtime/design_scale.md#sidebar-filter-counts)
- `src/domain.ts`
- `src/components/sidebar/FavoriteTree.tsx`
- `src/components/sidebar/useMarkCollectionRead.ts`
- `src/utils/projectFavoriteTree.ts`
- `src/hooks/useResolvedFavorites.ts`
- `src/hooks/useOpenCollection.ts`
- `src/components/list/useEntityListData.ts`
- `src/components/list/EntityListHeader.tsx`
- `crates/xaga-core/src/query/library_filter.rs`
