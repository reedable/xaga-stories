# Fix the collection dropdown when the Sidebar is hidden

## Summary

With the Sidebar hidden, the article list header shows a collection dropdown
(`collection-selector`) in place of the Sidebar. It does not use the shared
dropdown. Make it use the shared dropdown, and make every dropdown in the app
use it.

### Evidence and examples

The user's screenshot (Sidebar hidden, **All items** selected) shows the header
dropdown as bare text with a trailing arrow, with Refresh above it.

The hidden-Sidebar dropdown is a MUI `Select` with `multiple`, a custom
`renderValue`, and its fieldset border removed
(`src/components/list/EntityListHeader.tsx:176`,
`src/components/list/EntityList.module.css:78–86`). The compact Sidebar's
**Collection list** dropdown is a `TextField select` with the `standard` variant
(`src/components/sidebar/Sidebar.tsx:239–257`). Other dropdowns:

- Topic sort: `Select`, `standard` variant (`EntityListHeader.tsx:343`).
- Appearance settings: two `Select`s (`src/components/settings/AppearanceSettings.tsx:109,156`).
- Shortcut destination: a native-option `TextField select`
  (`src/components/dialogs/ShortcutDestination.tsx:85`), described in
  `docs/architecture/library/pins.md` as the shared destination control. It is
  shared only among the shortcut forms.
- Other `TextField select` uses: `ShortcutTree.tsx:604`, `Toolbar.tsx:501`,
  `EditFeedDialog.tsx:268`.

The repository has no dropdown component shared across these.

## Requirements

- The hidden-Sidebar dropdown uses the shared dropdown.
- One shared dropdown component provides every dropdown in the app, including
  the native-option destination control and the dialog selects. No component
  builds its own `Select` or `TextField select`.
- The shared component preserves the existing behavior of each use, including
  the hidden-Sidebar dropdown's multi-select Tag rows, its per-Tag actions and
  Tab handling, and the keyboard and screen-reader names that the existing tests
  check (`aria-label`, `role="combobox"`, `data-testid`).
- Document the shared component and its use in durable documentation.
- Update the e2e, component, and capture tests that depend on the old markup.

## Compliance

- Accessibility: every dropdown stays operable by keyboard with a visible focus
  indicator and an accessible name, and it keeps legible text and contrast at
  changed text sizes. See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).
- DRY: one authoritative implementation of the dropdown. See the
  [DRY principle](https://github.com/reedable/reedable/blob/main/docs/principles/dry.md).

## Unresolved decisions

- **Which dropdown is the shared one.** The repository has no dropdown component
  shared across the app (see Evidence and examples). The user names the existing
  dropdown, or the design, that every dropdown follows.

## References

- [Hidden-Sidebar selector](../../../../xaga/main/src/components/list/EntityListHeader.tsx)
- [Compact Sidebar dropdown](../../../../xaga/main/src/components/sidebar/Sidebar.tsx)
- [Shortcut destination control](../../../../xaga/main/src/components/dialogs/ShortcutDestination.tsx)
- [App layout](../../../../xaga/main/docs/architecture/interface/app_layout.md)
- [List view](../../../../xaga/main/docs/architecture/interface/list_view.md)
- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Share button styling](../feature/shared-button-styling.md)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
