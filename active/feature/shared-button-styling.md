# Share button styling and match macOS 27 button size

## Summary

Every Xaga button comes from `src/components/controls` and takes its size, shape,
and behavior from the theme at the macOS 27 push-button sizes. Both are merged into
local `develop`. The remaining work is verification on `develop` and the
documentation screenshots.

### Evidence and examples

Measured on macOS 27.2.1 with `NSButton` push buttons sized by `sizeToFit()`:

| Control size | Height (pt) | Font (pt) | Width with "Cancel" (pt) | Width, icon only (pt) |
|---|---|---|---|---|
| mini | 16 | 9 | 47 | 26 |
| small | 20 | 11 | 56 | 32 |
| regular | 24 | 13 | 66 | 38 |
| large | 28 | 13 | 70 | 42 |
| extraLarge | 36 | 13 | 78 | 50 |

Behavior not verified on macOS 27: no hover change, a darker pressed state, and
the disabled look. Corner radius against real macOS is not measured.

## Requirements

- Each Xaga screen's buttons match the table above at root size 16.
- The default button fill and the focus ring come from the system colors in
  WebKit, with a fallback in Chromium.
- No component restates a themed button's size, padding, or radius in its own CSS.

## Out of scope

- Non-button controls such as text fields, checkboxes, and menu items.
- `ListItemButton` list rows.

## Remaining work

- Run the completion gate on `develop`. Known failures that also fail before this
  work: 15 specs in `pdf-bookmarks`, `read-only`, `resizable-layout`,
  `shortcut-actions-visibility`, and `sidebar-controls`; 4 in `sidebar-filter`;
  10 in `document-indexing`, `filter-history`, `library-filter`, `mark-all-read`,
  `new-feed-list`, `shortcut-sticky`, and `smart-folders`. `rem-scaling` fails on
  `--traffic-light-center: 26px` from another change. `favicon-placement` fails
  at 900px and 520px; its cause is not established.
- Regenerate the User Guide images with `npm run guide:capture`.
- Decide whether to enforce no restated button dimensions in CSS, which the lint
  rule does not catch.

## References

- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Button theme](../../../../xaga/main/src/theme/appTheme.ts)
- [Shared controls](../../../../xaga/main/src/components/controls/Button.tsx)
- [Button size tests](../../../../xaga/main/e2e/button-size.spec.ts)
