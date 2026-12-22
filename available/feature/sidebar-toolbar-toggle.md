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

## References

- [Menu definition](../../../../xaga/main/src-tauri/src/menus.rs)
- [Appearance provider](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
- [Sidebar button group](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [List View header](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [App layout code](../../../../xaga/main/src/AppLayout.tsx)
- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [User guide](../../../../xaga/main/docs/user_guide.md)
