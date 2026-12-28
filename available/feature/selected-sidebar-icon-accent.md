# Show the selected sidebar row's icon in the accent color

## Summary

Draw the icon of the selected row in the sidebar in the accent color. Today the icon stays the
same gray as in every other row.

### Evidence and examples

- `SidebarEntity` draws every selectable row: All Items, Imported, Trash, and the rows in
  Favorites, Topics, Feeds, Sites, Tags, and History. `.Icon` in `SidebarEntity.module.css`
  always uses `--text-secondary`.
- `Sidebar.module.css` marks the selected row with a gray fill and bold text, and the icon's
  line is heavier to match.
- Contrast of the default accent against the selected row's fill, calculated from
  `src/palette/macos.css`: 2.58:1 in light appearance and 3.11:1 in dark.

## Requirements

- The icon of a selected row has the accent color, in light and dark appearance. This applies
  to every row that `SidebarEntity` draws, including an article in Favorites.
- When the same Collection is selected in Favorites and in its own section, both icons have
  the accent color.
- The icon follows `--accent`, so it changes with the user's system accent.
- When the selection moves, the previous row's icon returns to gray. Hovering over a row does
  not change its icon's color.
- The selected row keeps its fill, its bold title and count, and its heavier icon line, so
  selection does not rely on color alone. The title and count keep their colors.
- A browser test checks the icon's color in a selected row and an unselected row, and that the
  selected icon follows `--accent`.
- `ui_styling.md` states the color of the icon in a selected sidebar row.

## Out of scope

- Icons in rows that are not selected, section headers, favorite folders, and the
  **Favorite Unavailable** row.
- The collection dropdown and icons outside the sidebar.
- The accent color itself and the selected row's fill.

## References

- [UI styling](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md)
- `src/components/sidebar/SidebarEntity.tsx`, `src/components/sidebar/SidebarEntity.module.css`,
  `src/components/sidebar/Sidebar.module.css`
- `e2e/accent-color.spec.ts`, `e2e/sidebar-controls.spec.ts`
