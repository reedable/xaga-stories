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

The user supplied a reference icon: a rounded rectangle with a narrow filled
panel on its left, in the outlined style used by the toolbar.

The shared toolbar controls `ToolbarCapsule` and `ToolbarControls` (`develop`
commit `6b99c802`) already draw the Sidebar's filter and refresh group
(`AppLayout.tsx:296`).

## Requirements

- A toolbar button, built from the shared toolbar controls, toggles the Sidebar, using the same `setShowSidebar` path as
  the menu item, so the preference persists and the menu checkmark stays in
  sync in both directions.
- The macOS menu item remains and behaves as it does today.
- The button exposes its state (pressed or not) and an accessible name and
  tooltip, and operates by keyboard with a visible focus indicator.
- It is available whether the Sidebar is shown or hidden, so a user who hides
  the Sidebar can show it again from the toolbar.
- Add component and e2e coverage for toggling from the button and from the menu
  event; update the user guide and the layout documentation.

## Compliance

- Accessibility: state, name, keyboard operation, focus, and contrast as above.
  See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

## Unresolved decisions

- **Placement.** Which toolbar holds the button: the title bar, the article list
  header, or the reading-pane toolbar (`src/components/content/Toolbar.tsx`). The
  reading-pane toolbar is dismissed with the article (see app layout
  documentation), so a button there is unavailable when no article is open. The
  title bar is `src/components/titlebar/TitleBar.tsx`, which holds only the
  traffic-light spacer today.
- **Icon.** Whether to use the supplied icon or an MUI icon; MUI is the
  icon source elsewhere, and the supplied icon's source and license are not
  recorded.

## Out of scope

- Changing the menu item's label, shortcut, or behavior.
- The hidden-Sidebar dropdown defect (see
  [the dropdown bugfix](../bugfix/hidden-sidebar-collection-dropdown.md)).

## References

- [Menu definition](../../../../xaga/main/src-tauri/src/menus.rs)
- [Appearance provider](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
- [App layout code](../../../../xaga/main/src/AppLayout.tsx)
- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [User guide](../../../../xaga/main/docs/user_guide.md)
