# Update the User Guide after the macOS UI changes

## Summary

Several UI changes are landing close together, and the User Guide's screenshots
were left for one pass once they settle. Retake the screenshots and check that the
guide's text matches the app. Review the rest of Xaga's documentation for statements
that the code has outgrown.

### Evidence and examples

The screenshots on Xaga `main` were last retaken on 2026-12-24 in `b0783926`, for
[#247](https://github.com/reedable/xaga/pull/247).
[#249](https://github.com/reedable/xaga/pull/249) merged later that day. It updated the
guide's text and left the images alone.

- `bookmark.png` still shows the placeholder “Add a comment…”. The app now shows
  “Add a comment”.
- [#250](https://github.com/reedable/xaga/pull/250), open on 2026-12-24, redraws the
  icons, changes the article toolbar in narrow windows, and retakes 12 images. Not yet
  checked: whether those images include the changes in #249.
- `topics.png` and `topics-dark.png` are not used by the guide, and
  `scripts/capture-user-guide.mjs` does not create them.
  `docs/development/browser_capture.md` says the script captures Topics. They show
  adding an article to a Topic by hand, which `e0fe53fa` removed on 2026-12-13.

## Sequencing

Branch from `origin/main`. Write the text and take the screenshots against the local
`develop` branch, which combines #250,
[#251](https://github.com/reedable/xaga/pull/251), and
[#252](https://github.com/reedable/xaga/pull/252) before they merge. Merge this
story's pull request after #250, whose behavior the guide describes.

## Requirements

- Every image the guide uses, in light and dark, matches the app on `develop` at
  the time of capture. Create them with `npm run guide:capture`.
- The script runs to completion. Update its selectors where labels have changed.
- Each image's alternative text describes what the new image shows.
- The labels, menu items, and steps in the guide match the app. Include deleting and
  removing, context menus, confirmations, and the article toolbar in a narrow window.
- The training lessons and `browser_capture.md` agree with the updated guide and
  script.
- `topics.png` and `topics-dark.png` are deleted and not replaced, and
  `browser_capture.md` no longer says the script captures Topics.
- The other documents under `docs/`, and the repository's README, agree with the
  code on `develop`. Correct statements that the code has outgrown.

## Out of scope

- Changes to the app's UI or labels. Record a problem found in the app as a separate
  story.

## References

- [User Guide](https://github.com/reedable/xaga/blob/main/docs/user_guide.md)
- [Browser capture](https://github.com/reedable/xaga/blob/main/docs/development/browser_capture.md)
- [Destructive actions](https://github.com/reedable/xaga/blob/main/docs/conventions/interface/destructive_actions.md)
- [Writing style](https://github.com/reedable/xaga/blob/main/docs/conventions/writing/writing_style.md)
