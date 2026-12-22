# Place the site icon inside the address bar capsule

## Summary

In the article toolbar on `develop`, the site icon (favicon) of the "Show
Original Site" button is drawn low and over the address bar capsule's left
outline instead of centered beside the URL text. Align the icon so it sits
inside the capsule, vertically centered, and never crosses the outline.

Baseline: the local `develop` worktree of Xaga, not `main`.

### Evidence and examples

The user's screenshot shows the capsule address bar beside the Back/Forward
capsule, reading `https://openculture…`. The article's favicon (a round blue
"oc" mark) sits on the capsule's lower-left edge. Its centre is below the URL
text's centre line and its edge covers the capsule's outline. The screenshot does
not show the window width or theme.

On `develop`, `Toolbar.tsx` renders the favicon as the content of the "Show
Original Site" `IconButton` (`size="large"`), the first child of
`ToolbarCapsule.AddressBar`, before `AddressBar`. The `.Favicon` wrapper in
`Toolbar.module.css` is a 1.25rem box with `padding: 0.0625rem 0 0 0`, which
shifts the image down. The capsule is a flex row with `align-items: center`, a
`2rem` minimum height, and its outline drawn by an `::after` overlay
(`ToolbarControls.module.css`). Below a `25rem` container width, `.Toolbar`
switches to `align-items: flex-start`.

Unverified hypotheses: the large button plus the `.Favicon` padding exceed or
offset against the capsule's `2rem` height, or the narrow-width rules misalign
it. Reproduce the placement at the screenshot's width and at widths on both
sides of `25rem` before changing anything. The cause may differ.

## Requirements

- At every pane width, in light and dark themes, the favicon is vertically
  centered on the address bar's text line and does not overlap the capsule's
  outline or its focus outline (`--accent`).
- The fallback `Language` icon shown when no favicon is stored occupies the same
  position.
- Focus, hover, and disabled states of the button keep their current behavior and
  visible focus indicator, and the icon is not clipped.
- The address bar keeps its existing wrapping behavior below `25rem`.
- A test or screenshot check fails on the current placement, using an article
  with a stored favicon.

## Out of scope

- Loading, storing, or validating favicons.
- Redesigning the toolbar or moving the icon into the address field.

## Remaining work

### Verification handoff

Implemented and merged into the local `develop` worktree at `8acc09cc` (story
commit `9409a732` on `bugfix/favicon-placement-in-address-bar`). Not pushed.
Typecheck of the changed files and `oxfmt` passed. The browser test, lint, and
the completion gate have not run, and the overlap was never reproduced before
the fix.

On `develop`, with dependencies installed (`npm ci`,
`npx playwright install chromium`):

1. `npm run test:browser -- --grep "site icon is centered"`. Expect three
   passing tests (1400, 900, 520px). To confirm the test detects the bug,
   revert the `.Favicon` rules in `Toolbar.module.css` and expect a failure.
2. `npm run verify:completion`.
3. In the running app, open an article with a stored favicon and one without.
   Expect the icon centered on the URL text, clear of the capsule outline, in
   light and dark themes, at wide and narrow pane widths. Record screenshots.

## References

- [Toolbar component](../../../../xaga/develop/src/components/content/Toolbar.tsx)
- [Toolbar styles](../../../../xaga/develop/src/components/content/Toolbar.module.css)
- [Toolbar controls](../../../../xaga/develop/src/components/ToolbarControls.module.css)
- [Address bar](../../../../xaga/develop/src/components/AddressBar.tsx)
