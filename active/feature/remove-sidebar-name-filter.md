# Remove the Filter collections input from the Sidebar

## Summary

Remove the **Filter collections** text input from the Sidebar filter panel, with
the clear control. The panel keeps the All, Saved, and Unread choice and the
**Filter library** input. **Filter library** takes over what the removed input
did: its text also narrow the Sidebar by Collection name and highlight the
matching text in names. The Sidebar shows the union of the two results.

### Evidence and examples

Paths are in Xaga `main`.

- The input and its **Clear collection filter** button are in
  `src/components/sidebar/SidebarFilterPanel.tsx`. Its test ids are
  `filter-collections` and `clear-collection-filter`.
- `Sidebar.tsx` matches Collection titles against the text (`nameFilter`) and
  provides it to `HighlightedName` through `NameHighlightContext`, which holds
  one string. **Filter library** holds one text, which items match as one
  phrase (`matches_text` in `crates/xaga-core/src/query/library_filter.rs`).
- `AppLayout.tsx` holds the text through `useNameFilter`. It resets when the
  library changes.
- `SidebarFilterControl.tsx` counts a non-empty text as an active filter, which
  lights the button's dot and changes its accessible name.
- Opening the panel with the button focuses the text input.
- Documented in `docs/user_guide.md` (Filter collections and items) and
  `docs/architecture/library/pins.md` (Collection filter).

## Requirements

- The filter panel shows only the All, Saved, and Unread choice, and the
  **Filter library** input, added in [Xaga PR #221](https://github.com/reedable/xaga/pull/221).
- No code path takes text from the removed input. Remove its state, props, hook,
  and their tests.
- The text of **Filter library** also matches Collection names. A name matches
  when it contains the trimmed text, ignoring case, as items do and as the
  removed input matched. A chosen tag takes no part in name matching and does not
  narrow names. With no text, no name matches.
- A Collection is shown when it passes the existing library filter, or its name
  matches. The name match ignores tags and the All, Saved, and Unread choice. A
  Collection shown only for its name appears under every choice, including
  Unread and Saved, and under any chosen tag.
- A Collection's number and the list it opens follow the choice and the library
  filter, never its name. A Collection shown only for its name can show 0 and
  open an empty list. The number still equals the items its list shows.
- Collections keep the order of the existing library filter: number, descending,
  then name.
- Names in the Sidebar sections highlight every case-insensitive occurrence of
  the text, including group names, as they now do for the removed text. A
  Collection shown for its items can have no highlight. With no text, nothing
  is highlighted.
- `HighlightedName` and `NameHighlightContext` keep taking one string, now the
  trimmed, lowercased text of **Filter library**. Keep their tests.
- Section headers read `matched of total` only when the All, Saved, or Unread
  choice, or the library filter, filters Collections. Matched counts the union.
- The filter button's dot and accessible name reflect only the choice and the
  library filter.
- Opening the panel with the button focuses the first control in the panel. Escape
  still closes the panel and returns focus to the button.
- Update `docs/user_guide.md` and `docs/architecture/library/pins.md`, and any
  training lesson that mentions the input.
- Remove references to the input from the remaining documents that describe the
  panel.
- Restore the Cocoa selector `description` in `src-tauri`, which the summary
  rename changed to `summary`. The native GUI suite stops at
  `src-tauri/tests/webview_policy.rs` until it is restored, and so blocks
  `npm run verify:completion` for this story.

## Compliance

Follow [Reedable's accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

- After the input is removed, keyboard focus order in the panel stays logical and
  focus moves to a control that exists when the panel opens.

## Out of scope

- Changing which items All, Saved, Unread, or the library filter match, or the
  contents of any list.
- Filtering inside the ListView.

## Remaining work

### Verification handoff

On the code shipped in Xaga PR #221, the native collection filter menu test
passed, and the native GUI suite then stopped in `webview_policy`. On the final
changes, in a macOS desktop session, run `npm run verify:completion`. Record
that `webview_policy` passes and that the remaining native GUI tests run to
completion.

## References

- [Filter panel](../../../../xaga/main/src/components/sidebar/SidebarFilterPanel.tsx)
- [Sidebar](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Collection filter](../../../../xaga/main/docs/architecture/library/pins.md#collection-filter)
- [Filter collections and items](../../../../xaga/main/docs/user_guide.md#filter-collections-and-items)
