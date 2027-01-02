# Resize the Sidebar and article list without dragging

## Summary

The only ways to change the width of the Sidebar or the article list are to drag its edge or to use
a keyboard. Someone who cannot drag and has no keyboard, such as on an iPad, cannot change either
width. Add a way to do it with single clicks or taps.

### Evidence and examples

Found in Xaga at `57b015b3` by reading the code, except where noted.

- `src/components/ColumnResizeHandle.tsx` handles dragging, and the arrow keys, Home, and End. A
  click or tap on the edge only moves focus to it.
- The edge is `0.5rem` wide, which is 8px on the Mac. On the `feature/ios-read-only` branch, where the
  root size is 19px, it is 9.5px.
- Each arrow key press changes the width by `0.0625rem`, or 1px on the Mac. Going from the narrowest
  Sidebar to the widest takes 120 presses, and the list takes 160. Home and End go straight to the
  limits.
- The Sidebar ranges from `15rem` to `22.5rem`, and the list from `20rem` to `30rem`. On the iOS
  branch, the list starts at `17rem`.

## Development style

**Rapid iteration.** Tests can show that the widths change and stay within their limits. Only the
user can judge whether the control is easy to find and use, especially by touch.

Points to judge:

- **How wide should the area that responds to a tap be?** It is `0.5rem` now. First build `1rem`, then
  try widths up to `1.5rem`. A wider area is easier to tap, but can get in the way of the list's rows
  and scroll bar. Try each width on a Mac and an iPad, and select rows and scroll near the line.
- **Are the arrow buttons easy to use several times in a row?** First build buttons that stay still
  while the user taps, and move back beside the line after a one-second pause. Take a column from one
  limit to the other.
- **Does a user discover that the line can be tapped?** First build it with no added hint.

## Requirements

- Clicking or tapping the line at the edge of the Sidebar or the article list highlights the line and
  shows an arrow button on each side of it. This works on the Mac and on an iPad.
- Each click or tap on an arrow moves the line `1rem` in that direction, or the distance that is left
  when it is less than `1rem`.
- The buttons stay where they are while the user taps, and only the line moves. Otherwise the button
  for the other direction could end up under the user's finger.
- An arrow is disabled when the column is at its limit in that direction.
- Clicking or tapping elsewhere, or pressing Escape, hides the buttons and removes the highlight.
- The area that responds to a tap is wider than it is now. The line does not look thicker, and the
  list's rows and scroll bar can still be used.
- The buttons work from the keyboard. Each has an accessible name that says which column it changes
  and how, such as “Make Sidebar wider”. A screen reader announces the new width.
- Changing one column's width does not change the other's.
- Dragging, the arrow keys, Home, and End work as they do now. A drag does not show the buttons.

## Compliance

WCAG 2.2 level AA:

- [2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
  requires a way to do this with a single pointer and without dragging. A keyboard alternative does
  not meet it. Evidence: both columns reach both limits by clicks or taps alone.
- [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
  sets a minimum of 24 by 24 CSS pixels, with exceptions, including one for enough space around a
  smaller target. Evidence: the measured size of each arrow button, and of the area that responds to
  a tap on the line. On the Mac, `1rem` is 16px and `1.5rem` is 24px. On the iOS branch they are 19px
  and 28.5px, and 24px is about `1.26rem`. If the chosen width is under 24px, show that an exception
  applies.

## Out of scope

- Remembering widths after Xaga closes.
- Changing the limits or the starting widths.
- Resizing the Inspector or Search.

## Remaining work

- Script the story's tests. `e2e/resizable-layout.spec.ts` already covers dragging
  and the keyboard, and must keep passing.

## References

- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- `src/components/ColumnResizeHandle.tsx`
- `src/layout.css`
