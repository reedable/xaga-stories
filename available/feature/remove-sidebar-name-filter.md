# Remove the Filter collections input from the Sidebar

## Summary

Remove the **Filter collections** text input from the Sidebar filter panel, with
the behavior that depends on it: narrowing the Sidebar by Collection name,
highlighting the matching text in names, and the clear control. The panel keeps
the All, Saved, and Unread choice.

### Evidence and examples

Paths are in Xaga `main`.

- The input and its **Clear collection filter** button are in
  `src/components/sidebar/SidebarFilterPanel.tsx`. Its test ids are
  `filter-collections` and `clear-collection-filter`.
- `Sidebar.tsx` matches Collection titles against the text (`nameFilter`) and
  provides it to `HighlightedName` through `NameHighlightContext`.
- `AppLayout.tsx` holds the text through `useNameFilter`. It resets when the
  library changes.
- `SidebarFilterControl.tsx` counts a non-empty text as an active filter, which
  lights the button's dot and changes its accessible name.
- Opening the panel with the button focuses the text input.
- Documented in `docs/user_guide.md` (Filter collections and items) and
  `docs/architecture/library/pins.md` (Collection filter).

## Requirements

- The filter panel shows only the All, Saved, and Unread choice, and the context
  input **Filter library**, added in [Xaga PR #221](https://github.com/reedable/xaga/pull/221).
- No code path filters or highlights Sidebar names by typed text. Remove the
  name-filter state, props, hook, highlight context, and their tests.
- Section headers read `matched of total` only when the All, Saved, or Unread
  choice, or the context, filters Collections.
- The filter button's dot and accessible name reflect only the choice and the
  context.
- Opening the panel with the button focuses the first control in the panel. Escape
  still closes the panel and returns focus to the button.
- Update `docs/user_guide.md` and `docs/architecture/library/pins.md`, and any
  training lesson that mentions the input.
- Remove references to the input from the remaining documents that describe the
  panel.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

- After the input is removed, keyboard focus order in the panel stays logical and
  focus moves to a control that exists when the panel opens.

### Native WebView verification

On the code shipped in Xaga PR #221, the native collection filter menu test
passed. The native GUI suite then stopped in
`src-tauri/tests/webview_policy.rs` because the summary rename changed the
Objective-C selector `description` to `summary`. Restore the Cocoa selector
`description`, then run `npm run verify:completion` on the final changes in a
macOS desktop session. Confirm that `webview_policy` passes and the remaining
native GUI tests run to completion.

## Out of scope

- Changing what All, Saved, Unread, or the context match.
- Filtering inside the ListView.

## References

- [Filter panel](../../../../xaga/main/src/components/sidebar/SidebarFilterPanel.tsx)
- [Sidebar](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Collection filter](../../../../xaga/main/docs/architecture/library/pins.md#collection-filter)
- [Filter collections and items](../../../../xaga/main/docs/user_guide.md#filter-collections-and-items)
