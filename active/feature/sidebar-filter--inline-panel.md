# Inline Sidebar filter with match counts and highlighting

## Summary

Replace the Sidebar's filter popup with a filter panel inside the Sidebar, show
how many Collections in each section pass the filter, and highlight the text
that the name filter matched.

### Evidence and examples

Paths are in the `main` branch at `22ede5a7`.

- The filter button opens a popover beside the Sidebar with the Unread, Saved,
  and All radio buttons and the **Filter collections** input
  (`src/components/sidebar/SidebarFilterControl.tsx`).
- Section headers show one number, `LABEL (count)`
  (`src/components/sidebar/ExpandableList.tsx`). The Shortcuts number counts
  every Shortcut whatever the filter shows
  (`src/components/sidebar/ShortcutList.tsx`). The other sections count the rows
  that pass the filter.
- Matching text is not marked.

Target layout, with Unread selected and `an` in the name field:

```text
                              [filter: on] [refresh]
[ Unread* |    Saved    |    All    ]
[ (search)  an                  (x) ]
-------------------------------------
All items
Trash
v SHORTCUTS (4 of 81)              +
  v Business
    v Fin[an]cial Services
        B[an]k of America          12
        JP Morg[an] Chase           4
    v Technology Industry
        [An]thropic                 7
        P[an]gram                   2
> TOPICS (3 of 215)
> FEEDS (2 of 105)
> HISTORY (0 of 4)
> SITES (74 of 4937)
> TAGS (1 of 60)
```

## Requirements

### Filter panel

- The filter button shows and hides a panel between the Sidebar toolbar and All
  items. The popup and its title are removed.
- The panel has one segmented control, Unread, Saved, and All, above a name
  field with a search icon and, when it has text, a clear button.
- The choice and the text behave as they do today: they apply immediately, share
  state with the macOS View menu, and a change of library clears the text.
- Hiding the panel keeps the choice and the text. The button's dot and
  accessible name still indicate an active filter.
- The button shows whether the panel is open, visually and to assistive
  technology.
- Opening the panel with the button moves focus to the name field. Escape inside
  the panel closes it and returns focus to the button.
- The panel stays open while the user selects Collections and items.
- The panel starts closed. When **Keep main window state between launches**
  restores the last view, it also restores whether the panel was open, without
  moving focus to it. Hiding and showing the Sidebar keeps the panel's state.
- The name text is not restored across launches.
- The panel works with the Sidebar at its narrowest width, in the compact
  section selector layout, in a read-only library, and with **Index documents**
  off.

### Section header counts

- While Unread or Saved filters Collections, or the name field has text, the
  Shortcuts, Topics, Feeds, History, Sites, and Tags headers read
  `LABEL (matched of total)`. Otherwise they read `LABEL (total)`.
- `matched` counts the Collections in the section that pass both filters.
  `total` counts the Collections in the section with no filter.
- Shortcuts counts Shortcuts at every depth, including unavailable ones, and does
  not count folders. A Shortcut in a collapsed folder still counts. A Shortcut
  admitted by a matching folder name counts.
- With **Index documents** off, the Unread or Saved choice does not filter
  Collections, so only name text produces `matched of total`.

### Match highlighting

- While the name field has text, every case-insensitive occurrence of it is
  highlighted in the names shown in those six sections, including Shortcut
  folder names. All items and Trash are not highlighted.
- Highlighting keeps each name's text, accessible name, and truncation.
- Clearing the text removes the highlighting, including while the panel is
  hidden and the text changes by a change of library.

### Shortcut order

- At the top level of Shortcuts and inside every folder, shortcuts come before
  folders. Each of the two groups keeps the current count or name order. This
  applies under Unread, Saved, and All, and to the native Shortcuts menu and the
  selectable ListView header.
- A folder's total does not place it above a shortcut. The stored pin order does
  not change.
- The **Move to…** dialog and the **Shortcut destination** dropdown list folders
  by name within each parent, with subfolders under their parent.

### Tag row actions

- A Sidebar tag row places its count where other collections do. Its actions
  button takes the count's place on row hover, keyboard focus of the button, or
  an open menu, as on shortcut rows.

### Topic, Feed, and Site row actions

- Each row in the Topics, Feeds, and Sites sections has an actions button that
  behaves as the tag row button does. Its menu has Edit, which opens the
  existing Topic, Feed, or Site form, and the shortcut action, which opens the
  shortcut destination dialog. It is disabled in a read-only library.

### History row actions

- Each History row has the same actions button. Its menu has the shortcut
  action, which replaces the pin button. It is disabled in a read-only library.

### Shortcut menu Edit

- The actions menu of a Feed, Topic, or Site shortcut has Edit Feed, Edit
  Topic, or Edit Site, which opens the same form as the item's own row, beside
  Move to and Remove shortcut.

### Shortcut wording

- The shortcut action and its dialog title read Add “name” to Shortcuts, or Move
  “name” in Shortcuts when the Collection already has a shortcut, on Topic, Feed,
  Site, History, and Tag menus.

### Tag edit and delete

- A tag's menu offers Edit “name” and the shortcut action, not Delete. The Edit
  tag dialog renames with Save and has Delete, which opens the existing
  confirmation.

### Documents

- Update `docs/user_guide.md`, `docs/architecture/library/pins.md`,
  `docs/development/browser_tests.md`, and any training lesson in
  `docs/training/lessons.js` that shows the popup.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

- The segmented control is one labeled group, operable by keyboard, that exposes
  the selected choice. The name field and clear button have accessible names.
- Highlighted text and its background meet text contrast in every theme,
  including on a selected or hovered row, and the match is distinguishable from
  the surrounding text.
- Cover the panel, the header counts, highlighting, and restoration with
  component or end-to-end tests, and check the View menu natively.

## Out of scope

- Changing what Unread, Saved, or the name filter matches.
- Changing the order of the Topics, Feeds, History, Sites, or Tags sections.
- Counts in the compact section selector.
- Highlighting in the ListView or reading pane.
- Changes to the All items icon or count, or to other row icons.

## References

- [Filter control](../../../../xaga/main/src/components/sidebar/SidebarFilterControl.tsx)
- [Sidebar](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Section header](../../../../xaga/main/src/components/sidebar/ExpandableList.tsx)
- [Shortcut tree](../../../../xaga/main/src/components/sidebar/ShortcutTree.tsx)
- [Startup view snapshot](../../../../xaga/main/src/components/list/startupViewSnapshot.ts)
- [Collection filter](../../../../xaga/main/docs/architecture/library/pins.md#collection-filter)
- [Filter end-to-end test](../../../../xaga/main/e2e/sidebar-filter.spec.ts)
