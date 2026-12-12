# Bring the User Guide in sync with the app

## Summary

The User Guide screenshots no longer match the app. Bring `docs/user_guide.md`
and the images in `docs/images/user-guide/` back in line with the current
codebase.

### Evidence and examples

- `docs/images/user-guide/tags.png` shows a full-width **Article view** field
  with the label "Reader" above the article. The app now shows the selector to
  the left of Refresh in the article toolbar, as `docs/user_guide.md` describes.
- The same image has no **Trash** row under **All items**. The sidebar now has
  one, and the guide describes it (`docs/user_guide.md:165–170`).
- Regenerating the images with `npm run guide:capture` against current `main`
  produced files that differ from all 14 checked-in PNGs. Byte differences alone
  do not show visual drift. Only `tags.png` has been compared by eye.
- `docs/development/browser_capture.md` says the guide uses five screenshots.
  `docs/user_guide.md` references seven (`reading`, `bookmark`, `annotation`,
  `topics`, `tags`, `sidebar-compact`, `shortcut-groups`), each with a `-dark`
  variant.

## Sequencing

Capture the Tags image after `feature/inspector-tags-grouped-by-first-letter`
lands, so it shows the grouped chips. That story updates the Tags paragraph in
the guide and leaves the images unchanged.

## Requirements

- Each screenshot in `docs/user_guide.md` matches the current UI, in light and
  dark variants, and is regenerated with `npm run guide:capture`. Compare each
  regenerated image with its checked-in version and replace only images that
  differ visually.
- Each image's alternative text describes what the regenerated image shows.
- Each control, label, and behavior that `docs/user_guide.md` names matches the
  current UI and code. Correct the guide where it does not.
- `docs/development/browser_capture.md` states the number of guide screenshots
  correctly.
- Check the changes as the
  [Xaga completion gate](https://github.com/reedable/xaga/blob/main/docs/development/verification.md#completion-gate)
  requires for documentation changes.

## Compliance

[Accessibility](https://github.com/reedable/reedable/blob/main/docs/principles/accessibility.md):
every screenshot keeps meaningful alternative text and its dark-mode source.

## Out of scope

- Changing app behavior or labels. A mismatch where the app is wrong becomes a
  separate story.

## References

- `docs/user_guide.md`
- `docs/images/user-guide/`
- `scripts/capture-user-guide.mjs`
- `docs/development/browser_capture.md#user-guide-images`
