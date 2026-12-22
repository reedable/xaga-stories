# Share button styling and match macOS 27 button size

## Summary

Make Xaga buttons match the size of macOS 27 buttons, and define their styling
in one central place that every Xaga button uses.

### Evidence and examples

Xaga buttons come from MUI (`Button`, `IconButton`, `ToggleButton`, and
`ButtonBase`) in about 25 components, for example
`src/components/sidebar/LibraryUpgradeControl.tsx:350` and
`src/components/search/SearchResultList.tsx:142`. The MUI theme sets only the
palette mode (`src/providers/AppearanceProvider.tsx:60–62`), so no button
styling is central today. Components override button appearance in their own
CSS, for example `src/components/list/EntityList.module.css:102` and
`src/components/sidebar/RowActions.module.css:10`.

Observed on macOS 27.2.1 with `NSButton` push buttons sized by `sizeToFit()`
(title "Cancel" for the text row, a `plus` symbol for the icon row):

| Control size | Height (pt) | Font (pt) | Width with "Cancel" (pt) | Width, icon only (pt) |
|---|---|---|---|---|
| mini | 16 | 9 | 47 | 26 |
| small | 20 | 11 | 56 | 32 |
| regular | 24 | 13 | 66 | 38 |
| large | 28 | 13 | 70 | 42 |
| extraLarge | 36 | 13 | 78 | 50 |

Not measured: corner radius (offscreen and shown-window bitmap renders came back
transparent; a screenshot of a visible window is needed), and the bezel size of
circular and toggle controls.

All 8 `<button>` elements in `src/` are rendered by MUI components, so a
`createTheme` component override reaches them.

## Requirements

- Button dimensions (height, padding, font size, and corner radius) match the
  macOS 27 button sizes the user chooses from the observed table. Corner radius
  is measured before implementation.
- One location defines button styling. Every Xaga button reads its styling from
  that location; no component restates the shared dimensions.
- Per-component overrides remain only for deliberate exceptions, each
  with a stated reason.
- Lengths follow the [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
  convention.
- Update the browser captures and e2e tests that depend on the old button
  dimensions.
- Document where button styling lives in durable documentation.

## Compliance

- Accessibility: text stays legible at changed sizes, focus remains visible, and
  essential buttons remain keyboard-operable. Verify with a changed text size
  and the keyboard. See the
  [accessibility principle](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md).

## Out of scope

- Non-button controls such as text fields, checkboxes, and menu items, unless
  the user adds them.

## Unresolved decisions

- **Target sizes.** Which of the observed macOS 27 sizes Xaga uses (for example,
  regular only, or regular plus small for dense areas such as the sidebar).
- **Which controls count as buttons.** Whether `IconButton`, `ToggleButton`,
  and `ButtonBase`-based list controls take the new sizing, or only `Button`.
- **Location of central styling.** The MUI theme (`createTheme` component
  overrides) is the candidate the code supports: every button in `src/` is MUI.
  The user decides the mechanism.

## References

- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Theme setup](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
