# One Unread, Saved, All filter for the Sidebar and the ListView

## Summary

The "Sort and filter collections" popup filters Collections, and the ListView's
Unread/Saved/All buttons filter items. Neither affects the other, so a user who
shows only Collections with unread items still sees read items in the ListView.
Replace both with one choice in the popup, Unread, Saved, or All, that applies to
the Collections in the Sidebar and the items in the ListView. The choice also sets
which count the Sidebar shows and how it sorts, replacing the separate sort
setting.

### Evidence and examples

Paths are in the `develop` branch at `1f7660f1`.

- The popup has two independent checkboxes, "Show only collections with unread
  items" and "Show only collections with saved items"
  (`src/components/sidebar/SidebarSortControl.tsx`). Their state is in
  `src/hooks/useSidebarFilter.ts`. They are shown only while indexing.
- The ListView buttons are in `src/components/list/EntityListHeader.tsx`. Their
  state is `listFilter` in `src/AppLayout.tsx:94`, which starts at Unread.
  Saving a Topic sets it to Unread (`:200`).
- Smart Folders and History hold their own filter
  (`src/components/list/EntityList.tsx`). A Smart Folder opens at All.
- The startup view restores the ListView's last filter
  (`src/components/list/useRestoreStartupView.ts`). It does not restore the
  Sidebar checkboxes. The view survives a restart only with **Keep main window
  state between launches** on, which is off by default.
- The popup's button is inside the Sidebar, which is not rendered when the user
  turns off Show Sidebar (`src/AppLayout.tsx:294`). Window width does not hide it.
- Rows in the Tags list match on name only
  (`src/components/sidebar/Sidebar.tsx`). Unread and Saved counts are requested
  only for pinned Tags, one request per Tag (`useShortcutMembership.ts`,
  `PinnedTagCountsProvider.tsx`).
- The Sidebar always shows unread counts. Feeds, Topics, Sites, and Smart Folders
  carry a Saved count that is not shown. All items has an unread count and no
  Saved count (`AllEntitiesCounts` in `src/types.ts:45`). Tags show no count.
- The sort is a separate account preference, `sidebar_sort`, set from the popup's
  "Sort collections" dropdown or the macOS View menu
  (`src-tauri/src/sidebar_sort.rs`, `src-tauri/src/menus.rs`). Tags always sort
  by name.
- Tags sort by name with numeric collation (`TagList.tsx`). Other lists do not
  (`src/utils/sortByUnreadCount.ts`).
- History has no counts and no Unread filter. Its list treats Unread as All
  (`src/components/list/useEntityListData.ts:128`), and its query accepts only
  `saved_only` (`crates/xaga-core/src/library/reading_history.rs:384`).
- A History query walks the visit files under
  `metadata/reading-history/visits` and, when filtering, reads each candidate's
  Entry file. The index already supplies the unread and Saved Entry IDs that Feed
  counts use (`unread_ids` and `saved_ids` in
  `crates/xaga-core/src/embeddings/db/queries.rs`).

## Sequencing

Branch from `develop`, which contains
[Sidebar filter for Collections with Saved items](saved--sidebar-filter.md). This
story replaces the checkboxes it adds and uses its Saved counts, so it must reach
`main` after that story does.

## Requirements

### The filter

- The popup offers three mutually exclusive options, Unread, Saved, and All, in
  place of the two checkboxes. Exactly one is always selected.
- The ListView's Unread/Saved/All buttons are removed.
- The macOS View menu offers Unread, Saved, and All beside Show Sidebar, in place
  of the two sort commands. A checkmark shows the current option. The commands work
  while the Sidebar is hidden.
- The popup and the View menu control the same filter and always show the same
  option, including after a restored startup view.
- One state drives the Sidebar and the ListView. Changing it updates both
  immediately.
- The filter is All when there is no saved view to restore. When the startup view
  is restored, its filter applies to the Sidebar as well as the ListView.
- Navigating between Collections does not change the filter. Saving a Topic no
  longer sets it to Unread.
- The active-filter dot and the button's accessible name indicate a filter when
  Unread or Saved is selected, or the name filter has text.

### Collections in the Sidebar

- Unread hides each Collection with no unread items, and Saved hides each
  Collection with no Saved items. All hides none.
- This covers Feeds, Topics, Sites, Tags, History periods, and their Shortcuts,
  and Smart Folder Shortcuts. A Collection must also match the name filter.
- All items, Trash, and Shortcuts to articles stay visible under every option. A
  group of Shortcuts is hidden when none of its children remain.
- If the open Collection stops matching, its list and the reading pane stay open.

### Counts and sorting in the Sidebar

| Filter | Count shown  | Sort order                     |
| ------ | ------------ | ------------------------------ |
| Unread | Unread count | Unread count, highest first    |
| Saved  | Saved count  | Saved count, highest first     |
| All    | None         | Name, numbers in numeric order |

- Equal counts sort by name. Name order ignores case and places "Week 2" before
  "Week 10".
- This applies to Feeds, Topics, Sites, Tags, and Shortcuts, including Shortcuts
  to History periods and Shortcuts inside groups. A group's count is the sum of
  its children's counts, as it is for unread today.
- All items shows the same kind of count and stays above the lists. It gains a
  Saved count equal to the number of items it lists under Saved.
- Each count equals the number of items the ListView shows for that Collection
  under the same filter when it is opened.
- Periods in the History list show the same counts but keep their chronological
  order under every option.
- Shortcuts to articles show no count and sort as zero.
- The native Shortcuts menu and the selectable ListView header use the same order.
- The "Sort collections" dropdown and the macOS View menu's "Sort by unread" and
  "Sort by name" commands are removed, with the `sidebar_sort` preference and the
  code that only they use. A settings file that still has `sidebar_sort` loads
  without an error.
- The popup's title and button label no longer mention sorting.
- Sorting does not change the order stored in `pins.yaml`.

### Items in the ListView

- The ListView shows only unread items under Unread, only Saved items under
  Saved, and every item under All, for All items, Feeds, Topics, Sites, Tags,
  Smart Folders, and History periods.
- Smart Folders and History no longer keep separate filters, and History no longer
  treats Unread as All. An article opened from a History list under Unread stays
  in that list under the rule below.
- Trash and the list for an article Shortcut ignore the filter, as they do today.
- An article read while its list is open stays in that list until the user
  navigates, refreshes, or changes the filter, as it does today.
- The text filter, tag pills, and Topic sort keep their behavior.

### History counts

- Each History period has an unread count and a Saved count. An article visited
  several times in a period counts once, and an article that is missing or in
  Trash does not count.
- One walk of the visit files produces the counts for every period. Unread and
  Saved state come from the index, without reading an Entry file per article.
- Counts update when an article is visited, its read or Saved state changes, it
  moves to or from Trash, or History is cleared.
- The cost at the design target is unmeasured. Measure it and record it with the
  other counts below. A slow result is reported to the user with options and does
  not remove History counts from this story.

### Indexing off

- The three options are available and filter the ListView. They do not hide
  Collections, because counts are unavailable. The Sidebar shows no counts and
  sorts by name under every option.

### Cost and documents

- Counting for the Tags list does not send one request per Tag. Measure the cost of
  the Tag counts, the History counts, and the Saved count for All items at the
  design target, and record the results, conditions, and limits in
  `docs/architecture/runtime/design_scale.md`.
- Update the documents that describe either filter, including
  `docs/user_guide.md`, `docs/architecture/library/pins.md`,
  `docs/architecture/library/organization_model.md`, and
  `docs/architecture/interface/list_view.md`, and the training lessons in
  `docs/training/lessons.js`.
- Resolve the conflict between `organization_model.md`, which says Unread is
  treated as All while tags are selected, and `list_view.md`, which says Unread
  shows only unread articles. The code does the latter.
- The change does not alter the library storage model.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).
The options are one labeled group, operable by keyboard, and expose which option
is selected to assistive technology. Verify the popup with a component or
end-to-end test, and the View menu with a native check.

## Out of scope

- Changing what Unread or Saved means.
- A separate setting for the count or the sort order.
- The number of Collections shown in each section's header.
- A filter control or indicator in the ListView while the Sidebar is hidden.

## References

- [Filter popup](../../../../xaga/main/src/components/sidebar/SidebarSortControl.tsx)
- [Sidebar filter state](../../../../xaga/main/src/hooks/useSidebarFilter.ts)
- [Sidebar](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Sort preference](../../../../xaga/main/src-tauri/src/sidebar_sort.rs)
- [Reading History](../../../../xaga/main/crates/xaga-core/src/library/reading_history.rs)
- [Native menus](../../../../xaga/main/src-tauri/src/menus.rs)
- [ListView header](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [ListView data loading](../../../../xaga/main/src/components/list/useEntityListData.ts)
