# Move Empty Trash to the List View footer and fix Restore

## Summary

Move **Empty Trash** from the top of the Trash list into the List View footer,
where **Mark all read** sits. The footer becomes the home for the list's bulk
actions; this story moves Empty Trash and establishes that rule, and later bulk
actions follow it.

The same Trash screen has a second defect: the toolbar's **Restore** button is
smaller than the **Reader** menu beside it and has no accent fill although it is
the call to action. This story fixes both.

### Evidence and examples

In Trash, `EmptyTrashButton` renders a full-width button directly under the
"Trash" heading, above the first article
(`src/components/list/EntityList.tsx:611–613`,
`src/components/list/EmptyTrashButton.tsx:50–59`). It sits at the top, away from
the footer toolbar, and reads as part of the heading rather than as an action on
the list.

The footer is `css.Toolbar` at `EntityList.tsx:732–750`. It holds **Mark all
read** (`data-testid="mark-all-read"`), which is disabled in Trash
(`selectedScope.id === TRASH.id`) and absent when `articleScopeId` is set.
Empty Trash is not subject to the `articleScopeId` condition today.

### Restore

In the article toolbar for a Trashed article, Restore was `<Button size="small">`
with no `variant` (`Toolbar.tsx`): `1.25rem` high with `0.6875rem` text
(`appTheme.ts`). The Reader menu is the shared `Dropdown`, `1.5rem` through
`className` in `Toolbar.module.css`, the macOS regular size. macOS 27 sizes push
buttons and pop-up buttons alike at each control size (measured with
`sizeToFit()` on macOS 27.2.1: 16, 20, 24, 28, and 36 pt, mini to extra large).
The theme gives the accent fill to `variant="contained"`. MUI's base button sets
`margin: 0`, so a one-class margin rule on it does not apply.

The confirmation dialog, the `listTrashedEntries` count, `emptyTrash`, and the
`announceTrashEmptied` event are unchanged.

## Requirements

- In Trash, Empty Trash appears in the List View footer, in the position where
  Mark all read appears in other scopes, in place of Mark all read. It no longer
  appears at the top of the list.
- The button is styled as destructive.
- Its label, `data-testid` (`empty-trash`), disabled states (read-only library,
  busy), and the confirmation flow (count, Cancel, `confirm-empty-trash`) behave
  as they do today.
- The footer is the place for the list's bulk actions. Document that rule in the
  List View architecture doc so later bulk actions are added there.
- The footer button's accessible name, keyboard operation, and visible focus
  match Mark all read.
- The footer is `2.5rem` high including its top border, the height of a Sidebar
  section header, so the two top lines meet. A browser test compares them.
- Restore, in the Trash toolbar, is the regular size (`1.5rem`, `0.8125rem` text),
  the same as the Reader menu, which does not change. It takes the accent fill
  (`variant="contained"`), keeps its disabled state and the focus move to it after
  Move to Trash, and has `0.25rem` after it, equal to the space above and below it
  in the `2rem` capsule. A browser test compares its height with Reader's.
- Update the e2e and component coverage that locates the button, and update the
  user guide's Trash section.

## Decisions

- **Trash footer contents (decided).** In Trash the footer shows Empty Trash in
  place of Mark all read, so Trash has one footer action.
- **Destructive styling (decided).** The footer button is styled as destructive,
  since Empty Trash permanently deletes. See the
  [destructive interactions spike](../../available/spike/destructive-interactions.md).
- **Article scope (no decision needed).** `articleScopeId` scopes the list to one
  Article; Trash is a separate scope (`shortcutId: TRASH.id`,
  `useRestoreStartupView.ts:19–26`). They are not combined, so hiding the footer
  in Article scope does not affect Empty Trash.

- **Which Trash toolbar control is wrong (decided).** Restore. Reader keeps the
  regular size.
- **Restore is the call to action (decided).** It takes the accent fill.

## Out of scope

- Adding other bulk actions. They follow the footer rule in a later story.
- Changing the confirmation dialog or what Empty Trash deletes.
- Reader and `Dropdown`. Whether `Dropdown` gets themed sizes is not decided and
  is not part of this story.
- The "Restore article?" dialog.

## References

- [List View footer and Trash placement](../../../../xaga/main/src/components/list/EntityList.tsx)
- [Empty Trash button](../../../../xaga/main/src/components/list/EmptyTrashButton.tsx)
- [Trash e2e](../../../../xaga/main/e2e/trash.spec.ts)
- [List View](../../../../xaga/main/docs/architecture/interface/list_view.md)
- [User guide](../../../../xaga/main/docs/user_guide.md)
