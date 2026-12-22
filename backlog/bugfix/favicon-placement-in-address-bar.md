# Place the site icon inside the address bar's bounds

## Summary

In the article toolbar, the site icon (favicon) of the "Show Original Site"
button is drawn low and at the left edge of the address bar. It overlaps the
bar's outline instead of sitting vertically centered beside the URL text. Align
the icon with the address bar so it never crosses the bar's edge.

### Evidence and examples

The user's screenshot shows the toolbar beside the back and forward buttons. The
address bar reads `https://openculture…`. The article's favicon (a round blue
"oc" mark) sits on the bar's lower-left corner, with its centre below the URL
text's centre line and its edge over the bar's outline. The screenshot does not
show the window width, theme, or build.

`Toolbar.tsx` renders the favicon as the content of the "Show Original Site"
`IconButton`, a sibling placed before `AddressBar` (`Toolbar.tsx:445–469`). The
`.Favicon` wrapper is a 1.25rem box with `padding: 0.0625rem 0 0 0`
(`Toolbar.module.css`), which shifts the image down by a hairline. The address
bar is a flex row with `align-items: center` and a `1.75rem` minimum height.
Below a `25rem` container width, `.Toolbar` switches to `align-items:
flex-start` and `.AddressBar` wraps, which can also move the button off the
bar's centre line.

Unverified hypotheses: the button's size and the `.Favicon` padding put the
icon off-centre, or the narrow-width rules misalign it. Reproduce the placement
at the screenshot's width and at widths on both sides of `25rem` before
changing anything. The cause may differ from these hypotheses.

## Requirements

- At every pane width, the favicon is vertically centered on the address bar's
  text line and does not overlap the address bar's border, outline, or
  focus/hover background.
- The same holds for the fallback `Language` icon shown when no favicon is
  stored, so the two states occupy the same position.
- Focus, hover, and disabled states of the button keep their current behavior
  and visible focus indicator, and the icon is not clipped.
- The Toolbar's layout at narrow widths (below `25rem`) keeps the existing
  wrapping behavior of the address bar.
- A test or screenshot check fails on the current placement, using an article
  with a stored favicon.

## Out of scope

- Loading, storing, or validating favicons.
- Redesigning the toolbar or moving the icon into the address field.

## Remaining work

Confirm the window width, theme, and build in which the user saw the overlap.
The screenshot shows an outlined, rounded address bar, while the current styles
draw only a bottom border. If the current build does not reproduce the overlap,
identify which build or theme does before this story is selected.

## References

- [Toolbar component](../../../../xaga/main/src/components/content/Toolbar.tsx)
- [Toolbar styles](../../../../xaga/main/src/components/content/Toolbar.module.css)
- [Address bar](../../../../xaga/main/src/components/AddressBar.tsx)
- [Address bar styles](../../../../xaga/main/src/components/AddressBar.module.css)
