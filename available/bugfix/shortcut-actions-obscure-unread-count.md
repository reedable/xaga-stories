# Show the Shortcuts actions button only on hover or focus

## Summary

In the Sidebar's Shortcuts list, a node's three-dots actions button hides the
node's unread count at inconvenient times. The button should appear only when it
has visible focus, when the cursor is over the list item, or while its menu is
open.

### Evidence and examples

The Shortcuts list is an `ExpandableList` (`ShortcutList.tsx:84`) that renders
`ShortcutTree`. Each node renders its unread count in `.NodeUnreadCount`
(`ShortcutTree.tsx:357`, `:365`) and its three-dots button in `.NodeActions`
(`ShortcutTree.tsx:265`).

`ShortcutTree.module.css` hides the button with `opacity: 0` (`:49`). It shows
the button and hides the count (`opacity: 0` on `.NodeUnreadCount`, `:73–74`)
when the node row matches any of `:hover`, `:focus-within`, or
`[data-actions-open="true"]` (`:56–58`). `:focus-within` matches focus on any
element inside the row, not only on the button. The button is hidden with
`opacity`, not `display` or `visibility`, so it stays in the tab order while
hidden.

`docs/architecture/library/pins.md` (lines 264–268) documents the intended
behavior for Shortcuts folders: the menu button appears on hover and keyboard
focus and stays visible while its menu is open, and during those states the
row's unread count is visually hidden with its layout space and screen-reader
text preserved. `ShortcutTree.module.css:72` carries the same intent.

Of the Sidebar lists, only `ShortcutTree` renders both a three-dots button
(`MoreVert`, `ShortcutTree.tsx:289`) and an unread count. The Tags list also has
a three-dots trigger (`TagActions`), and its rows render no unread count.

## Requirements

- The three-dots button in a Shortcuts node is visible only under three
  conditions: the button has `:focus-visible`, the cursor is over the list item
  (the node's row), or the node's actions menu is open.
- The node's unread count is hidden under those same conditions and shown
  otherwise.
- `:focus-within` on the row does not keep the button visible.
- These requirements apply to folder rows and shortcut rows alike.
- The hidden count keeps its layout space and screen-reader text, as
  `pins.md` documents.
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

- `docs/architecture/library/pins.md`
- `src/components/sidebar/ShortcutTree.tsx`
- `src/components/sidebar/ShortcutTree.module.css`
- `src/components/sidebar/ShortcutList.tsx`
