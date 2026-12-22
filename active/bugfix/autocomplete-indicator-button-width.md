# Make icon-only buttons square

## Summary

The dropdown button in the Sidebar's **Filter library** input is elongated: a
wide, flat pill that crowds the input's capsule. The documented shape of an
icon-only button is square. The theme makes `small` and `medium` icon buttons
elongated, and every `IconButton` takes that size, including the indicators MUI
renders inside `Autocomplete`. Make the theme square, so every icon-only button
is fixed together and no component restyles it.

### Evidence and examples

The user's screenshot (Sidebar, **Filter library**, empty) shows the popup
button as a grey pill about twice as wide as the chevron, inside the outlined
capsule.

Cause, from the code on `develop`: `iconButtonSize` in
`src/theme/appTheme.ts:40` sets `small` to 1.5rem × 2.375rem and `medium` to
1.75rem × 2.625rem, each with a capsule radius, and applies them through
`MuiIconButton` (`appTheme.ts:185`). `TagTextFilter` renders a MUI `Autocomplete`
(`src/components/TagTextFilter.tsx:85`) whose popup and clear indicators are
`IconButton`s, so they take that size. The Smart Folder dialog's Tag, Feed, and
Topic fields (`SmartFolderDialog.tsx:202`) are also `Autocomplete`s.
[UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
documents `IconButton` as square at 1.5rem, 1.75rem, and 2rem.

## Requirements

- `IconButton` is square at 1.5rem (`small`), 1.75rem (`medium`), and 2rem
  (`large`), defined once in the theme. No component or CSS module restates its
  size.
- The `Autocomplete` indicators in `TagTextFilter` and the Smart Folder dialog
  are square without any change at their call sites.
- Input text and Tag chips do not shift or clip when an indicator appears or
  disappears, and each indicator keeps a visible keyboard focus indicator.
- A browser test measures an icon-only button of each size and an `Autocomplete`
  indicator, and asserts width equals height.
- Update the comment above `iconButtonSize` and any documentation or screenshots
  that show the elongated shape.

## Out of scope

- Button and toggle-button sizes.

## References

- [App theme](../../../../xaga/main/src/theme/appTheme.ts)
- [Tag text filter](../../../../xaga/main/src/components/TagTextFilter.tsx)
- [Smart Folder dialog](../../../../xaga/main/src/components/dialogs/SmartFolderDialog.tsx)
- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Share button styling](../../active/feature/shared-button-styling.md)
