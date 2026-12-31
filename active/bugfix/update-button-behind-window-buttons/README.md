# Remove Update from behind the window buttons

## Summary

When the list that Xaga restores at startup is out of date, the **Update** button shows in the
Sidebar's toolbar row, behind the window buttons. Remove the button, and let the live list replace
the restored one by itself. Nothing may show behind the window buttons.

### Evidence and examples

Checked on `origin/main` at `c5a2b24f`.

- **Update** is partly covered by the yellow and green window buttons at the default Sidebar width.
  The space reserved for the window buttons is 82 pixels wide, and the button reaches into it at
  root text sizes of 16 and 24 pixels.
- To see it in the capture platform, open `/?scenario=startup-view-scrolled` and dispatch
  `capture:finish-startup` on the window.
- The **Read-only** badge and **Updating…** were behind the window buttons in the same place and
  were moved one at a time. The read-only lock that replaced the badge is clear of them.

## Development style

**Rapid iteration**, chosen by the user. No points remain to judge.

## Requirements

- No control, icon, or text shows in the space reserved for the window buttons, in any state of the
  Sidebar's toolbar row, and at every Sidebar width and text size that Xaga allows.
- **Update** does not show anywhere, including above the restored rows.
- When the check of the restored list ends and no scroll is under way, the live list replaces it
  without a notice, whether or not its rows changed.
- The first row in view that the live list still has stays in place. The open article stays open.
- If the check fails, the restored rows stay with **Retry**.

Update these documents:

- `docs/architecture/interface/app_layout.md`: nothing in the page shows in the space reserved for
  the window buttons.
- `docs/architecture/interface/list_view.md`: “Restoring a view at startup”.
- `docs/user_guide.md`: Xaga brings the list up to date by itself.
- `docs/development/browser_tests.md`: what the browser tests cover.

## Tests

The user changed the design during implementation, so the project's tests replace the script in
`tests/`, which describes the button at the bottom of the Sidebar.

- `e2e/window-buttons-corner.spec.ts`: nothing is in the space reserved for the window buttons, with
  the Sidebar shown, hidden, and showing the read-only lock. It names no control.
- `e2e/startup-view.spec.ts`: the live list replaces a changed list by itself and keeps the rows in
  view in place.

Not covered by the scripts:

- The window buttons themselves, which the browser does not draw. Check the desktop app in a window
  and in full screen.

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Restoring a view at startup](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#restoring-a-view-at-startup)
- `src/components/sidebar/Sidebar.tsx`
- `src/components/list/EntityList.tsx`
- `src/components/list/RestoredList.tsx`
