# Show a read-only library with a lock icon

## Summary

In a window, the **Read-only** badge in the Sidebar's toolbar row is behind the window buttons.
Replace it with a lock icon button between the window buttons and the add button.

### Evidence and examples

Checked on `develop` at `b3cadb23`, in the capture platform at the default Sidebar width, which is
also its minimum.

- The page reserves the first 82 pixels for the window buttons. The badge starts at 31 pixels and is
  74 pixels wide. The add button starts at 121 pixels, which leaves 39 pixels.
- In full screen, Xaga adds its own window buttons in the same 82 pixels. They fade in under the
  pointer, so the badge is in their way there too.
- `src/components/icons/LockIcon.tsx` is an outline lock close in shape to Apple's `lock` symbol.
  **Settings → Security** uses it.

## Development style

**Rapid iteration**, as the user chose. Tests can show where the lock is, but only the user can judge
whether it is noticed and understood without the word.

Points to judge:

- **Is the lock noticeable enough, and not alarming?** Build first: `LockIcon` in a small
  `IconButton` with the `destructive` variant, which keeps the red tint of the badge. To see it, run
  `npm run ui:capture`, open `/?scenario=read-only`, and choose **Continue Read-Only**.
- **Does it sit well beside the window buttons?** Build first: the lock centered in the space between
  the window buttons and the add button. To see it, open a read-only library in the desktop app, in a
  window and in full screen with the pointer over the window buttons.

## Requirements

- A read-only library shows the lock in place of the badge. It has no visible text.
- It is never under the window buttons, in a window or in full screen, at every Sidebar width and
  root font size that Xaga supports. It does not overlap the add button.
- It is centered on the same line as the other buttons in the row, and above the window's drag
  surface, so that it can be clicked.
- Its tooltip and accessible name say that the library is read-only.
- It opens the same explanation as the badge does, with the pointer and the keyboard.
- It still takes precedence over **Updating…** and **Update**.
- Use the existing `LockIcon`. It keeps the test ID `library-options-trigger` and
  `data-read-only-cause`.
- `e2e/library-upgrade.spec.ts` asserts that the badge has no `title`, because its text was visible.
  Change that assertion to expect the tooltip.

Update these documents, which describe a **Read-only** button or badge:

- `docs/user_guide.md`
- `docs/library_upgrade.md`
- `docs/architecture/library/library_version.md`
- `docs/architecture/interface/list_view.md`
- `docs/development/browser_tests.md`, including what the new browser tests cover

## Tests

`read-only-lock.spec.ts` goes to `e2e/`.

These fail until the story is implemented:

- The lock is between the window buttons and the add button, and level with the add button, at root
  font sizes of 16 and 24 pixels.
- It is an icon without text, with an accessible name and a tooltip. The copy of the test in Xaga does
  not check their wording, which the testing conventions do not allow.

This passes today and must keep passing:

- The control opens the explanation with the pointer and with Return.

The script does not cover the real window buttons, in a window or in full screen. Check both in the
desktop app.

## Out of scope

- What shows while the Sidebar is hidden. As now, nothing says there that the library is read-only.
- **Updating…** and **Update**, which use the same place in the row. **Updating…** also reaches
  behind the window buttons.
- The explanation that the lock opens.

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md#window-buttons-in-full-screen)
- [Icons](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/ui_styling.md#icons)
- `src/components/sidebar/LibraryUpgradeControl.tsx`
- `src/components/sidebar/Sidebar.tsx` and `Sidebar.module.css`
- `src/components/icons/LockIcon.tsx`
- `e2e/library-upgrade.spec.ts` and `e2e/read-only.spec.ts`
