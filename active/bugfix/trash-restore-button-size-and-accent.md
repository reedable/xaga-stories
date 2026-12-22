# Match the Restore button's size to Reader and give it the accent fill

## Summary

In the article toolbar for a Trashed article, **Restore** is the small size and
the **Reader** menu beside it is the regular size. Restore is also a plain button
although it is the primary action. Reader is right; fix Restore: make it the
regular size and give it the accent fill of a default button.

### Evidence and examples

The user's screenshot (Trash, "Programming Vehicles in Games" open) shows
`Reader ⌃`, `In Trash`, and `Restore` in the address bar. The Restore label is
visibly smaller than the other two, and the button is outlined with no fill.

Cause, from `develop` (commit `956cac33`): Restore is `<Button size="small">`
with no `variant` (`src/components/content/Toolbar.tsx:535–543`). The theme makes
a small `Button` `1.25rem` high with `0.6875rem` text
(`src/theme/appTheme.ts:17`). The Reader menu is the macOS regular pop-up button,
`1.5rem` high with `0.8125rem` text (`Toolbar.module.css:64–70`), which is the
theme's medium `Button` size (`appTheme.ts:18`). The theme gives the accent fill
to `variant="contained"` buttons (`appTheme.ts:136–142`), and
[UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
reserves it for the one action that Return triggers.

Reader is the shared `Dropdown` (`Toolbar.tsx:498`). The UI styling convention
has a call site set only placement and size through `className`, so the toolbar
sets its height in `Toolbar.module.css:64–70`. `Dropdown` takes no `size` prop
and the theme defines no pop-up size, so Reader's `1.5rem` is a value chosen at
that call site. Restore and Reader each follow the convention; no rule relates
their sizes.

macOS 27 gives push buttons and pop-up buttons the same height at each control
size (measured with `sizeToFit()` on macOS 27.2.1: 16, 20, 24, 28, and 36 pt for
mini through extra large). The other address-bar buttons are `IconButton
size="large"` (`Toolbar.tsx:553,588,688`).

The "Restore article?" dialog's Restore button (`Toolbar.tsx:~480–494`) is a
separate control; this story does not change it.

## Requirements

- Restore is `size="medium"` (`1.5rem`, `0.8125rem` text), the same height and
  text size as Reader. Reader does not change.
- Restore uses the accent fill (`variant="contained"`), and keeps its disabled
  state (read-only library, move in progress), keyboard focus ring, and the focus
  move to Restore after Move to Trash (`restoreButtonRef`).
- The accent fill's text meets contrast requirements in light and dark
  appearance, and in a narrow toolbar neither control clips or overlaps
  `In Trash` or the other.
- A browser test measures the Reader menu and Restore in Trash and asserts equal
  heights.
- Update documentation screenshots that show the Trash toolbar.

## Decisions

- **Which control is wrong (decided).** Restore. Reader keeps the regular size.
- **Restore is the call to action (decided).** It takes the accent fill.

## Out of scope

- The "Restore article?" dialog.
- Reader and `Dropdown`. Whether `Dropdown` gets themed sizes, so that its size
  and a `Button`'s cannot drift apart, is not decided and is not part of this
  story.

## References

- [Article toolbar](../../../../xaga/develop/src/components/content/Toolbar.tsx)
- [Toolbar styles](../../../../xaga/develop/src/components/content/Toolbar.module.css)
- [Theme button sizes](../../../../xaga/develop/src/theme/appTheme.ts)
- [UI styling](../../../../xaga/develop/docs/conventions/interface/ui_styling.md)
- [Shared button styling](../../active/feature/shared-button-styling.md)
