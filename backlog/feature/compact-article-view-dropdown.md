# Compact the article view dropdown and drop its divider

## Summary

In the article toolbar on `develop`, a vertical rule sits between the **Reader**
dropdown and the Refresh button, and the dropdown is large for a toolbar control.
Remove the rule and make the dropdown smaller.

Baseline: the local `develop` worktree of Xaga, not `main`.

### Evidence and examples

The user's screenshot shows the address bar capsule, `…brooklyn-bridge-should-have-been-impossible-in-1870.h…`, then the
**Reader** dropdown with pop-up chevrons, a vertical rule, Refresh, Share, and
Bookmark. The dropdown is a bordered capsule noticeably taller and wider than
the icon buttons around it. The screenshot does not show the window width or theme.

On `develop`, `Toolbar.tsx` renders the dropdown as `Dropdown` with the
`ArticleView` class, inside `.ReloadAndView`, before the Refresh `IconButton`.
The rule is not a `ToolbarDivider`: `.AddressBar .ArticleView` in
`Toolbar.module.css` sets `border-inline-end`, `margin-inline-end: 0.25rem`, and
`padding-inline-end: 0.25rem`. The same rule sets `font-size: 0.8125rem`.
`Dropdown.module.css` gives the field `padding-inline: 0.75rem 2rem` and 1.25rem
chevrons. Below a `32rem` container width the label is hidden and only the icon
shows.

Measured on macOS 27.2 with `NSPopUpButton` (titles "Summary" and "Reader",
"Reader" selected) sized by `sizeToFit()`, at each control size's system font:

| Control size | Height (pt) | Font (pt) | Width (pt) |
|---|---|---|---|
| mini | 16 | 9 | 73 |
| small | 20 | 11 | 89 |
| regular | 24 | 13 | 105 |
| large | 28 | 13 | 113 |
| extraLarge | 36 | 13 | 127 |

Heights equal the push-button heights in the shared button styling story.

## Requirements

- No rule separates the article view dropdown from the Refresh button, at every
  pane width and in light and dark themes. The `.ArticleView` border, margin,
  and padding that draw it are removed.
- The article view dropdown is visibly smaller than today: **unresolved**, see
  below.
- The change goes through `Dropdown.tsx`, `Dropdown.module.css`, or
  `CapsuleField.module.css` when it applies to dropdowns generally, or through
  `className` placement and size when it applies only here.
- The dropdown's value, menu items, `aria-label`, `data-testid="article-view"`,
  focus indicator, and the icon-only form below `32rem` keep their current
  behavior. Chevrons and the selected label are not clipped.
- The address bar keeps its existing wrapping behavior below `25rem`.
- A test or screenshot check measures the dropdown and asserts the new size, and
  asserts no divider between it and Refresh.

## Out of scope

- Other dropdowns, unless the user chooses to change the shared `Dropdown`.
- The dividers inside the Back/Forward capsule.
- Moving or reordering toolbar controls.

## Open decision

How small the dropdown becomes is not specified. The user decides which of
these applies, and the story moves to `available/` after:

- The macOS `small` pop-up button: 1.25rem high, 11px text.
- The macOS `regular` pop-up button: 1.5rem high, 13px text.
- Match the height of the adjacent `large` icon buttons (2rem), leaving width to
  its content with reduced horizontal padding.
- Shrink every `Dropdown` in the app, not only this one.
- A specific height or width the user names.

## References

- [Toolbar component](../../../../xaga/develop/src/components/content/Toolbar.tsx)
- [Toolbar styles](../../../../xaga/develop/src/components/content/Toolbar.module.css)
- [Dropdown](../../../../xaga/develop/src/components/Dropdown.tsx)
- [Dropdown styles](../../../../xaga/develop/src/components/Dropdown.module.css)
- [Xaga UI styling](../../../../xaga/develop/docs/conventions/interface/ui_styling.md)
- [Article view browser test](../../../../xaga/develop/e2e/feed-article-view.spec.ts)
- [Share button styling](../../active/feature/shared-button-styling.md)
- [Site icon placement](../../active/bugfix/favicon-placement-in-address-bar.md)
