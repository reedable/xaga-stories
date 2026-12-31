# Keep the window buttons in place in full screen

## Summary

In full screen, the minimize and zoom buttons can move to the right, away from the close button and
over the Sidebar's add button. Keep all three in the space that the page reserves for them for as
long as the window stays in full screen.

### Evidence and examples

The user saw this after entering full screen, opening Exposé, and returning to Xaga. In their
screenshot, the left edges of the buttons are at 19, 82 and 145 points. The correct positions are
19, 42 and 65, and the reserved space is 82 points wide.

The cause is that `wry` moves the buttons that Xaga adds in full screen:

1. `Buttons::new` in `src-tauri/src/full_screen.rs` adds system-made buttons to the main window.
   From then on, `NSWindow.standardWindowButton` returns Xaga's minimize and zoom buttons, but still
   returns the window's own close button, which is in the hidden bar.
2. `trafficLightPosition` in `tauri.conf.json` makes `wry` call `inset_traffic_lights` each time the
   content view draws, including in full screen. `tao` has the same function and calls it after a
   title change. The function measures the distance from the close button to the minimize button,
   and places all three with that spacing.
3. In full screen, AppKit puts the window's own close button at 9 points instead of 19. The
   measured spacing is then 10 points too large. It grows by 10 again each time AppKit resets the
   close button and the function runs. The spacing of 63 in the screenshot is four such steps from
   the correct 23.

Measured on macOS 27.2.1 at `ad6f8521`, with a blank page in the main window:

| Step in full screen                   | Close | Minimize | Zoom |
| ------------------------------------- | ----- | -------- | ---- |
| On entering                           | 19    | 42       | 65   |
| After the content view redraws once   | 19    | 52       | 85   |
| After three title changes and redraws | 19    | 112      | 205  |

The steps that the user described were not reproduced. Opening Mission Control from the test app did
not make the content view redraw, and the buttons stayed in place. What made it redraw, and what
reset the close button, in the user's session is not known. Xaga itself changes the title of the main
window only when the library changes.

## Development style

**Agentic** is recommended. The script measures the positions of the buttons.

## Requirements

- In full screen, the close, minimize and zoom buttons stay at the positions they have on entering,
  whatever causes the content view to redraw or AppKit to reset the window's own buttons.
- Outside full screen, the buttons keep the position that `trafficLightPosition` sets, including
  after leaving full screen.
- The behavior in "Window buttons in full screen" in `docs/architecture/interface/app_layout.md` does
  not change: the buttons fade in under the pointer, close goes through Tauri, minimize is disabled,
  zoom leaves full screen, and the sliding bar stays hidden.
- That section records that `standardWindowButton` can return the added buttons, and how Xaga keeps
  them in place.
- `docs/development/verification.md` describes the new test, including that it takes over the screen.

## Tests

`full_screen_buttons.rs` goes to `src-tauri/tests/`. Add it to `src-tauri/Cargo.toml` with
`harness = false`, and to the first list in `scripts/test-gui.mjs`. It needs a macOS desktop session
and puts its window in full screen for about 15 seconds.

It finds the added buttons in the content view. If the implementation puts them elsewhere, change
how the test finds them, not the positions it expects.

These fail until the story is implemented:

- The buttons stay in place after the content view redraws.
- They stay in place after AppKit resets the window's own buttons three times.

These pass today and must keep passing:

- The buttons are in the correct place in a window, on entering full screen, and after leaving it.

All five checks passed in a trial that moved each added button back whenever its frame changed. The
trial shows that the test can pass. It does not choose the implementation.

The script does not cover the following. Check them in the running app:

- Enter full screen, open Exposé, and return. Do this several times, and also switch to another space
  and back. Move the pointer to the top left corner each time. The buttons must be in place and clear
  of the add button.
- The buttons fade in and out, show their symbols under the pointer, and close and leave full screen
  when clicked.

## References

- `src-tauri/src/full_screen.rs`
- `src-tauri/tauri.conf.json` (`trafficLightPosition`)
- `inset_traffic_lights` in `src/wkwebview/class/wry_web_view_parent.rs` of the `reedable/wry` fork, and
  in `src/platform_impl/macos/view.rs` of `tao` 0.37.2
- [App layout](https://github.com/reedable/xaga/blob/main/docs/architecture/interface/app_layout.md)
- [Verification workflow](https://github.com/reedable/xaga/blob/main/docs/development/verification.md)
