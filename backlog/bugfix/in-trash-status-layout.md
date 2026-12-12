# Fix the In Trash status layout

## Summary

An article in Trash shows its status in the reading-pane toolbar and in its list
row, and both layouts break at the window in the maintainer's screenshot. In the
toolbar, **In Trash** and **Restore** share a row with the address field, which
leaves the field about four characters wide (`http…`). In the list row, the
**In Trash** label wraps onto two lines. Correct both layouts without changing
what Trash does.

### Evidence and examples

Screenshot `Trash Visual Defect.png`, supplied by the maintainer: the sidebar,
list, and reading pane are all visible, and the open article was moved to Trash
with **Share → Move to Trash** and kept open. The defect has not been
reproduced separately.

- `Toolbar.tsx:485–497` renders `<span role="status">In Trash</span>` and a
  **Restore** button inside `.AddressBar`, a flex row that also holds the
  address input (`Toolbar.module.css:11–19`). The rule that wraps `.AddressBar`
  applies only when the reading pane is narrower than `25rem`
  (`Toolbar.module.css:84–98`).
- `EntityListRow.tsx:62` renders ` In Trash` inside `.Secondary`, a flex row
  (`EntityList.module.css:164–171`). The label wraps to **In** and **Trash**
  while the age and host stay on one line.

## Requirements

- The address field keeps the width it has when the article is not in Trash.
  **In Trash** and **Restore** wrap onto their own line instead of shrinking it,
  following the existing wrap rule for narrow panes, and stay adjacent as
  `docs/user_guide.md` ("Delete or restore articles") describes.
- The **In Trash** label in the list row stays on one line from the list's
  minimum width of `20rem` to its maximum of `30rem`.
- Keep the status announced (`role="status"`), keep **Restore** reachable in
  keyboard order, and keep both layouts intact when the root font size
  increases. Use `rem` lengths.
- Preserve **Restore**, the `restore-article` and `article-in-trash` test
  identifiers, and every other Trash behavior.
- Add browser coverage that fails on each layout defect. Measure widths and
  line counts, normalized by the root font size, and select controls by role or
  test identifier, not by label text.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
text remains legible and keeps its meaning when the user changes text size, and
the status does not depend on color. Verify the layouts at the default root font
size and at an increased one.

## Out of scope

- The share, bookmark, and info controls in the toolbar. The screenshot marks
  them, and no defect in them has been identified.
- Changes to what Trash does or to the **Restore article?** dialog.

## References

- `docs/user_guide.md` (Delete or restore articles)
- `src/components/content/Toolbar.tsx`
- `src/components/content/Toolbar.module.css`
- `src/components/list/EntityListRow.tsx`
- `src/components/list/EntityList.module.css`
- `docs/conventions/testing/ui_testing.md`
- [UI scaling](https://github.com/reedable/reedable/blob/main/docs/interface/ui-scaling.md)
