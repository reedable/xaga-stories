# Add a toolbar button to show and hide the Sidebar

## Summary

Add a toolbar button that shows and hides the Sidebar. The macOS **View > Show
Sidebar** menu item stays, and both controls change the same preference.

### Evidence and examples

The Show Sidebar preference is the single source of visibility. The menu item
`show_sidebar` (`src-tauri/src/menus.rs:170–176`) emits `menu:show-sidebar`;
`AppearanceProvider` saves it through `setShowSidebar`
(`src/providers/AppearanceProvider.tsx:115–120,180`); `AppLayout` renders the
Sidebar when `showSidebar` is true (`src/AppLayout.tsx:296`). Window width does
not change it (`docs/architecture/interface/app_layout.md`).

The button uses the icon the user supplied: a rounded rectangle with a narrow
filled panel on its left, in the outlined style used by the toolbar.

On `develop` (commit `6b99c802`), the Sidebar's button group is a
`ToolbarCapsule` holding Filter and Refresh (`src/components/sidebar/Sidebar.tsx:296`).
With the Sidebar hidden, the List View header shows its own bare Refresh
(`src/components/list/EntityListHeader.tsx:144–167`) and no Filter. The
collection Edit gear (`edit-collection`, `EntityListHeader.tsx:132`) appears
only when the Sidebar is shown. The filter panel is rendered by the Sidebar
(`Sidebar.tsx:332`).

## Requirements

- The Sidebar's button group gains a Show/Hide Sidebar button to the right of
  Refresh, built from the shared toolbar controls.
- With the Sidebar hidden, the same button group appears in the List View
  toolbar, without Filter and including the collection Edit gear. The group's
  Refresh replaces the header's current bare Refresh.
- The button toggles through the same `setShowSidebar` path as the menu item, so
  the preference persists and the menu checkmark stays in sync in both
  directions. The macOS menu item remains and behaves as it does today.
- The button exposes its state (pressed or not), has an accessible name and a
  title, and operates by keyboard with a visible focus indicator.
- It is available whether the Sidebar is shown or hidden, so a user who hides the
  Sidebar can show it again from the List View toolbar.
- Showing and hiding the Sidebar animates its width, with the other columns
  following it, using the duration and easing of inline Search (300 ms,
  `cubic-bezier(0.4, 0, 0.2, 1)`) and no fading. The Sidebar is inert while it
  slides away, then unmounts.
- The List View header changes height in the same interval: the heading row and
  the collection selector collapse and expand over each other, without fading.
- With `prefers-reduced-motion: reduce`, neither changes with animation.
- A toggle pressed from the keyboard leaves focus on the toggle in the group that
  remains available.
- The Sidebar fills the full height of its row while shown and while sliding.
- Add component and e2e coverage for toggling from the button and from the menu
  event; update the user guide and the layout documentation.

## Compliance

- Accessibility: state, name, keyboard operation, focus, and contrast as above.
  See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

## Out of scope

- Changing the menu item's label, shortcut, or behavior.
- The hidden-Sidebar dropdown defect (see
  [the dropdown bugfix](../bugfix/hidden-sidebar-collection-dropdown.md)).

## Remaining work

### Verification handoff

Verify on a macOS desktop build; the browser tests cannot reach the native menu
or a real display.

- **Commit:** merge `c8cf3406` in the local `develop` worktree
  (`/Users/reedable/Development/xaga/develop`), which merges the feature branch
  `feature/sidebar-toolbar-toggle` at `44bdb60f`. Nothing is pushed.
- **Menu checkmark.** Open View. Click the toolbar toggle: **Show Sidebar** is
  unchecked and the Sidebar hides. Click the toggle again: it is checked and the
  Sidebar shows. Choose **View > Show Sidebar** each way: the toggle's pressed
  state follows. Record the observed checkmark after each step.
- **Animation.** With Reduce Motion off, hide and show the Sidebar. The width
  slides, the list and reading pane follow, and the header changes height with
  it. Record any jump, gap, flicker, or a reading pane or Search that changes
  presentation mid-slide. With Reduce Motion on, both change at once.
- **Keyboard.** Tab to the toggle and press Space: focus stays on a toggle after
  the Sidebar hides, and after it shows.
- **Full browser suite.** `npm run test:browser` on the merged commit, with port
  1421 free. On this machine 35 tests across 32 specs fail on the unmodified
  base `6b99c802` as well; the story's change adds none, but they are unresolved.

## References

- [Menu definition](../../../../xaga/main/src-tauri/src/menus.rs)
- [Appearance provider](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
- [Sidebar button group](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [List View header](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [App layout code](../../../../xaga/main/src/AppLayout.tsx)
- [Layout motion](../../../../xaga/main/src/hooks/useLayoutMotion.ts)
- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [User guide](../../../../xaga/main/docs/user_guide.md)
