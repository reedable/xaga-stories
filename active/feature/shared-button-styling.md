# Share button styling and match macOS 27 button size

## Summary

Xaga buttons take their size from one theme entry at the macOS 27 control sizes.
The remaining work is the icon-only button shape, the documentation and
screenshots that show the old sizes, and the unattributed browser-suite failures.

### Evidence and examples

Measured on macOS 27.2.1 with `NSButton` push buttons sized by `sizeToFit()`:

| Control size | Height (pt) | Font (pt) | Width with "Cancel" (pt) | Width, icon only (pt) |
|---|---|---|---|---|
| mini | 16 | 9 | 47 | 26 |
| small | 20 | 11 | 56 | 32 |
| regular | 24 | 13 | 66 | 38 |
| large | 28 | 13 | 70 | 42 |
| extraLarge | 36 | 13 | 78 | 50 |

In capture mode at root size 16, the Edit Topic dialog's Cancel button measures
66.5 × 24 px with 13 px text and 12 px side padding. Its minus and plus buttons
measure 24 × 24 px. Corner radius against macOS is not measured: bitmap renders
of `NSButton` came back transparent.

## Requirements

- Icon-only buttons follow the shape the user chooses. They are square at the
  macOS regular height today; a macOS icon-only push button is 38 × 24 pt.
- Cancel and Delete in dialogs are borderless text buttons, and macOS dialog
  buttons all have a bezel. The user decides whether that changes.
- The User Guide and training screenshots show the current button sizes.
- Each browser-suite failure is attributed to this work or to `develop`.

## Out of scope

- Non-button controls such as text fields, checkboxes, and menu items.

## Remaining work

- Resolve the unattributed browser failures. These specs failed in a full run
  and were not re-run against a clean `develop`: `document-indexing`,
  `filter-history`, `library-filter`, `mark-all-read`, `new-feed-list`,
  `shortcut-sticky`, `sidebar-height`, `sidebar-virtualization`,
  `smart-folders`. Fifteen failures in `pdf-bookmarks`, `read-only`,
  `resizable-layout`, `shortcut-actions-visibility`, and `sidebar-controls`, and
  four in `sidebar-filter`, also fail on `develop` before this work.
- Regenerate the User Guide images with `npm run guide:capture`.

## References

- [Xaga UI styling](../../../../xaga/main/docs/conventions/interface/ui_styling.md)
- [Button theme](../../../../xaga/main/src/theme/appTheme.ts)
- [Button size test](../../../../xaga/main/e2e/button-size.spec.ts)
- [Browser capture](../../../../xaga/main/docs/development/browser_capture.md)
