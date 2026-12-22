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

## Requirements

- Button dimensions (height, padding, font size, and corner radius) match the
  macOS 27 button sizes the user specifies.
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

- **Target sizes.** Which macOS 27 button sizes apply (for example, regular,
  small, and mini), and what are their exact dimensions? No source for macOS 27
  dimensions exists in the repository; the user supplies it.
- **Which controls count as buttons.** Whether `IconButton`, `ToggleButton`,
  and `ButtonBase`-based list controls take the new sizing, or only `Button`.
- **Location of central styling.** The MUI theme is one candidate; the user
  decides the mechanism, with its costs for non-MUI elements.

## References

- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Theme setup](../../../../xaga/main/src/providers/AppearanceProvider.tsx)
- [UI and UX testing](../../../../xaga/main/docs/conventions/testing/ui_testing.md)
