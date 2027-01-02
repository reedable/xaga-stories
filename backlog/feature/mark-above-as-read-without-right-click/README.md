# Mark articles above as read without a right-click

## Summary

**Mark This and Above as Read** and **Mark Above as Read** are only in context menus. Nothing on
screen shows that they exist, and a user who cannot right-click or press a menu key cannot use them.
Give both a visible control.

### Evidence and examples

Found in Xaga at `57b015b3` by reading the code.

- **Mark This and Above as Read** is only in an article's context menu
  (`src/components/list/ArticleContextMenu.tsx`). It opens with a right-click, a Control-click, the
  Menu key, or Shift+F10.
- **Mark Above as Read** is only in a date heading's context menu
  (`src/components/list/DateGroupContextMenu.tsx`). The heading is not a tab stop, so this menu needs
  a right-click or Control-click. From the keyboard, **Mark This and Above as Read** on the last
  article above the heading marks the same articles.
- The other commands for read status have visible controls. **Mark as Read** and **Mark as Unread**
  are in the reading pane's toolbar, and **Mark All Read** is below the list.
- The iPhone and iPad app is read-only, so these commands are turned off there. Whether a long press
  opens these menus in that app has not been tested.

## Development style

**Rapid iteration.** Tests can show which articles are marked. Only the user can judge whether the
controls are easy to find without crowding the list.

Points to judge:

- **Is the command for an article where a user would look for it?** First build
  **Mark This and Above as Read** beside **Mark as Read** in the reading pane's toolbar. Open an
  article partway down Unread and use it.
- **Does a button on each date heading crowd the list?** First build one at the end of the heading,
  always visible. Scroll a list that covers several dates.

## Requirements

- A user can mark an article and everything above it as read with a visible control, using only
  clicks or taps.
- A user can mark everything above a date as read in the same way.
- Each control works from the keyboard and has an accessible name that says what it marks.
- No control appears only while the pointer is over it.
- The new controls mark the same articles as the menu commands, and the same articles stay in or
  leave the list.
- The controls are disabled when the library is read-only or there is nothing to mark.
- The context menus keep their commands.

## Open decisions

- **Where do the controls go?** The points to judge start with the first choice.
  - _The toolbar and the date headings._ Each control is next to what it acts on. The user has to open
    an article to use the one in the toolbar.
  - _A menu on **Mark All Read**._ This adds nothing to the rows. Its commands need a selected article
    to measure from, and it is far from the article or date.
  - _A button on every row._ This is the most direct, and adds the most to the list.
- **What happens when the open article is not in the list?** An article opened from a link or from
  Search has nothing above it. The command could be disabled or hidden.

## Out of scope

- Marking articles below a point in the list.
- Other commands that are only in context menus.
- Changing what the existing commands mark.

## Remaining work

- Script the story's tests after the decisions. `e2e/article-context-menu.spec.ts` already covers the
  menu commands and must keep passing.

## References

- [Article context menu](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#article-context-menu)
- `src/components/list/EntityList.tsx`
- `src/components/content/Toolbar.tsx`
