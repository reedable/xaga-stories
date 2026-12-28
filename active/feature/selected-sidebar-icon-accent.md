# Show the selected sidebar Collection's icon in the accent color

## Summary

When a Collection is selected in the sidebar, its icon turns the accent color. Today the icon
stays gray.

## Requirements

- The icon of the selected Collection in the sidebar has the accent color (`--accent`).
- The icons of Collections that are not selected stay gray.
- The icon of a selected sidebar row is visibly bolder than in a row that is not selected, to match
  the bold title. Every sidebar icon stays legible at that weight.

## Out of scope

- Articles in Favorites, which are not Collections.
- Any other change to how the selected row looks.

## References

- [Collection vocabulary](https://github.com/reedable/xaga/blob/main/docs/conventions/vocabulary/semantic_vocabulary.md#collection)
- `src/components/sidebar/SidebarEntity.tsx`, `src/components/sidebar/SidebarEntity.module.css`
