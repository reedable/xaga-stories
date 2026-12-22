# Fix the collection dropdown when the Sidebar is hidden

## Summary

With the Sidebar hidden, the article list header shows a collection dropdown
(`collection-selector`) in place of the Sidebar. It does not use the shared
dropdown. Make it use the shared dropdown, and make every dropdown in the app
use it.

### Evidence and examples

The shared dropdown is `Dropdown` (`src/components/Dropdown.tsx`), added on
`develop` in commit `6b99c802`. It wraps a single-choice MUI `Select` in the
capsule style with macOS pop-up chevrons, and says to style it there, not at
call sites. The Sidebar's **Collection list** selector (`Sidebar.tsx:234`) and
the Topic sort (`EntityListHeader.tsx:339`) already use it.

The user's screenshot (Sidebar hidden, **All items** selected) shows the
hidden-Sidebar collection dropdown as bare text with a trailing arrow. It is a
raw MUI `Select` with `multiple` and a borderless fieldset
(`EntityListHeader.tsx:172–205`, `EntityList.module.css` `.CollectionSelect`).

Other selects on `develop` that do not use `Dropdown`:

- `src/components/settings/AppearanceSettings.tsx:108,155` (`Select`)
- `src/components/content/Toolbar.tsx:501` (`TextField select`)
- `src/components/dialogs/EditFeedDialog.tsx:268` (`TextField select`)
- `src/components/dialogs/ShortcutDestination.tsx:85` (native-option
  `TextField select`), used by the Feed, Topic, Site, and shortcut forms
- `src/components/sidebar/ShortcutTree.tsx:601` (`TextField select`)

`Dropdown` omits `variant` and `size` and renders a single choice. The
hidden-Sidebar dropdown is multi-select, with Tag checkboxes, per-Tag actions,
and custom Tab handling.

## Requirements

- The hidden-Sidebar collection dropdown uses `Dropdown`.
- `Dropdown` provides every dropdown in the app, including the native-option
  destination control and the dialog selects. No component builds its own
  `Select` or `TextField select`. Extend `Dropdown` where a use needs more than
  it supports today.
- `Dropdown` preserves the existing behavior of each use, including
  the hidden-Sidebar dropdown's multi-select Tag rows, its per-Tag actions and
  Tab handling, and the keyboard and screen-reader names that the existing tests
  check (`aria-label`, `role="combobox"`, `data-testid`).
- Document `Dropdown` and its use in durable documentation.
- Update the e2e, component, and capture tests that depend on the old markup.

## Compliance

- Accessibility: every dropdown stays operable by keyboard with a visible focus
  indicator and an accessible name, and it keeps legible text and contrast at
  changed text sizes. See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).
- DRY: one authoritative implementation of the dropdown. See the
  [DRY principle](https://github.com/reedable/reedable/blob/main/docs/principles/dry.md).

## References

- [Shared Dropdown (on `develop`)](../../../../xaga/main/src/components/Dropdown.tsx)
- [Hidden-Sidebar selector](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [Compact Sidebar dropdown](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Shortcut destination control](../../../../xaga/main/src/components/dialogs/ShortcutDestination.tsx)
- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [List view](../../../../xaga/main/docs/architecture/interface/list_view.md)
- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Share button styling](../../backlog/feature/shared-button-styling.md)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
