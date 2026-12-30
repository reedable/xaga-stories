# Keep the Sidebar and List View still while the user works

## Summary

Reading an article or marking articles as read changes counts, and the Sidebar re-sorts
and hides Collections as soon as a count changes. The row that the user was working with
moves or disappears. Counts must keep updating at once, but the Sidebar's order and rows
must stay until the user changes the filter. The List View must likewise keep the articles
of the open Collection, whatever its kind. Today some background changes remove the
articles that the user just read.

### Evidence and examples

Observed in browser capture on `origin/main` at `c3a71df6`:

- Under **Unread**, Projects has 2 unread articles and Outdoors has 1. Reading one Projects
  article makes both 1, and Outdoors moves above Projects.
- Under **Unread**, the only unread article of a Topic is read. The Topic leaves the
  Sidebar. **Mark All as Read** does the same to a Feed, Topic, Site or Tag.
- Under **Saved**, removing a Tag from an article re-sorts Tags. Under **Filter library**,
  it hides a Topic that no longer matches.
- Under **Unread**, an article is read in the open Collection, and then the Feeds are
  refreshed from the Sidebar. The article disappears from an open Feed, Topic, Site, History
  period or Smart Folder. An open Tag keeps it.
- An index notification removes the read article from an open Site. The other kinds keep it.

`Sidebar.tsx`, `sortCollections` and `projectFavoriteTree` filter and sort from the live
counts. In `useEntityListData.ts`, `onFeedsRefreshed` reads the open list again unless Tags
are open, and `onEmbeddingsChanged` reads an open Site again. The new result replaces the
list.

## Development style

**Rapid iteration** is recommended. Tests can show that rows stay in place, but only the
user can judge whether the Sidebar feels stable without feeling out of date.
The user chose rapid iteration.

Points to judge, in the browser capture (`npm run ui:capture`) or the app:

- **Should a hidden Collection that gains matching items in the background stay hidden until
  the filter changes?** The user raised this and may change the requirement. Build first: it
  stays hidden, because a new row pushes the others down. To see it, open "Making room for a
  workshop", choose **Unread**, expand Topics, and mark the article as unread from
  **Share**. The Topic "Making things" now has an unread article and is not shown.
- **Is a row whose count reached 0 clear without a number?** Build first: it shows no number,
  as rows at 0 do today. To see it, choose **Unread**, expand Topics, and read "A garden for
  every season".
- **Does the held order feel right when it no longer matches the counts?** Build first: the
  order stays until the filter changes. To see it, use the app with a real library under
  **Unread**, and read from several Feeds.
- **Should the other ways of marking articles as read also remove them under Unread?** These
  are **Mark Above as Read** on a date heading, **Mark All Read** below the list, **Mark All
  as Read** in the Sidebar, and **Mark as Read** in **Share**. Build first: they keep the
  articles in the open list.

## Requirements

### Sidebar

- Counts update at once, as they do today, including down to 0. A row at 0 shows no
  number, as today.
- Under **Unread**, **Saved** or **Filter library**, a count change does not reorder,
  hide or add rows. This applies whatever caused the change: reading an article, marking one
  or many as read or unread, changing bookmarks, Tags or annotations, or a Feed refresh.
- Only a change of the filter sorts and hides again: another choice of **All**, **Unread**
  or **Saved**, or a change to the words or Tags in **Filter library**. The new order uses
  the counts for the new filter, once they have been read.
- Opening another Collection does not sort or hide. Otherwise the Collection that the user
  just clicked could move out of view.
- Opening an article, expanding or collapsing a section, switching to the compact layout,
  and hiding and showing the Sidebar do not sort or hide either.
- The rule covers Favorites, Topics, Feeds, Sites, Tags and History. In Favorites, it covers
  each folder, its contents, and a folder whose total reaches 0.
- The user's own changes to Collections still show at once. A Collection that did not exist
  when the order was set appears where its count and name place it. A deleted one leaves. A
  renamed one shows its new name in place. A favorite moved to a folder appears there. None
  of these reorders the other rows.
- Under **All** without a library filter, the order is by name and does not depend on
  counts. It stays as it is today, including after a rename.
- The collection selector in the List View header and the native Favorites menu use the
  same held order as the Sidebar.
- While **Filter library** is set, the number in a section header counts the Collections
  that match now, not the rows that are held.

### List View

- The same rule applies to every Collection: All Items, Imported, Feeds, Topics, Sites, Tags,
  Smart Folders and History, opened from their own section or from Favorites.
- A background change does not remove an article or annotation from the open list because it
  no longer matches the filter. This covers an index notification, a Feed refresh from the
  Sidebar or at startup, and a bookmark import. The rows show their new state in place.
- Under **Unread**, **Mark as Read** and **Mark This and Above as Read** in an article's
  menu remove the articles that they mark from the open list. An article that could not be
  saved stays, and so does one that was already read. The next article stays in view and
  takes the focus. **All** and **Saved** still list a read article, so it stays there. The
  Sidebar does not sort or hide.
- Items that start to belong to the list can still join it, as today.
- Opening another Collection, changing the filter, and the List View's own refresh button
  still establish a new list. Deleting an annotation and emptying Trash still remove rows.

### Documents and existing tests

- Update `docs/architecture/library/favorites.md` (Collection filter, Library filter and
  Sidebar list rendering), `docs/architecture/interface/list_view.md` (including Smart
  Folders, which now reload on a Feed refresh),
  `docs/conventions/interface/motion.md` and `docs/user_guide.md` where they describe when
  the Sidebar sorts and hides. `favorites.md` now says "Count updates can hide an open
  collection in the sidebar".
- `Tags count, order and hide by the current filter` in `e2e/sidebar-filter.spec.ts` expects
  the open Tag to leave the Sidebar when it is read. Change it to expect the Tag to stay
  until the filter changes.
- `e2e/article-context-menu.spec.ts` expects marked articles to stay under **Unread**. Change
  it to expect them to leave.

## Tests

`sidebar-stability.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- The order of Tags stays while an article is read and another Collection is opened, and
  changes when the filter changes.
- A Topic whose count reaches 0 stays when another Collection is opened, and leaves when the
  filter changes.
- A Topic, Feed, Site and Tag stay after **Mark All as Read**.
- A favorite stays when its count reaches 0.
- The order stays under **Saved**, and a Topic that stops matching **Filter library** stays.
- The rows stay when the Sidebar is hidden and shown again.
- The selector in the List View header keeps the held order.
- An open Feed, Topic, Site, History period and Smart Folder keep a read article after a Feed
  refresh from the Sidebar. An open Site also keeps it after an index notification.

These pass today and must keep passing:

- A count updates at once.
- Changing the filter sorts and hides.
- A Feed that the user adds appears at once.
- An open Tag keeps a read article after a Feed refresh. An open Feed, Topic, Tag, History
  period and Smart Folder keep it after an index notification.

The scripts do not cover favorite folders, History rows in the Sidebar, the native Favorites menu,
the Sidebar's order after a Feed refresh, a bookmark import, the section header numbers, the compact layout, or renaming, moving and deleting
under a count filter.

## Out of scope

- A way for the user to update the Sidebar's order without changing the filter. The user
  will decide this separately.
- The order and counts that each filter uses.

## References

- [Collection filter](https://github.com/reedable/xaga/blob/main/docs/architecture/library/favorites.md#collection-filter)
- [ListView behavior](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md)
- [Motion](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/motion.md)
- `src/components/sidebar/Sidebar.tsx`
- `src/utils/collectionCounts.ts`
- `src/utils/projectFavoriteTree.ts`
- `src/hooks/useResolvedFavorites.ts`
- `src/components/list/useEntityListData.ts`
