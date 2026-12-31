# Move Update out from behind the window buttons

## Summary

When the list that Xaga restores at startup is out of date, the **Update** button shows in the
Sidebar's toolbar row, behind the window buttons. Move it to the bottom of the Sidebar, where
**Updating…** already shows. Nothing may show behind the window buttons.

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

**Rapid iteration**, chosen by the user. The tests measure the place, but not how it looks.

Points to judge:

- **Does Update look right at the bottom of the Sidebar?** Build first: the small button, in the
  place and with the spacing of **Updating…**. To see it, open the desktop app from `develop` when
  the restored list is out of date, or use the capture platform as described above.

## Requirements

- No control, icon, or text shows in the space reserved for the window buttons, in any state of the
  Sidebar's toolbar row, and at every Sidebar width and text size that Xaga allows.
- **Update** shows at the bottom of the Sidebar, below its lists, when the check of the restored
  list finds changes. The lists give up the space and take it back when **Update** goes away.
- **Update** stays in view in a window at its minimum height.
- **Update** works as it does now: its label, its accessible name **Show updated list**, what it
  applies, and where focus goes afterward. It stays available while an index rebuild shows its
  progress.
- When the Sidebar is hidden or shows the read-only lock, **Update** stays above the restored rows.

Update these documents:

- `docs/architecture/interface/app_layout.md`: nothing in the page shows in the space reserved for
  the window buttons, and what shows at the bottom of the Sidebar.
- `docs/architecture/interface/list_view.md`: “Restoring a view at startup” says that **Update**
  appears at the top of the sidebar.
- `docs/conventions/interface/ui_styling.md`: “Notifications” says that a message that offers an
  action stays a notification. **Update** at the bottom of the Sidebar is not one.
- `docs/user_guide.md`: **Update** appears at the bottom of the sidebar.
- `docs/development/browser_tests.md`: what the new browser tests cover.

## Tests

`tests/update-button-place.spec.ts` goes in `e2e/`. It looks for anything in the space reserved for
the window buttons, not for **Update** by name.

New behavior, which fails until the story is implemented:

- `Update is at the bottom of the Sidebar, clear of the window buttons, at 16px` and `at 24px`
- `the lists take the space back after Update`

Protection, which passes today:

- `Update stays in view at the minimum window height`
- `Update works from the keyboard`
- `Update stays above the list with the Sidebar hidden` and `in a read-only library`
- `the ordinary window keeps the corner clear with the Sidebar shown` and `hidden`
- `e2e/startup-view.spec.ts`, `e2e/sidebar-progress.spec.ts`, and `e2e/read-only-lock.spec.ts`

In `e2e/sidebar-progress.spec.ts`, `preparing Text Search shows at the bottom of the Sidebar`
expects the lists to reach the bottom of the window after startup. Its scenario ends with
**Update**, which then takes that space. Change its scenario to `startup-view-scrolled-match`, which
ends without **Update**. It passes with that scenario today.

Not covered by the scripts:

- **Update** while an index rebuild shows its progress. Add a test with the implementation.
- The window buttons themselves, which the browser does not draw. Check the desktop app in a window
  and in full screen.

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Restoring a view at startup](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/list_view.md#restoring-a-view-at-startup)
- `src/components/sidebar/Sidebar.tsx`
- `src/components/sidebar/Sidebar.module.css`
- `src/components/sidebar/SidebarProgress.tsx`
- `src/components/list/RestoredList.tsx`
