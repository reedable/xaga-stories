# Fix the toolbar and status presentation of articles in Trash

## Summary

An article in Trash has four presentation defects in the maintainer's
screenshot. The reading-pane toolbar shows the reload, share, bookmark, and info
buttons, which do not apply to an article in Trash. The toolbar's **In Trash**
and **Restore** sit left of the Reader/Summary dropdown, and **In Trash** is
larger than the dropdown label. In the list row, the **In Trash** status wraps
onto two lines. Correct all four.

### Evidence and examples

Screenshot `Trash Visual Defect.png`, supplied by the maintainer and not stored
in either repository: the sidebar,
list, and reading pane are all visible, and the open article was moved to Trash
with **Share → Move to Trash** and kept open. The defect has not been
reproduced separately. The code references below support each claim without the
screenshot.

- For an article in Trash the toolbar still renders the reload button, disabled
  (`Toolbar.tsx:554`, shown dimmed in the screenshot), the share button, enabled
  (`Toolbar.tsx:578`), the bookmark button, enabled (`Toolbar.tsx:667–677`), and the
  info button, enabled (`Toolbar.tsx:724–737`). The bookmark popover is
  read-only in Trash (`Toolbar.tsx:712–717`). The Share menu offers **Open in
  default browser** and **Show QR code**, and hides **Move to Trash**
  (`Toolbar.tsx:607`). **Add to Shortcuts** and **Mark as read/unread** are
  already disabled in Trash (`Toolbar.tsx:623`, `:646`), and **Show Original
  Site** is disabled (`Toolbar.tsx:437`). Removing the share button therefore
  removes the only access to **Open in default browser** and **Show QR code**
  for an article in Trash.
- `e2e/trash.spec.ts:21–31` opens the Share menu for an article in Trash.
- The info button renders only when the Inspector is hidden, which is the narrow
  layout (`src/components/content/EntityView.tsx:357–364`). In wide layouts the
  inline Inspector stays visible in Trash and is not affected by this story.
- **Move to Trash** is offered only in the Share menu (`Toolbar.tsx:607–618`),
  an MUI `Menu`, which blocks the rest of the page while it is open, so the
  bookmark popover cannot be open when an article moves to Trash from this
  window. Annotation details open from the annotation tooltip's **Show annotation
  details** (`src/components/content/AnnotationTooltip.tsx:103–109`), not from
  the toolbar, and this story does not change that path.
- The Inspector has in-Trash branches: it tells the user to restore the article
  to edit its tags or Topics and omits Related items
  (`src/components/content/Inspector.tsx:166–190`). `docs/user_guide.md`
  ("Delete or restore articles") says that in Trash you can view an article's
  content and annotations.
- `Toolbar.tsx:485–497` renders `<span role="status">In Trash</span>` and a
  **Restore** button inside `.AddressBar`, a flex row that also holds the
  address input (`Toolbar.module.css:11–19`), before the group that holds the
  Reader/Summary dropdown (`Toolbar.tsx:499–507`).
- The **In Trash** span in the toolbar has no style of its own
  (`Toolbar.tsx:487`), so it takes the toolbar's text size. The Reader/Summary
  dropdown label is `0.8125rem` (`Toolbar.module.css:53–56`). In the screenshot
  **In Trash** is visibly larger than **Reader**.
- `EntityListRow.tsx:62` renders ` In Trash` inside `.Secondary`, a flex row
  (`EntityList.module.css:164–171`). The label wraps to **In** and **Trash**
  while the age and host stay on one line.

## Requirements

- The toolbar does not show the reload, share, bookmark, or info buttons for an
  article in Trash. Update `docs/user_guide.md` ("Delete or restore articles")
  where it describes an article in Trash.
  `docs/architecture/interface/article_inspector.md` (lines 62–65) describes the
  toolbar button that opens the Inspector drawer; update it to say the button is
  absent for an article in Trash.
- The four buttons are removed, not disabled. All other toolbar controls are
  unchanged. While an article is in Trash, **Open in default browser**,
  **Show QR code**, the bookmark comment and color popover, and the article
  details are no longer reachable from the toolbar.
- When the Share button disappears because the article moved to Trash, focus
  goes to the **Restore** button, which is enabled at that moment.
- An open Inspector drawer closes when the article goes into Trash. This is a
  defensive rule for a state no current path reaches: Move to Trash is offered
  only in the Share menu (`Toolbar.tsx:607–618`), and the drawer is modal
  (`src/components/content/EntityView.tsx:443–460`). It covers a trash event
  that arrives while the drawer is open.
- **In Trash** and **Restore** appear to the right of the Reader/Summary
  dropdown, adjacent to each other as `docs/user_guide.md` ("Delete or restore
  articles") describes. Whether the dropdown is rendered does not change where
  they sit.
- The toolbar's **In Trash** text is the same size as the Reader/Summary
  dropdown label.
- The **In Trash** status in an `EntityList` row does not wrap.
- Verify the story as the
  [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  requires, using the `verify-implementation` skill.
- Update the browser tests for the affected workflows, and run them, as
  `docs/conventions/testing/ui_testing.md` and the shared
  [automated testing](https://github.com/reedable/reedable/blob/main/docs/development/automated-testing.md)
  guidance require.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
this story follows the principle. Verify the affected behavior as it and the
project's UI testing convention require.

## References

- `docs/user_guide.md` (Delete or restore articles)
- `src/components/content/Toolbar.tsx`
- `src/components/content/Toolbar.module.css`
- `src/components/list/EntityListRow.tsx`
- `src/components/list/EntityList.module.css`
