# Change article and annotation color in the Inspector

## Summary

Make the existing bookmark and annotation colors viewable and changeable
from the shared Inspector.

## Requirements

- Show the current color of the Inspector’s explicit target and let users
  select a color from the existing palette.
- Use the existing article bookmark and annotation recolor operations.
  Preserve comments and other saved state. Follow the replacement annotation
  identity when recoloring changes it.
- Show color in read-only mode and apply existing write restrictions to the
  controls.

## Remaining work

- Add the palette to both Inspector targets and verify updates in the
  Inspector, reader, and open list. Cover failed writes and annotation
  replacement without losing the selected passage.

## References

- [Inspector design](../../xaga/docs/architecture/article_inspector.md)
- [Bookmark and color model](../../xaga/docs/architecture/organization_model.md#reading-state-bookmarks-and-color)
- [ListView annotation selection](../../xaga/docs/architecture/list_view.md#annotation-selection-after-edits)
