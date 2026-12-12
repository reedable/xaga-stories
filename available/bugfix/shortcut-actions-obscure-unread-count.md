# Show the Shortcuts actions button only on hover or focus

## Summary

In the Sidebar's Shortcuts list, a node's three-dots actions button hides the
node's unread count at inconvenient times. The button should appear only when it
has visible focus or when the cursor is over the list item.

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

Of the Sidebar lists, only `ShortcutTree` renders both a three-dots button
(`MoreVert`, `ShortcutTree.tsx:289`) and an unread count. The Tags list also has
a three-dots trigger (`TagActions`), and its rows render no unread count.

## Requirements

- The three-dots button in a Shortcuts node is visible only under two
  conditions: the button has `:focus-visible`, or the cursor is over the list
  item (the node's row).
- The node's unread count is hidden under those same two conditions and shown
  otherwise.
- Neither `:focus-within` on the row nor an open actions menu
  (`[data-actions-open="true"]`) keeps the button visible. When neither
  condition holds, the button is hidden even if its menu is open.

## References

- `src/components/sidebar/ShortcutTree.tsx`
- `src/components/sidebar/ShortcutTree.module.css`
- `src/components/sidebar/ShortcutList.tsx`
